// Pantalla de inicio: destacados del día, "Visto recientemente" y categorías con foto.
// Todo se arma con el catálogo que catalogo.js ya cargó en memoria (sin consultas extra).
import { NOMBRES_CATEGORIA, NOMBRE_OFERTAS, escapeHtml, hoyEcuador } from "./config.js";
import { renderTarjeta, renderSkeleton, productosEnOferta } from "./tarjeta.js";
import { eventoEcommerce, itemGA } from "./analitica.js";
import { encenderVitrina } from "./hero.js";

const CLAVE_VISTOS = "skynet_vistos";
const MAX_VISTOS = 12;

// Categorías que alimentan la vitrina, para que haya variedad (una por categoría).
const CATEGORIAS_VITRINA = ["computadoras", "celulares", "perifericos", "impresoras", "proteccion", "redes", "componentes", "accesorios"];
const SERVICIOS = {
    imagen: "IMAGENES/imagenes servicios/mantenimiento_pro.jpg",
    detalle: "Mantenimiento, redes y asesoría",
};

// ---------- Visto recientemente ----------

export function leerVistos() {
    try {
        const v = JSON.parse(localStorage.getItem(CLAVE_VISTOS));
        return Array.isArray(v) ? v : [];
    } catch {
        return [];
    }
}

export function registrarVisto(id) {
    const ids = [String(id), ...leerVistos().filter((x) => x !== String(id))].slice(0, MAX_VISTOS);
    try {
        localStorage.setItem(CLAVE_VISTOS, JSON.stringify(ids));
    } catch {
        /* almacenamiento lleno o bloqueado: no es crítico */
    }
}

// ---------- Selección de destacados ----------

// Aleatorio con semilla del día: la vitrina cambia cada día pero no en cada recarga.
function aleatorioDelDia() {
    const hoy = new Date();
    return aleatorio(hoy.getFullYear() * 10000 + (hoy.getMonth() + 1) * 100 + hoy.getDate());
}

function aleatorio(semilla) {
    let s = semilla;
    return () => {
        s = (s + 0x6d2b79f5) | 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function barajar(lista, rnd) {
    for (let i = lista.length - 1; i > 0; i--) {
        const j = Math.floor(rnd() * (i + 1));
        [lista[i], lista[j]] = [lista[j], lista[i]];
    }
    return lista;
}

// Primero los marcados con `destacado: true` en Firestore; luego se completa
// con un producto disponible por categoría, rotando cada día.
export function elegirDestacados(productos, cantidad = 6) {
    const vendibles = productos.filter((p) => !p.agotado && !p.bajoPedido && p.imagen && p.precio > 0);
    const elegidos = vendibles.filter((p) => p.destacado).slice(0, cantidad);
    const usados = new Set(elegidos.map((p) => p.id));
    const rnd = aleatorioDelDia();
    for (const categoria of barajar(CATEGORIAS_VITRINA.slice(), rnd)) {
        if (elegidos.length >= cantidad) break;
        const grupo = barajar(
            vendibles.filter((p) => p.categoria === categoria && p.precio >= 60 && !usados.has(p.id)),
            rnd
        );
        if (grupo[0]) {
            elegidos.push(grupo[0]);
            usados.add(grupo[0].id);
        }
    }
    return elegidos;
}

// Ofertas de la vitrina: 5 por semana (de lunes a domingo, hora de Ecuador), distintas cada
// semana. Las ofertas se ordenan una vez con una semilla fija y la vitrina avanza 5 por semana;
// cuando se terminan, vuelve a empezar. La página /#/ofertas muestra todas.
const OFERTAS_POR_SEMANA = 5;
export function ofertasDeLaSemana(ofertas, hoy = hoyEcuador()) {
    if (ofertas.length <= OFERTAS_POR_SEMANA) return ofertas;
    const semana = Math.floor((Date.parse(`${hoy}T00:00:00Z`) - Date.parse("2026-01-05T00:00:00Z")) / (7 * 86400000)); // 5 de enero de 2026: lunes
    const mezcla = barajar(
        [...ofertas].sort((a, b) => String(a.id).localeCompare(String(b.id))),
        aleatorio(20261218)
    );
    // Intercala por subcategoría para que una misma semana no repita el mismo tipo de producto
    const grupos = new Map();
    for (const p of mezcla) {
        const clave = `${p.categoria}/${p.subcategoria}`;
        if (!grupos.has(clave)) grupos.set(clave, []);
        grupos.get(clave).push(p);
    }
    const orden = [];
    while (orden.length < mezcla.length) for (const g of grupos.values()) if (g.length) orden.push(g.shift());
    const inicio = (((semana * OFERTAS_POR_SEMANA) % orden.length) + orden.length) % orden.length;
    return Array.from({ length: OFERTAS_POR_SEMANA }, (_, i) => orden[(inicio + i) % orden.length]);
}

// ---------- Pintado ----------

// Con ofertas vigentes, la vitrina pasa a ser "Ofertas de la semana" (con enlace a todas);
// sin ofertas, vuelve sola a "Destacados de hoy".
function pintarVitrina(productos) {
    const vitrina = document.getElementById("vitrina-destacados");
    if (!productos) {
        vitrina.innerHTML = renderSkeleton(3);
        return;
    }
    const ofertas = productosEnOferta(productos);
    const nombre = ofertas.length ? NOMBRE_OFERTAS : "Destacados";
    const lista = ofertas.length ? ofertasDeLaSemana(ofertas) : elegirDestacados(productos);
    const titulo = document.getElementById("vitrina-titulo");
    if (titulo) titulo.textContent = ofertas.length ? NOMBRE_OFERTAS : "Destacados de hoy";
    const verTodas = document.getElementById("vitrina-ver-todas");
    if (verTodas) {
        verTodas.hidden = !ofertas.length;
        verTodas.textContent = ofertas.length > 1 ? `Ver las ${ofertas.length} ofertas` : "Ver la oferta";
    }
    vitrina.innerHTML = lista.map((p, i) => renderTarjeta(p, i, nombre)).join("");
    encenderVitrina(vitrina);
    if (lista.length) {
        eventoEcommerce("view_item_list", lista.map((p, i) => itemGA(p, 1, i)), { item_list_name: nombre });
    }
}

function pintarVistos(productos) {
    const seccion = document.getElementById("vistos-recientes");
    if (!productos) {
        seccion.hidden = true;
        return;
    }
    const porId = new Map(productos.map((p) => [p.id, p]));
    const lista = leerVistos()
        .map((id) => porId.get(id))
        .filter(Boolean)
        .slice(0, 8);
    seccion.hidden = lista.length === 0;
    document.getElementById("fila-vistos").innerHTML = lista.map((p, i) => renderTarjeta(p, i, "Visto recientemente")).join("");
}

function tileCategoria(slug, nombre, imagen, detalle) {
    return `
        <a class="tile-categoria" href="/c/${slug}/">
            <span class="tile-media">${imagen ? `<img src="${escapeHtml(imagen)}" alt="" width="120" height="96" loading="lazy" decoding="async">` : ""}</span>
            <span class="tile-texto">
                <span class="tile-nombre">${escapeHtml(nombre)}</span>
                <span class="tile-detalle">${escapeHtml(detalle)}</span>
            </span>
        </a>`;
}

function pintarCategorias(productos) {
    const grid = document.getElementById("grid-categorias");
    if (!productos) {
        grid.innerHTML = Array.from({ length: 12 }, () => `<div class="tile-categoria tile-skeleton skeleton" aria-hidden="true"></div>`).join("");
        return;
    }
    grid.innerHTML = Object.entries(NOMBRES_CATEGORIA)
        .map(([slug, nombre]) => {
            if (slug === "servicios") return tileCategoria(slug, nombre, SERVICIOS.imagen, SERVICIOS.detalle);
            const lista = productos.filter((p) => p.categoria === slug);
            if (!lista.length) return "";
            // Foto representativa: el producto disponible más caro con imagen (suele ser el más vistoso).
            const portada =
                lista.filter((p) => p.imagen && !p.agotado && !p.bajoPedido).sort((a, b) => b.precio - a.precio)[0] || lista.find((p) => p.imagen);
            const detalle = `${lista.length} producto${lista.length === 1 ? "" : "s"}`;
            return tileCategoria(slug, nombre, portada?.miniatura, detalle);
        })
        .join("");
}

export function pintarInicio(productos) {
    pintarVitrina(productos);
    pintarVistos(productos);
    pintarCategorias(productos);
}
