// Genera la versión publicable del sitio:
//   - catalogo.json   → lo que leen las páginas en lugar de consultar Firestore en cada visita
//   - p/<id>-<nombre>.html → una ficha estática por producto (título, precio, foto y datos
//                        estructurados ya escritos en el HTML: los leen Google, Bing, las IA
//                        y las vistas previas de WhatsApp/Facebook, que no ejecutan JavaScript)
//   - sitemap.xml      → inicio + todas las fichas
//
// Lee Firestore UNA vez por ejecución (no por visita), con el mismo SDK de Firebase que usa la web.
// Si Firestore falla (por ejemplo, cuota agotada), reutiliza el catalogo.json publicado para no
// dejar el sitio sin productos.
//
// Uso:
//   node scripts/generar-catalogo.mjs --salida _sitio            (copia el sitio y genera)
//   node scripts/generar-catalogo.mjs --entrada datos.json ...    (usa un volcado local en vez de Firestore)
//
// Requiere Node 22 o superior y `npm install` (dependencia: firebase).

import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const { TIENDA, NOMBRES_CATEGORIA, escapeHtml, formatoPrecio } = await import(pathToFileURL(join(RAIZ, "JS/config.js")).href);

const SITIO = TIENDA.url.replace(/\/$/, "");

// Archivos que no se publican
const EXCLUIR = [/^\.git/, /^\.github\//, /^scripts\//, /^docs\//, /^graphify-out\//, /^_sitio\//, /^node_modules\//, /^package(-lock)?\.json$/, /\.md$/];

// Campos que usan las páginas (el resto del documento no se publica)
const CAMPOS = ["codigo_caos", "codigoInterno", "titulo", "descripcion", "precio", "imagen", "imagen2", "categoria", "subcategoria", "marca", "agotado", "stock_real", "destacado"];

// ---------- argumentos ----------

const args = process.argv.slice(2);
const opcion = (nombre) => {
    const i = args.indexOf(nombre);
    return i >= 0 ? args[i + 1] : undefined;
};
const SALIDA = resolve(opcion("--salida") || "_sitio");
const ENTRADA = opcion("--entrada");

// ---------- lectura de Firestore ----------

// Volcados REST de Firestore (formato {documents:[{name, fields, updateTime}]}), para --entrada

function valor(v) {
    if (!v || typeof v !== "object") return null;
    if ("stringValue" in v) return v.stringValue;
    if ("integerValue" in v) return Number(v.integerValue);
    if ("doubleValue" in v) return Number(v.doubleValue);
    if ("booleanValue" in v) return v.booleanValue;
    if ("timestampValue" in v) return v.timestampValue;
    if ("nullValue" in v) return null;
    if ("arrayValue" in v) return (v.arrayValue.values || []).map(valor);
    if ("mapValue" in v) return objeto(v.mapValue.fields || {});
    return null;
}

function objeto(campos) {
    return Object.fromEntries(Object.entries(campos).map(([k, v]) => [k, valor(v)]));
}

function desdeDocumento(d) {
    const datos = objeto(d.fields || {});
    return { docId: d.name.split("/").pop(), actualizado: d.updateTime, data: datos };
}

// La configuración pública de Firebase se toma de JS/firebase.js (una sola fuente).
function configFirebase() {
    const texto = readFileSync(join(RAIZ, "JS/firebase.js"), "utf8");
    const m = texto.match(/const firebaseConfig = (\{[\s\S]*?\});/);
    if (!m) throw new Error("No se encontró firebaseConfig en JS/firebase.js");
    return Function(`"use strict"; return (${m[1]});`)();
}

async function leerFirestore() {
    const { initializeApp, deleteApp } = await import("firebase/app");
    const { getFirestore, collection, getDocs } = await import("firebase/firestore");
    const app = initializeApp(configFirebase(), "generador");
    let reloj;
    try {
        const snap = await Promise.race([
            getDocs(collection(getFirestore(app), "productos")),
            new Promise((_, no) => (reloj = setTimeout(() => no(new Error("Firestore no respondió en 60 s")), 60000))),
        ]);
        return snap.docs.map((d) => ({ docId: d.id, data: d.data() }));
    } finally {
        clearTimeout(reloj);
        await deleteApp(app).catch(() => {});
    }
}

let publicado;
async function leerPublicado() {
    publicado ??= fetch(`${SITIO}/catalogo.json`, { headers: { "cache-control": "no-cache" } })
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => (Array.isArray(j?.productos) && j.productos.length ? j.productos : null))
        .catch(() => null);
    const lista = await publicado;
    if (!lista) throw new Error("no hay un catalogo.json publicado");
    return lista;
}

async function obtenerDocumentos() {
    if (ENTRADA) {
        const j = JSON.parse(readFileSync(resolve(ENTRADA), "utf8"));
        // Acepta un volcado REST de Firestore ({documents:[...]}) o un catalogo.json ({productos:[...]})
        if (Array.isArray(j.documents)) return { docs: j.documents.map(desdeDocumento), fuente: "archivo (volcado de Firestore)" };
        if (Array.isArray(j.productos)) return { docs: j.productos, fuente: "archivo (catalogo.json)" };
        throw new Error("El archivo de entrada no tiene 'documents' ni 'productos'");
    }
    try {
        return { docs: await leerFirestore(), fuente: "Firestore" };
    } catch (e) {
        console.warn(`⚠ No se pudo leer Firestore (${e.message}). Se reutiliza el catálogo publicado.`);
        return { docs: await leerPublicado(), fuente: "catálogo publicado (respaldo)" };
    }
}

// ---------- utilidades ----------

const slug = (texto) =>
    String(texto ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

// Mismo criterio que normalizarProducto() en JS/tarjeta.js
const idDe = (e) => String(e.data.codigo_caos || e.data.codigoInterno || e.docId);

const jsonEnHtml = (dato) => JSON.stringify(dato).replace(/</g, "\\u003c");

function reemplazar(html, buscado, nuevo) {
    if (!html.includes(buscado)) throw new Error(`La plantilla producto.html cambió: no se encontró ${JSON.stringify(buscado.slice(0, 60))}`);
    return html.replace(buscado, () => nuevo);
}

function textoPlano(t, max) {
    const limpio = String(t || "").replace(/\s+/g, " ").trim();
    return limpio.length > max ? limpio.slice(0, max - 1).replace(/\s+\S*$/, "") + "…" : limpio;
}

function disponibilidad(d) {
    if (d.agotado) return "Agotado por ahora";
    const s = Number(d.stock_real) || 0;
    if (s === 1) return "Última unidad";
    if (s > 1 && s <= 3) return `Últimas ${s} unidades`;
    return "Disponible";
}

// ---------- ficha estática ----------

function paginaProducto(plantilla, e) {
    const d = e.data;
    const id = idDe(e);
    const url = `${SITIO}${d._url}`;
    const titulo = d.titulo || "Producto";
    const categoria = NOMBRES_CATEGORIA[d.categoria];
    const precio = Number(d.precio) || 0;
    const descripcion = textoPlano(
        `${titulo}${precio > 0 ? ` a ${formatoPrecio(precio)}, IVA incluido` : ""}. ${disponibilidad(d)} en Skynet Smart, Cuenca. Envíos a todo Ecuador o retiro en tienda.`,
        160
    );
    const absoluta = (u) => (u ? new URL(u, `${SITIO}/`).href : "");
    const imagenes = [d.imagen, d.imagen2].filter(Boolean).map(absoluta);

    const producto = {
        "@context": "https://schema.org",
        "@type": "Product",
        name: titulo,
        sku: id,
        url,
        image: imagenes.length ? imagenes : undefined,
        description: textoPlano(d.descripcion, 5000) || undefined,
        brand: d.marca ? { "@type": "Brand", name: d.marca } : undefined,
        category: categoria,
        offers:
            precio > 0
                ? {
                      "@type": "Offer",
                      url,
                      priceCurrency: "USD",
                      price: precio.toFixed(2),
                      availability: d.agotado ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
                      itemCondition: "https://schema.org/NewCondition",
                      seller: { "@type": "Organization", name: TIENDA.nombre },
                  }
                : undefined,
    };
    const migas = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
            { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITIO}/` },
            ...(categoria ? [{ "@type": "ListItem", position: 2, name: categoria, item: `${SITIO}/#/c/${d.categoria}` }] : []),
            { "@type": "ListItem", position: categoria ? 3 : 2, name: titulo },
        ],
    };

    const t = escapeHtml(titulo);
    let html = plantilla;

    // --- <head> ---
    html = reemplazar(html, '<html lang="es">', `<html lang="es" data-producto="${escapeHtml(id)}">`);
    html = reemplazar(html, "<title>Producto - Skynet Smart</title>", `<title>${t} | Skynet Smart</title>`);
    html = html.replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${escapeHtml(descripcion)}">`);
    html = html.replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${escapeHtml(url)}">`);
    html = html.replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${t}">`);
    html = html.replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${escapeHtml(descripcion)}">`);
    if (d.imagen) html = html.replace(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${escapeHtml(absoluta(d.imagen))}">`);
    const extraHead = [
        `<meta property="og:url" content="${escapeHtml(url)}">`,
        precio > 0 ? `<meta property="product:price:amount" content="${precio.toFixed(2)}">` : "",
        precio > 0 ? `<meta property="product:price:currency" content="USD">` : "",
        `<script type="application/ld+json">${jsonEnHtml(producto)}</script>`,
        `<script type="application/ld+json">${jsonEnHtml(migas)}</script>`,
        // Los datos completos para el JavaScript de la ficha: sin consulta a la base al abrirla
        `<script type="application/json" id="datos-producto">${jsonEnHtml({ docId: e.docId, data: d })}</script>`,
    ]
        .filter(Boolean)
        .map((l) => `    ${l}\n`)
        .join("");
    html = reemplazar(html, "</head>", `${extraHead}</head>`);

    // --- contenido visible, ya escrito (sin esqueletos de carga) ---
    if (categoria) {
        html = reemplazar(html, '<a href="index.html#/" id="miga-categoria">Catálogo</a>', `<a href="/#/c/${escapeHtml(d.categoria)}" id="miga-categoria">${escapeHtml(categoria)}</a>`);
    }
    html = reemplazar(html, '<div class="caja-imagen-principal skeleton skel-img" id="caja-img-skeleton">', '<div class="caja-imagen-principal" id="caja-img-skeleton">');
    html = reemplazar(
        html,
        '<img id="prod-imagen" class="vt-foto" alt="" style="opacity: 0; transition: opacity 0.5s ease;" fetchpriority="high">',
        `<img id="prod-imagen" class="vt-foto"${d.imagen ? ` src="${escapeHtml(d.imagen)}"` : ""} alt="${t}" fetchpriority="high">`
    );
    html = reemplazar(html, '<h1 id="prod-titulo" class="skeleton skel-titulo"></h1>', `<h1 id="prod-titulo">${t}</h1>`);
    html = reemplazar(html, '<span id="prod-codigo" class="skeleton skel-codigo"></span>', `<span id="prod-codigo">${escapeHtml(id)}</span>`);
    html = reemplazar(html, '<h2 id="prod-precio" class="skeleton skel-precio"></h2>', `<h2 id="prod-precio">${escapeHtml(formatoPrecio(precio))}</h2>`);
    html = reemplazar(
        html,
        '<p id="prod-descripcion" class="skeleton skel-texto"></p>',
        `<p id="prod-descripcion">${escapeHtml(d.descripcion || "Sin descripción disponible.")}</p>`
    );

    // Rutas relativas → absolutas desde la raíz (la ficha vive en /p/)
    html = html.replace(/\b(href|src)="(?!https?:|\/|#|data:|mailto:|tel:|javascript:)([^"]+)"/g, '$1="/$2"');
    return html;
}

// ---------- sitemap ----------

function sitemap(entradas, generado) {
    const fecha = (iso) => (iso || generado).slice(0, 10);
    const urls = [
        `  <url>\n    <loc>${SITIO}/</loc>\n    <lastmod>${generado.slice(0, 10)}</lastmod>\n  </url>`,
        ...entradas.map((e) => `  <url>\n    <loc>${escapeHtml(SITIO + e.data._url)}</loc>\n    <lastmod>${fecha(e.actualizado)}</lastmod>\n  </url>`),
    ];
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}

// ---------- copia del sitio ----------

function archivosDelSitio() {
    try {
        return execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { cwd: RAIZ, encoding: "utf8" }).split("\0").filter(Boolean);
    } catch {
        const lista = [];
        const recorrer = (dir) => {
            for (const n of readdirSync(dir)) {
                const ruta = join(dir, n);
                if (statSync(ruta).isDirectory()) recorrer(ruta);
                else lista.push(relative(RAIZ, ruta).replace(/\\/g, "/"));
            }
        };
        recorrer(RAIZ);
        return lista;
    }
}

function copiarSitio() {
    rmSync(SALIDA, { recursive: true, force: true });
    let n = 0;
    for (const archivo of archivosDelSitio()) {
        if (EXCLUIR.some((r) => r.test(archivo))) continue;
        const origen = join(RAIZ, archivo);
        if (!existsSync(origen)) continue;
        const destino = join(SALIDA, archivo);
        mkdirSync(dirname(destino), { recursive: true });
        cpSync(origen, destino);
        n++;
    }
    return n;
}

// ---------- principal ----------

const { docs, fuente } = await obtenerDocumentos();
if (!docs.length) throw new Error("El catálogo vino vacío: no se publica para no dejar la tienda sin productos.");

const generado = new Date().toISOString();

// Fecha de última modificación por producto (para el sitemap): si el producto no cambió
// respecto del catálogo publicado, se conserva su fecha anterior.
const anteriores = new Map();
if (!ENTRADA) {
    for (const e of await leerPublicado().catch(() => [])) {
        const { _url, ...resto } = e.data || {};
        anteriores.set(e.docId, { firma: JSON.stringify(resto), actualizado: e.actualizado });
    }
}
const firmaDe = (data) => JSON.stringify(data);
const usadas = new Set();
const entradas = docs.map((e) => {
    const data = Object.fromEntries(CAMPOS.filter((c) => e.data[c] !== undefined && e.data[c] !== null).map((c) => [c, e.data[c]]));
    const previo = anteriores.get(e.docId);
    const actualizado = e.actualizado || (previo && previo.firma === firmaDe(data) ? previo.actualizado : generado);
    const base = `${slug(idDe({ docId: e.docId, data })) || slug(e.docId)}-${slug(data.titulo).slice(0, 70).replace(/-+$/, "") || "producto"}`;
    let nombre = base;
    for (let i = 2; usadas.has(nombre); i++) nombre = `${base}-${i}`;
    usadas.add(nombre);
    data._url = `/p/${nombre}.html`;
    return { docId: e.docId, actualizado, data };
});

const copiados = copiarSitio();
const plantilla = readFileSync(join(RAIZ, "producto.html"), "utf8");
mkdirSync(join(SALIDA, "p"), { recursive: true });
for (const e of entradas) writeFileSync(join(SALIDA, e.data._url), paginaProducto(plantilla, e));

writeFileSync(join(SALIDA, "catalogo.json"), JSON.stringify({ generado, fuente, productos: entradas.map(({ docId, actualizado, data }) => ({ docId, actualizado, data })) }));
writeFileSync(join(SALIDA, "sitemap.xml"), sitemap(entradas, generado));

console.log(`Catálogo: ${entradas.length} productos (fuente: ${fuente})`);
console.log(`Sitio: ${copiados} archivos copiados + ${entradas.length} fichas en ${relative(process.cwd(), SALIDA) || "."}`);
