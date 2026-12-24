// De dónde salen los productos.
//
// 1. /catalogo.json: lo genera scripts/generar-catalogo.mjs (en GitHub, varias veces al día).
//    Es un archivo estático: abrir la tienda NO gasta lecturas de Firestore y el navegador
//    lo guarda en caché (GitHub Pages lo sirve con caché de 10 minutos).
// 2. Firestore: solo si el catálogo no está disponible (por ejemplo, antes del primer despliegue).
//    El SDK de Firebase se descarga únicamente en ese caso.
//
// Cada entrada es { docId, data }, con `data` en el mismo formato que el documento de Firestore,
// así normalizarProducto() funciona igual con las dos fuentes.

import { idPublico } from "./config.js";

const SDK_FIRESTORE ="https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// Solo en el sitio publicado se consulta Firestore en vivo (precio y stock al abrir una ficha).
// En pruebas locales no se gasta la cuota real.
export const EN_VIVO = /(^|\.)skynetsmart\.com\.ec$/.test(location.hostname);

let catalogo;

export function cargarCatalogo() {
    catalogo ??= fetch("/catalogo.json")
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => (Array.isArray(j?.productos) && j.productos.length ? j.productos : null))
        .catch(() => null);
    return catalogo;
}

async function firestore() {
    const [sdk, { db }] = await Promise.all([import(SDK_FIRESTORE), import("./firebase.js")]);
    return { ...sdk, db };
}

// Todo el catálogo: primero el archivo estático; Firestore como respaldo.
export async function cargarProductos() {
    const lista = await cargarCatalogo();
    if (lista) return lista;
    const { getDocs, collection, db } = await firestore();
    const snap = await getDocs(collection(db, "productos"));
    return snap.docs.map((d) => ({ docId: d.id, data: d.data() })).filter((e) => !ocultoEnWeb(e.data));
}

// No se muestran: "Descontinuado" sin stock (estado_web, se marca en admin) y los borradores
// (esBorrador: creados desde el Excel de CAOS, sin foto ni descripción todavía).
// Misma regla en scripts/generar-catalogo.mjs, que los deja fuera del catálogo publicado.
export const ocultoEnWeb = (data) => data.esBorrador === true || (Boolean(data.agotado) && data.estado_web === "descontinuado");

// Mismo criterio de identificador que normalizarProducto() (código CAOS, o ID web si es genérico)
export const idDe = (e) => idPublico(e.docId, e.data);

// Un producto por su código, sin catálogo (respaldo). Hasta 4 consultas pequeñas.
export async function buscarEnFirestore(id) {
    const { collection, getDocs, query, where, doc, getDoc, limit, db } = await firestore();
    const ref = collection(db, "productos");
    const consultas = [query(ref, where("codigo_caos", "==", id), limit(1)), query(ref, where("codigoInterno", "==", id), limit(1))];
    if (!isNaN(id)) consultas.push(query(ref, where("codigoInterno", "==", Number(id)), limit(1)));
    for (const q of consultas) {
        const snap = await getDocs(q);
        if (!snap.empty) return ocultoEnWeb(snap.docs[0].data()) ? null : { docId: snap.docs[0].id, data: snap.docs[0].data() };
    }
    const d = await getDoc(doc(db, "productos", id));
    return d.exists() && !ocultoEnWeb(d.data()) ? { docId: d.id, data: d.data() } : null;
}

// Relacionados sin catálogo (respaldo): hasta 20 de la misma categoría.
export async function relacionadosEnFirestore(categoria) {
    const { collection, getDocs, query, where, limit, db } = await firestore();
    const snap = await getDocs(query(collection(db, "productos"), where("categoria", "==", categoria), limit(20)));
    return snap.docs.map((d) => ({ docId: d.id, data: d.data() })).filter((e) => !ocultoEnWeb(e.data));
}

// Una sola lectura: el documento actual, para corregir precio o stock si cambiaron
// desde la última generación del catálogo.
export async function leerEnVivo(docId) {
    const { doc, getDoc, db } = await firestore();
    const d = await getDoc(doc(db, "productos", docId));
    return d.exists() ? d.data() : null;
}
