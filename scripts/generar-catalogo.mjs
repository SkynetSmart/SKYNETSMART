// Genera la versión publicable del sitio:
//   - catalogo.json   → lo que leen las páginas en lugar de consultar Firestore en cada visita
//   - p/<id>-<nombre>.html → una ficha estática por producto (título, precio, foto y datos
//                        estructurados ya escritos en el HTML: los leen Google, Bing, las IA
//                        y las vistas previas de WhatsApp/Facebook, que no ejecutan JavaScript)
//   - c/<categoría>/   → una página por categoría, con título, texto, productos y preguntas
//                        frecuentes ya escritos en el HTML (textos en scripts/categorias-seo.mjs)
//   - sitemap.xml      → inicio + categorías + todas las fichas
//   - img/p/...        → copia de las fotos de ImgBB servida desde el propio dominio (ver "fotos")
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
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const { TIENDA, NOMBRES_CATEGORIA, escapeHtml, formatoPrecio } = await import(pathToFileURL(join(RAIZ, "JS/config.js")).href);

const { CATEGORIAS_SEO, PREGUNTAS_COMUNES } = await import(pathToFileURL(join(RAIZ, "scripts/categorias-seo.mjs")).href);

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
    const foto = d._img || d.imagen;
    const imagenes = [foto, d._img2 || d.imagen2].filter(Boolean).map(absoluta);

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
            ...(categoria ? [{ "@type": "ListItem", position: 2, name: categoria, item: `${SITIO}/c/${d.categoria}/` }] : []),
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
    if (foto) html = html.replace(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${escapeHtml(absoluta(foto))}">`);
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
        html = reemplazar(html, '<a href="index.html#/" id="miga-categoria">Catálogo</a>', `<a href="/c/${escapeHtml(d.categoria)}/" id="miga-categoria">${escapeHtml(categoria)}</a>`);
    }
    html = reemplazar(html, '<div class="caja-imagen-principal skeleton skel-img" id="caja-img-skeleton">', '<div class="caja-imagen-principal" id="caja-img-skeleton">');
    html = reemplazar(
        html,
        '<img id="prod-imagen" class="vt-foto" alt="" style="opacity: 0; transition: opacity 0.5s ease;" fetchpriority="high">',
        `<img id="prod-imagen" class="vt-foto"${foto ? ` src="${escapeHtml(foto)}"` : ""} alt="${t}" fetchpriority="high">`
    );
    html = reemplazar(html, '<h1 id="prod-titulo" class="skeleton skel-titulo"></h1>', `<h1 id="prod-titulo">${t}</h1>`);
    html = reemplazar(html, '<span id="prod-codigo" class="skeleton skel-codigo"></span>', `<span id="prod-codigo">${escapeHtml(id)}</span>`);
    html = reemplazar(html, '<h2 id="prod-precio" class="skeleton skel-precio"></h2>', `<h2 id="prod-precio">${escapeHtml(formatoPrecio(precio))}</h2>`);
    html = reemplazar(
        html,
        '<p id="prod-descripcion" class="skeleton skel-texto"></p>',
        `<p id="prod-descripcion">${escapeHtml(d.descripcion || "Sin descripción disponible.")}</p>`
    );

    return rutasDesdeLaRaiz(html);
}

// Rutas relativas → absolutas desde la raíz (las fichas viven en /p/ y las categorías en /c/x/)
function rutasDesdeLaRaiz(html) {
    return html
        .replace(/\b(href|src)="(?!https?:|\/|#|data:|mailto:|tel:|javascript:)([^"]+)"/g, '$1="/$2"')
        .replace(/url\('(?!https?:|\/|data:)/g, "url('/");
}

// ---------- páginas de categoría ----------

// Tarjeta simple, con las mismas clases que la de la tienda (JS/tarjeta.js). Al cargar el catálogo,
// el JavaScript la reemplaza por la tarjeta completa (con "Agregar" al carrito).
function tarjetaEstatica(e) {
    const d = e.data;
    const foto = d._img || (d.imagen && !/^(https?:|\/|data:)/i.test(d.imagen) ? `/${d.imagen}` : d.imagen);
    const titulo = escapeHtml(d.titulo || "Producto");
    const stock = Number(d.stock_real) || 0;
    const estado = d.agotado
        ? ["estado estado-agotado", "Agotado"]
        : stock === 1
        ? ["estado estado-pocas", "Última unidad"]
        : stock > 1 && stock <= 3
        ? ["estado estado-pocas", `Últimas ${stock}`]
        : ["estado estado-ok", "Disponible"];
    const precio = Number(d.precio) || 0;
    return `<article class="tp${d.agotado ? " tp-agotado" : ""}"><a href="${escapeHtml(d._url)}" class="tp-enlace"><div class="tp-media">${
        foto ? `<img src="${escapeHtml(foto)}" alt="${titulo}" width="220" height="180" loading="lazy" decoding="async">` : ""
    }</div><p class="${estado[0]}">${estado[1]}</p><h3 class="tp-titulo">${titulo}</h3></a><div class="tp-precio"><strong>${escapeHtml(formatoPrecio(precio))}</strong>${
        precio > 0 ? "<small>IVA incl.</small>" : ""
    }</div><div class="tp-acciones"><a href="${escapeHtml(d._url)}" class="btn btn-contorno">Ver</a></div></article>`;
}

function paginaCategoria(plantilla, slug, entradas) {
    const seo = CATEGORIAS_SEO[slug];
    const nombre = NOMBRES_CATEGORIA[slug];
    const url = `${SITIO}/c/${slug}/`;
    const productos = entradas
        .filter((e) => e.data.categoria === slug)
        .sort((a, b) => Boolean(a.data.agotado) - Boolean(b.data.agotado) || (Number(b.data.precio) || 0) - (Number(a.data.precio) || 0));
    const portada = productos.find((e) => !e.data.agotado && (e.data._img || e.data.imagen));
    const preguntas = [...seo.preguntas, ...PREGUNTAS_COMUNES];

    const migas = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
            { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITIO}/` },
            { "@type": "ListItem", position: 2, name: nombre, item: url },
        ],
    };

    let html = plantilla;

    // --- <head> ---
    html = reemplazar(html, '<html lang="es">', `<html lang="es" data-categoria="${slug}">`);
    html = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(seo.titulo)}</title>`);
    html = html.replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${escapeHtml(seo.descripcion)}">`);
    html = html.replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`);
    html = html.replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${escapeHtml(seo.h1)}">`);
    html = html.replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${escapeHtml(seo.descripcion)}">`);
    html = html.replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`);
    if (portada) {
        const foto = new URL(portada.data._img || portada.data.imagen, `${SITIO}/`).href;
        html = html.replace(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${escapeHtml(foto)}">`);
    }
    html = reemplazar(html, "</head>", `    <script type="application/ld+json">${jsonEnHtml(migas)}</script>\n</head>`);

    // --- cuerpo: la sección de la categoría ya visible; el inicio, oculto ---
    html = html.replace(/<h1 id="hero-titulo">([\s\S]*?)<\/h1>/, '<h2 id="hero-titulo">$1</h2>');
    html = reemplazar(html, '<div id="pantallaInicio">', '<div id="pantallaInicio" hidden>');
    html = html.replace(/href="#\/"/g, 'href="/"');

    const apertura = new RegExp(`<(nav|section) id="${nombre.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}" class="seccion-oculta">`);
    const m = apertura.exec(html);
    if (!m) throw new Error(`No se encontró la sección "${nombre}" en index.html`);
    const inicio = m.index;
    const etiqueta = m[1];
    // La sección termina donde empieza la siguiente (otra sección oculta o el inicio)
    const siguiente = html.slice(inicio + m[0].length).search(/<(nav|section) id="[^"]+" class="seccion-oculta">|<div id="pantallaInicio"/);
    const fin = siguiente < 0 ? html.length : inicio + m[0].length + siguiente;
    let seccion = html.slice(inicio, fin);

    seccion = seccion.replace(m[0], `<${etiqueta} id="${nombre}" class="seccion-oculta seccion-activa">`);
    seccion = seccion.replace(
        /<h2>[\s\S]*?<\/h2>/,
        `<h1>${escapeHtml(seo.h1)}</h1>\n    <div class="intro-categoria"><p>${escapeHtml(seo.intro)}</p></div>`
    );
    if (seo.galeria) {
        const abreGaleria = new RegExp(`(<[a-z]+ [^>]*id="${seo.galeria}"[^>]*)>`);
        if (!abreGaleria.test(seccion)) throw new Error(`No se encontró la galería "${seo.galeria}"`);
        seccion = seccion.replace(abreGaleria, `$1 data-estatico>${productos.map(tarjetaEstatica).join("")}`);
    }
    const faq = `
    <section class="faq-categoria" aria-labelledby="faq-${slug}">
        <h2 id="faq-${slug}">Preguntas frecuentes</h2>
        ${preguntas.map((q) => `<details><summary>${escapeHtml(q.p)}</summary><p>${escapeHtml(q.r)}</p></details>`).join("\n        ")}
    </section>\n`;
    const cierre = seccion.lastIndexOf(`</${etiqueta}>`);
    if (cierre < 0) throw new Error(`La sección "${nombre}" no tiene cierre`);
    seccion = seccion.slice(0, cierre) + faq + seccion.slice(cierre);

    html = html.slice(0, inicio) + seccion + html.slice(fin);
    return { html: rutasDesdeLaRaiz(html), productos: productos.length };
}

// ---------- sitemap ----------

function sitemap(entradas, generado, categorias) {
    const fecha = (iso) => (iso || generado).slice(0, 10);
    const urls = [
        `  <url>\n    <loc>${SITIO}/</loc>\n    <lastmod>${generado.slice(0, 10)}</lastmod>\n  </url>`,
        ...categorias.map((slug) => `  <url>\n    <loc>${SITIO}/c/${slug}/</loc>\n    <lastmod>${generado.slice(0, 10)}</lastmod>\n  </url>`),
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

// ---------- fotos ----------
//
// Las fotos subidas a ImgBB (i.ibb.co) a veces tardan 30 s o responden error 503, y la ficha
// se queda esperando. En cada publicación se descargan y se sirven desde el propio dominio
// (/img/p/<código>.<ext>), que responde en menos de medio segundo.
//   - En Firestore no cambia nada: `imagen` sigue con el enlace de ImgBB y admin funciona igual.
//   - La copia va en los campos `_img` / `_img2`; las páginas los prefieren a `imagen` / `imagen2`.
//   - Las copias se guardan en img/p/ y van en el repositorio: la publicación solo descarga las
//     fotos nuevas (en GitHub, actions/cache conserva también esas descargas entre publicaciones).
//     Para bajar de una vez todas las que falten, desde una computadora:
//       node scripts/generar-catalogo.mjs --salida _sitio --tope-fotos-min 120
//     y luego commit de img/p/.
//   - Si una foto no se puede descargar, se sigue usando el enlace de ImgBB: nunca queda sin foto.
//   - Las descargas tienen un tope de tiempo por publicación (ImgBB puede ir muy lento). Lo que
//     no alcance se descarga en las siguientes publicaciones, que retoman desde la caché.

const CACHE_FOTOS = join(RAIZ, "img", "p");
const EXTENSIONES = /\.(webp|jpe?g|png|gif|avif)$/i;
const TOPE_DESCARGAS_MS = Number(opcion("--tope-fotos-min") ?? 8) * 60000;
// ImgBB se traba si se le piden muchas fotos a la vez (con 8 a la vez casi todas se cortaban;
// de a una responden en 1 s). Por eso se piden de 2 en 2.
const FOTOS_A_LA_VEZ = 2;
// --sin-descargas: usa solo las fotos ya guardadas en img/p/ (pruebas rápidas en la computadora)
const SIN_DESCARGAS = args.includes("--sin-descargas");
const CABECERAS_FOTO = {
    "user-agent": "Mozilla/5.0 (compatible; SkynetSmart-publicador/1.0; +https://skynetsmart.com.ec)",
    accept: "image/avif,image/webp,image/*,*/*;q=0.8",
};
const esExterna = (u) => typeof u === "string" && /^https?:\/\//i.test(u) && !u.startsWith(SITIO);

function nombreFoto(url) {
    const ext = (new URL(url).pathname.match(EXTENSIONES)?.[0] || ".jpg").toLowerCase();
    return createHash("sha1").update(url).digest("hex").slice(0, 16) + ext;
}

async function bajarFoto(url, destino) {
    for (let intento = 1; intento <= 2; intento++) {
        try {
            const r = await fetch(url, { headers: CABECERAS_FOTO, signal: AbortSignal.timeout(40000) });
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            const tipo = r.headers.get("content-type") || "";
            if (!tipo.startsWith("image/")) throw new Error(`no es una imagen (${tipo || "sin tipo"})`);
            const datos = Buffer.from(await r.arrayBuffer());
            if (!datos.length) throw new Error("archivo vacío");
            // Se escribe aparte y luego se renombra: nunca queda una foto a medias en la caché.
            writeFileSync(`${destino}.tmp`, datos);
            renameSync(`${destino}.tmp`, destino);
            return true;
        } catch (e) {
            if (intento === 2) {
                console.warn(`⚠ Foto no copiada (${e.message}); se usa el enlace original: ${url}`);
                return false;
            }
            await new Promise((listo) => setTimeout(listo, 3000 * intento));
        }
    }
    return false;
}

async function copiarFotos(entradas) {
    const externas = new Set(entradas.flatMap((e) => [e.data.imagen, e.data.imagen2]).filter(esExterna));
    mkdirSync(CACHE_FOTOS, { recursive: true });

    const pendientes = SIN_DESCARGAS ? [] : [...externas].filter((u) => !existsSync(join(CACHE_FOTOS, nombreFoto(u))));
    let siguiente = 0;
    const limite = Date.now() + TOPE_DESCARGAS_MS;
    const trabajador = async () => {
        while (siguiente < pendientes.length && Date.now() < limite) {
            const u = pendientes[siguiente++];
            await bajarFoto(u, join(CACHE_FOTOS, nombreFoto(u)));
        }
    };
    await Promise.all(Array.from({ length: FOTOS_A_LA_VEZ }, trabajador));

    const sinIntentar = pendientes.length - Math.min(siguiente, pendientes.length);
    if (sinIntentar) console.warn(`⚠ Se acabó el tiempo para fotos: ${sinIntentar} quedan para la próxima publicación.`);

    // img/p/ guarda solo las fotos que el catálogo usa hoy (y ningún archivo a medias).
    const enUso = new Set([...externas].map(nombreFoto));
    if (!SIN_DESCARGAS) for (const n of readdirSync(CACHE_FOTOS)) if (!enUso.has(n)) rmSync(join(CACHE_FOTOS, n), { force: true });

    const carpeta = join(SALIDA, "img", "p");
    mkdirSync(carpeta, { recursive: true });
    let servidas = 0;
    let fallidas = 0;
    for (const e of entradas) {
        for (const [campo, copia] of [["imagen", "_img"], ["imagen2", "_img2"]]) {
            const u = e.data[campo];
            if (!u || typeof u !== "string") continue;
            if (esExterna(u)) {
                const nombre = nombreFoto(u);
                if (!existsSync(join(CACHE_FOTOS, nombre))) {
                    fallidas++;
                    continue;
                }
                if (!existsSync(join(carpeta, nombre))) cpSync(join(CACHE_FOTOS, nombre), join(carpeta, nombre));
                e.data[copia] = `/img/p/${nombre}`;
                servidas++;
            } else if (!/^(https?:|\/|data:)/i.test(u)) {
                // Foto guardada en el sitio (IMAGENES/...): ruta desde la raíz, para que también
                // funcione en las fichas /p/ y en los productos relacionados.
                e.data[copia] = `/${u}`;
            }
        }
    }
    return { externas: externas.size, nuevas: Math.min(siguiente, pendientes.length), servidas, fallidas };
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
        // Los campos "_" (ficha, fotos copiadas) los agrega este script: no cuentan como cambio.
        const resto = Object.fromEntries(Object.entries(e.data || {}).filter(([k]) => !k.startsWith("_")));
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
const fotos = await copiarFotos(entradas);
const plantilla = readFileSync(join(RAIZ, "producto.html"), "utf8");
mkdirSync(join(SALIDA, "p"), { recursive: true });
for (const e of entradas) writeFileSync(join(SALIDA, e.data._url), paginaProducto(plantilla, e));

writeFileSync(join(SALIDA, "catalogo.json"), JSON.stringify({ generado, fuente, productos: entradas.map(({ docId, actualizado, data }) => ({ docId, actualizado, data })) }));
// Páginas de categoría: solo las que tienen productos (y Servicios, que no los necesita)
const plantillaInicio = readFileSync(join(RAIZ, "index.html"), "utf8");
const categorias = Object.keys(CATEGORIAS_SEO).filter((slug) => !CATEGORIAS_SEO[slug].galeria || entradas.some((e) => e.data.categoria === slug));
for (const slug of categorias) {
    const { html } = paginaCategoria(plantillaInicio, slug, entradas);
    mkdirSync(join(SALIDA, "c", slug), { recursive: true });
    writeFileSync(join(SALIDA, "c", slug, "index.html"), html);
}

writeFileSync(join(SALIDA, "sitemap.xml"), sitemap(entradas, generado, categorias));

console.log(`Catálogo: ${entradas.length} productos (fuente: ${fuente})`);
console.log(`Fotos de ImgBB: ${fotos.externas} (${fotos.nuevas} descargadas ahora, ${fotos.servidas} servidas desde el dominio, ${fotos.fallidas} aún con el enlace original)`);
console.log(`Categorías: ${categorias.length} páginas (${categorias.join(", ")})`);
console.log(`Sitio: ${copiados} archivos copiados + ${entradas.length} fichas en ${relative(process.cwd(), SALIDA) || "."}`);
