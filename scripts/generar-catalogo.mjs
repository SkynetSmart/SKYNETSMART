// Genera la versión publicable del sitio:
//   - catalogo.json   → lo que leen las páginas en lugar de consultar Firestore en cada visita
//   - p/<id>-<nombre>.html → una ficha estática por producto (título, precio, foto y datos
//                        estructurados ya escritos en el HTML: los leen Google, Bing, las IA
//                        y las vistas previas de WhatsApp/Facebook, que no ejecutan JavaScript)
//   - c/<categoría>/   → una página por categoría, con título, texto, productos y preguntas
//                        frecuentes ya escritos en el HTML (textos en JS/categorias.js)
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
import { tituloNormal } from "./titulos.mjs";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const { TIENDA, NOMBRES_CATEGORIA, PAGINA_GARANTIA, textoGarantia, escapeHtml, formatoPrecio, idPublico, limpiarDescripcion, datosOferta, ofertaVigente, hoyEcuador, htmlOfertaFicha, fechaLarga, sumarDiasFecha, normalizar } = await import(pathToFileURL(join(RAIZ, "JS/config.js")).href);

const { CATEGORIAS_SEO, PREGUNTAS_COMUNES } = await import(pathToFileURL(join(RAIZ, "JS/categorias.js")).href);
const { marcaDe } = await import(pathToFileURL(join(RAIZ, "JS/marcas.js")).href);
const { nombreSubcategoria } = await import(pathToFileURL(join(RAIZ, "JS/subcategorias.js")).href);
const { PAGINAS_PUBLICADAS: PAGINAS, PAGINAS: TODAS_LAS_PAGINAS } = await import(pathToFileURL(join(RAIZ, "JS/paginas.js")).href);

const SITIO = TIENDA.url.replace(/\/$/, "");

// Archivos que no se publican
const EXCLUIR = [/^\.git/, /^\.npmrc$/, /^\.github\//, /^scripts\//, /^docs\//, /^borradores\//, /^graphify-out\//, /^_sitio\//, /^node_modules\//, /^package(-lock)?\.json$/, /\.md$/];

// Campos que usan las páginas (el resto del documento no se publica)
const CAMPOS = ["codigo_caos", "codigoInterno", "titulo", "descripcion", "precio", "imagen", "imagen2", "categoria", "subcategoria", "marca", "agotado", "estado_web", "stock_real", "destacado", "precio_oferta", "oferta_desde", "oferta_hasta", "oferta_precio_anterior"];

// Estado en la web (estado_web, se marca en admin). Misma regla que JS/tarjeta.js y JS/datos.js:
// solo cuenta mientras el producto está agotado; si vuelve a haber stock, se muestra normal.
const esBajoPedido = (d) => Boolean(d.agotado) && d.estado_web === "bajo_pedido";
const esAgotado = (d) => Boolean(d.agotado) && !esBajoPedido(d);
// Fuera de la web: descontinuados sin stock y borradores (esBorrador, creados desde el Excel de
// CAOS en admin; se publican al completarlos en "Editar productos"). Igual en JS/datos.js.
const esBorrador = (d) => d.esBorrador === true;
const ocultoEnWeb = (d) => esBorrador(d) || (Boolean(d.agotado) && d.estado_web === "descontinuado");
// Orden en listas: en tienda, bajo pedido, agotado
const rangoStock = (d) => (esAgotado(d) ? 2 : esBajoPedido(d) ? 1 : 0);

// ---------- argumentos ----------

const args = process.argv.slice(2);
const opcion = (nombre) => {
    const i = args.indexOf(nombre);
    return i >= 0 ? args[i + 1] : undefined;
};
const SALIDA = resolve(opcion("--salida") || "_sitio");
const ENTRADA = opcion("--entrada");
// Solo en una computadora, para revisar páginas ocultas (JS/paginas.js) antes de aprobarlas.
// La publicación (.github/workflows) no usa esta opción.
const VISTA_PREVIA = args.includes("--vista-previa");
// Páginas de JS/paginas.js que se enlazan en esta salida (en la vista previa, también las ocultas
// y los borradores de borradores/paginas.mjs, que solo existe en la computadora de la tienda).
const RUTA_BORRADORES = join(RAIZ, "borradores/paginas.mjs");
const BORRADORES = VISTA_PREVIA && existsSync(RUTA_BORRADORES) ? (await import(pathToFileURL(RUTA_BORRADORES).href)).BORRADORES : {};
const PAGINAS_SALIDA = VISTA_PREVIA ? { ...TODAS_LAS_PAGINAS, ...BORRADORES } : PAGINAS;
const PAGINAS_ACTIVAS = new Set(Object.keys(PAGINAS_SALIDA));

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

// En GitHub el aviso sale destacado en el resumen de la publicación.
const AVISO = process.env.GITHUB_ACTIONS ? "::warning::" : "⚠ ";

async function leerFirestore() {
    const { initializeApp, deleteApp } = await import("firebase/app");
    const { getFirestore, collection, getDocs } = await import("firebase/firestore");
    const app = initializeApp(configFirebase(), "generador");
    let reloj;
    try {
        // Cuenta "lector" (solo lee): permite que las reglas de Firestore cierren la lista completa a
        // desconocidos. Sin los secretos LECTOR_* se lee sin cuenta, como siempre.
        const { LECTOR_CORREO: correo, LECTOR_CLAVE: clave } = process.env;
        if (correo && clave) {
            const { getAuth, signInWithEmailAndPassword } = await import("firebase/auth");
            await signInWithEmailAndPassword(getAuth(app), correo, clave)
                .then(() => console.log("Cuenta lector: sesión iniciada."))
                .catch((e) => console.warn(`${AVISO}La cuenta lector no pudo entrar (${e.code || e.message}); se intenta sin cuenta.`));
        }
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
        console.warn(`${AVISO}No se pudo leer Firestore (${String(e.message).replace(/\s+/g, " ").trim()}). Se reutiliza el catálogo publicado: los precios NO se actualizaron.`);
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

// Mismo criterio que normalizarProducto() en JS/tarjeta.js: código CAOS, o ID web si el
// código es genérico (2000), para que dos productos genéricos no compartan id en Google y Meta.
const idDe = (e) => idPublico(e.docId, e.data);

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
    if (esBajoPedido(d)) return "Bajo pedido";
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
    // Con oferta vigente el precio de venta es el de oferta (el JavaScript de la ficha lo vuelve
    // a calcular con la fecha del visitante, por si la oferta empieza o termina entre publicaciones)
    const oferta = ofertaVigente(d);
    const precio = oferta ? oferta.precio : Number(d.precio) || 0;
    const descripcion = textoPlano(
        `${titulo}${precio > 0 ? ` a ${formatoPrecio(precio)}, IVA incluido` : ""}. ${disponibilidad(d)} en Skynet Smart, Cuenca. Envíos a todo Ecuador o retiro en tienda.`,
        160
    );
    const absoluta = (u) => (u ? new URL(u, `${SITIO}/`).href : "");
    const foto = d._img || d.imagen;
    const imagenes = [foto, d._img2 || d.imagen2].filter(Boolean).map(absoluta);
    const marca = d.marca || marcaDe(titulo);

    const producto = {
        "@context": "https://schema.org",
        "@type": "Product",
        name: titulo,
        sku: id,
        url,
        image: imagenes.length ? imagenes : undefined,
        description: textoPlano(d.descripcion, 5000) || undefined,
        brand: marca ? { "@type": "Brand", name: marca } : undefined,
        category: categoria,
        offers:
            precio > 0
                ? {
                      "@type": "Offer",
                      url,
                      priceCurrency: "USD",
                      price: precio.toFixed(2),
                      priceValidUntil: oferta ? sumarDiasFecha(oferta.hasta, 7) : undefined,
                      availability: esBajoPedido(d)
                          ? "https://schema.org/BackOrder"
                          : d.agotado
                          ? "https://schema.org/OutOfStock"
                          : "https://schema.org/InStock",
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
    if (oferta) {
        const o = htmlOfertaFicha(oferta);
        html = reemplazar(html, '<p id="prod-antes" class="prod-antes" hidden></p>', `<p id="prod-antes" class="prod-antes">${o.antes}</p>`);
        html = reemplazar(html, '<p id="prod-vigencia" class="prod-vigencia" hidden></p>', `<p id="prod-vigencia" class="prod-vigencia">${escapeHtml(o.vigencia)}</p>`);
    }
    // Plazo de garantía y aviso de condiciones, solo si la página de garantía está publicada
    const garantia = PAGINAS_ACTIVAS.has(PAGINA_GARANTIA) && textoGarantia(d.categoria, d.subcategoria);
    if (garantia) {
        html = reemplazar(html, '<li id="prod-garantia" hidden>', '<li id="prod-garantia">');
        html = reemplazar(html, '<span id="prod-garantia-texto"></span>', `<span id="prod-garantia-texto">${escapeHtml(garantia)}</span>`);
    }
    if (PAGINAS_ACTIVAS.has(PAGINA_GARANTIA)) html = reemplazar(html, '<p class="nota-condiciones" id="nota-condiciones" hidden>', '<p class="nota-condiciones" id="nota-condiciones">');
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

const enlaceIntro = (seo) => (seo.enlace ? `<p class="intro-enlace"><a href="${escapeHtml(seo.enlace.href)}">${escapeHtml(seo.enlace.texto)}</a></p>` : "");

// Tarjeta simple, con las mismas clases que la de la tienda (JS/tarjeta.js). Al cargar el catálogo,
// el JavaScript la reemplaza por la tarjeta completa (con "Agregar" al carrito).
function tarjetaEstatica(e) {
    const d = e.data;
    const foto = d._min || d._img || d.imagen;
    const titulo = escapeHtml(d.titulo || "Producto");
    const stock = Number(d.stock_real) || 0;
    const estado = esBajoPedido(d)
        ? ["estado estado-pedido", "Bajo pedido"]
        : d.agotado
        ? ["estado estado-agotado", "Agotado"]
        : stock === 1
        ? ["estado estado-pocas", "Última unidad"]
        : stock > 1 && stock <= 3
        ? ["estado estado-pocas", `Últimas ${stock}`]
        : ["estado estado-ok", "Disponible"];
    const oferta = ofertaVigente(d);
    const precio = oferta ? oferta.precio : Number(d.precio) || 0;
    const bloquePrecio = oferta
        ? `<div class="tp-precio tp-precio-oferta"><span class="tp-antes"><span class="sr-only">Precio anterior: </span><s>${escapeHtml(formatoPrecio(oferta.anterior))}</s><span class="tp-descuento">-${oferta.descuento}%</span></span><strong><span class="sr-only">Precio de oferta: </span>${escapeHtml(
              formatoPrecio(precio)
          )}</strong><small>IVA incl.</small><span class="tp-vigencia">Hasta el ${fechaLarga(oferta.hasta)}</span></div>`
        : `<div class="tp-precio"><strong>${escapeHtml(formatoPrecio(precio))}</strong>${precio > 0 ? "<small>IVA incl.</small>" : ""}</div>`;
    return `<article class="tp${esAgotado(d) ? " tp-agotado" : ""}"><a href="${escapeHtml(d._url)}" class="tp-enlace"><div class="tp-media">${
        foto ? `<img src="${escapeHtml(foto)}" alt="${titulo}" width="220" height="180" loading="lazy" decoding="async">` : ""
    }</div><p class="${estado[0]}">${estado[1]}</p><h3 class="tp-titulo">${titulo}</h3></a>${bloquePrecio}<div class="tp-acciones"><a href="${escapeHtml(d._url)}" class="btn btn-contorno">Ver</a></div></article>`;
}

function paginaCategoria(plantilla, slug, entradas) {
    const seo = CATEGORIAS_SEO[slug];
    const nombre = NOMBRES_CATEGORIA[slug];
    const url = `${SITIO}/c/${slug}/`;
    const productos = entradas
        .filter((e) => e.data.categoria === slug)
        .sort((a, b) => rangoStock(a.data) - rangoStock(b.data) || (Number(b.data.precio) || 0) - (Number(a.data.precio) || 0));
    const portada = productos.find((e) => rangoStock(e.data) === 0 && (e.data._img || e.data.imagen));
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
    // El texto de presentación del inicio no se ve en las categorías: fuera, para no repetirlo oculto en 12 páginas
    html = html.replace(/\s*<!-- Quiénes somos[\s\S]*?-->\s*<section class="inicio-bloque inicio-info"[\s\S]*?<\/section>/, "");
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
        `<h1>${escapeHtml(seo.h1)}</h1>\n    <div class="intro-categoria"><p>${escapeHtml(seo.intro)}</p>${enlaceIntro(seo)}</div>`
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

// ---------- páginas fijas (/preguntas-frecuentes/…) ----------

// Borradores (JS/paginas.js): "[[texto]]" sale resaltado en amarillo; en los datos para Google va sin marcas.
const conMarcas = (t) => escapeHtml(t).replace(/\[\[([\s\S]+?)\]\]/g, "<mark>$1</mark>");
const sinMarcas = (t) => String(t).replace(/\[\[([\s\S]+?)\]\]/g, "$1");

// Contenido de un grupo además de las preguntas: intro, tabla, pasos (lista numerada), lista y texto (al final).
function bloquesDeGrupo(g) {
    let html = "";
    if (g.intro) html += `        <p class="texto-politica">${conMarcas(g.intro)}</p>\n`;
    if (g.tabla)
        html += `        <div class="tabla-politica-envoltura"><table class="tabla-politica">
            <thead><tr>${g.tabla.columnas.map((c) => `<th scope="col">${conMarcas(c)}</th>`).join("")}</tr></thead>
            <tbody>
${g.tabla.filas.map((f) => `            <tr>${f.map((c, j) => (j === 0 ? `<th scope="row">${conMarcas(c)}</th>` : `<td>${conMarcas(c)}</td>`)).join("")}</tr>`).join("\n")}
            </tbody>
        </table></div>
`;
    if (g.pasos) html += `        <ol class="lista-politica">${g.pasos.map((x) => `<li>${conMarcas(x)}</li>`).join("")}</ol>\n`;
    if (g.lista) html += `        <ul class="lista-politica">${g.lista.map((x) => `<li>${conMarcas(x)}</li>`).join("")}</ul>\n`;
    for (const parrafo of [g.texto || []].flat()) html += `        <p class="texto-politica">${conMarcas(parrafo)}</p>\n`;
    return html;
}

// ---------- enlaces a páginas de ayuda ----------
//
// En index.html y producto.html, lo que enlaza a una página de JS/paginas.js lleva data-requiere="slug".
// Si esa página no está publicada, el enlace se quita (con data-si-falta, queda solo su texto). En la
// vista previa se ven también las ocultas, y las que aún no existen salen como "próximamente".
// Además cada página dice cuáles están publicadas, para el JS (JS/config.js → paginaPublicada).
function terminarHtml(html) {
    html = html.replace(/<a\b([^>]*?)\sdata-requiere="([^"]+)"([^>]*)>([\s\S]*?)<\/a>/g, (todo, antes, slug, despues, texto) => {
        const atributos = `${antes}${despues}`.replace(/\sdata-si-falta\b/, "");
        if (PAGINAS_ACTIVAS.has(slug)) return `<a${atributos}>${texto}</a>`;
        if (/\sdata-si-falta\b/.test(`${antes}${despues}`)) return texto;
        return VISTA_PREVIA ? `<span class="enlace-proximo">${texto} <small>(próximamente)</small></span>` : "";
    });
    html = html.replace(/<li>\s*<\/li>\s*/g, "");
    if (!html.includes('name="paginas-publicadas"')) {
        html = reemplazar(html, "</head>", `    <meta name="paginas-publicadas" content="${[...PAGINAS_ACTIVAS].join(" ")}">\n</head>`);
    }
    return html;
}

// Política de seguridad (CSP) de cada página: el navegador solo ejecuta código de este sitio y de
// los servicios que usa, y solo se conecta a ellos. Si alguien lograra meter código en un producto,
// no se ejecuta. GitHub Pages no permite cabeceras propias: va como <meta>. Los <script> escritos en
// la página se permiten por su huella (sha256), que se calcula aquí; los onclick="" no funcionan.
// Al agregar un servicio externo nuevo hay que sumarlo a esta lista.
// Las direcciones van lo más exactas posible: www.gstatic.com y googletagmanager.com completos
// alojan también código de terceros que serviría para saltarse la política.
const SDK_FIREBASE = "https://www.gstatic.com/firebasejs/13.5.1/"; // la misma versión de JS/firebase.js, JS/datos.js y admin.html
const MEDICION = "https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com";
const POLITICAS = {
    web: {
        "script-src": `'self' https://www.googletagmanager.com/gtag/js ${SDK_FIREBASE}`,
        "connect-src": `'self' https://firestore.googleapis.com ${MEDICION}`,
        "img-src": `'self' data: blob: https://i.ibb.co ${MEDICION}`,
        "frame-src": "'none'",
    },
    admin: {
        "script-src": `'self' ${SDK_FIREBASE}`,
        "connect-src": "'self' https://firestore.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://api.imgbb.com",
        "img-src": "'self' data: blob: https://i.ibb.co",
        "frame-src": "'none'",
    },
};
function conPolitica(html, politica) {
    const huellas = new Set();
    for (const [, atributos, codigo] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
        const tipo = atributos.match(/\btype="([^"]*)"/)?.[1];
        if (/\bsrc=/.test(atributos) || (tipo && tipo !== "module")) continue;
        // El navegador calcula la huella con saltos de línea \n, aunque el archivo tenga \r\n
        huellas.add(`'sha256-${createHash("sha256").update(codigo.replace(/\r\n?/g, "\n")).digest("base64")}'`);
    }
    const reglas = {
        "default-src": "'self'",
        ...politica,
        "script-src": [politica["script-src"], ...huellas].join(" "),
        "style-src": "'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src": "'self' https://fonts.gstatic.com",
        "object-src": "'none'",
        "base-uri": "'self'",
        "form-action": "'self'",
    };
    const texto = Object.entries(reglas).map(([k, v]) => `${k} ${v}`).join("; ");
    const nuevo = html.replace(/<meta charset="[^"]*">/i, (m) => `${m}\n    <meta http-equiv="Content-Security-Policy" content="${texto}">\n    <meta name="referrer" content="strict-origin-when-cross-origin">`);
    if (nuevo === html) throw new Error("Una página no tiene <meta charset>: no se pudo poner la política de seguridad");
    return nuevo;
}

// Texto de JS/paginas.js con la plantilla de index.html (menú, buscador y carrito iguales).
// El router (JS/catalogo.js) muestra la sección marcada en data-pagina mientras no haya ruta en el hash.
function paginaFija(plantilla, slug, pagina) {
    const url = `${SITIO}/${slug}/`;
    const id = `pagina-${slug}`;
    const preguntas = pagina.grupos.flatMap((g) => g.preguntas || []);
    const datos = [
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
                { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITIO}/` },
                { "@type": "ListItem", position: 2, name: pagina.h1, item: url },
            ],
        },
        preguntas.length
            ? {
                  "@context": "https://schema.org",
                  "@type": "FAQPage",
                  mainEntity: preguntas.map((q) => ({ "@type": "Question", name: sinMarcas(q.p), acceptedAnswer: { "@type": "Answer", text: sinMarcas(q.r) } })),
              }
            : null,
    ].filter(Boolean);

    const whatsapp = `https://wa.me/${TIENDA.whatsapp}?text=${encodeURIComponent(pagina.mensajeWhatsApp || "Hola Skynet Smart")}`;
    const seccion = `<section id="${id}" class="seccion-oculta seccion-activa pagina-fija${pagina.politica ? " pagina-politica" : ""}">
    <h1>${escapeHtml(pagina.h1)}</h1>
${pagina.borrador ? `    <p class="aviso-borrador" role="note">Borrador para revisión: esta página no está publicada. Lo resaltado en amarillo está por confirmar.</p>
` : ""}    <div class="intro-categoria"><p>${conMarcas(pagina.intro)}</p></div>
${pagina.herramienta ? `    <div class="herramienta" data-herramienta="${escapeHtml(pagina.herramienta)}"></div>
` : ""}${pagina.grupos
    .map(
        (g, i) => `    <section class="faq-categoria" aria-labelledby="${id}-${i}">
        <h2 id="${id}-${i}">${escapeHtml(g.titulo)}</h2>
${bloquesDeGrupo(g)}        ${(g.preguntas || []).map((q) => `<details><summary>${conMarcas(q.p)}</summary><p>${conMarcas(q.r)}</p></details>`).join("\n        ")}
    </section>`
    )
    .join("\n")}
    <div class="pagina-cierre">
        <p>${escapeHtml(pagina.cierre || "¿Tiene otra pregunta?")}</p>
        <a class="btn btn-primario" href="${escapeHtml(whatsapp)}" target="_blank" rel="noopener">Escríbanos por WhatsApp</a>
    </div>
</section>
`;

    let html = plantilla;
    html = reemplazar(html, '<html lang="es">', `<html lang="es" data-pagina="${id}">`);
    html = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(pagina.titulo)}</title>`);
    html = html.replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${escapeHtml(pagina.descripcion)}">`);
    html = html.replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`);
    html = html.replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${escapeHtml(pagina.h1)}">`);
    html = html.replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${escapeHtml(pagina.descripcion)}">`);
    html = html.replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`);
    html = reemplazar(html, "</head>", `${datos.map((d) => `    <script type="application/ld+json">${jsonEnHtml(d)}</script>`).join("\n")}\n</head>`);
    html = html.replace(/<h1 id="hero-titulo">([\s\S]*?)<\/h1>/, '<h2 id="hero-titulo">$1</h2>');
    html = html.replace(/\s*<!-- Quiénes somos[\s\S]*?-->\s*<section class="inicio-bloque inicio-info"[\s\S]*?<\/section>/, "");
    html = reemplazar(html, '<div id="pantallaInicio">', `${seccion}<div id="pantallaInicio" hidden>`);
    html = html.replace(/href="#\/"/g, 'href="/"');
    // Herramienta interactiva (JS/<herramienta>.js), después del script de la tienda
    if (pagina.herramienta) html = reemplazar(html, "</body>", `<script type="module" src="/JS/${pagina.herramienta}.js?v=1"></script>
</body>`);
    return rutasDesdeLaRaiz(html);
}

// ---------- llms.txt ----------

// Resumen de la tienda para asistentes de IA (ChatGPT, Claude, Perplexity…), formato de llmstxt.org.
// Se arma en cada publicación con los textos de JS/categorias.js (solo las categorías publicadas).
function llmsTxt(categorias) {
    const lineasCategoria = categorias.map((slug) => {
        const seo = CATEGORIAS_SEO[slug];
        return `- [${seo.h1}](${SITIO}/c/${slug}/): ${seo.descripcion}`;
    });
    return `# ${TIENDA.nombre}

> Tienda de tecnología en Cuenca, Ecuador, con más de 12 años de experiencia. Vende laptops, componentes, impresoras y tintas, equipos de redes, UPS y accesorios con el precio final con IVA incluido, y da servicio técnico a hogares y empresas. Envía a todo Ecuador y atiende pedidos por WhatsApp.

## Datos de la tienda

- Dirección: Manuel Vega 7-32, entre Presidente Córdova y Sucre, Cuenca, Azuay, Ecuador.
- Horario: ${TIENDA.horario}.
- WhatsApp: +${TIENDA.whatsapp} (https://wa.me/${TIENDA.whatsapp}). Teléfonos: ${TIENDA.telefonos}. Correo: ${TIENDA.email}.
- Pagos: efectivo, transferencia bancaria y tarjeta de crédito o débito.
- Envíos: a todo Ecuador. El costo depende de la ciudad y del peso, y se confirma por WhatsApp antes del pago. También se puede retirar en la tienda.
- Precios: en dólares (USD), con IVA incluido. Precios y disponibilidad se actualizan desde el inventario de la tienda al menos una vez al día; confírmelos en la ficha del producto o por WhatsApp.
- Cómo comprar: agregar productos al carrito de la web y enviar el pedido por WhatsApp, o escribir directamente. Lo que no está en el catálogo se puede pedir: muchos equipos se consiguen bajo pedido.

## Ayuda

${Object.entries(PAGINAS).map(([slug, pg]) => `- [${pg.h1}](${SITIO}/${slug}/): ${pg.descripcion}`).join("\n")}

## Categorías

${lineasCategoria.join("\n")}

## Catálogo

- [Catálogo completo (JSON)](${SITIO}/catalogo.json): todos los productos con nombre, precio en USD con IVA, disponibilidad y enlace a su ficha. Campo "agotado": sin stock; "estado_web": "bajo_pedido" si se consigue bajo pedido.
- [Mapa del sitio](${SITIO}/sitemap.xml): todas las fichas de producto y categorías.

## Optional

- [Facebook](https://www.facebook.com/skynetsmart.one/)
- [Instagram](https://www.instagram.com/skynet_smart/)
- [TikTok](https://www.tiktok.com/@skynet_smart)
`;
}

// ---------- archivos de productos para Google y Meta ----------

// Productos que se pueden comprar ya (con stock, precio y foto), en el formato de Google Merchant
// Center (RSS 2.0 con atributos g:). Meta (catálogo de Facebook, Instagram y WhatsApp) lee el mismo
// formato. Diferencias del archivo de Meta: fotos en JPG (Meta no garantiza WebP), disponibilidad
// "in stock" y marca "Genérico" cuando no se sabe (Meta la exige; Google no).
// Agotados y "bajo pedido" no van: Google pide fecha de llegada para los productos por pedir.
const xml = (t) =>
    String(t ?? "")
        .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "")
        .replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]);
const esFotoProducto = (u) => Boolean(u) && !/logo/i.test(u);
const esJpgPng = (u) => /\.(jpe?g|png)(\?|$)/i.test(String(u || ""));

// Foto JPG para Meta: la original si ya es JPG/PNG del propio dominio; si no, una copia JPG de la
// foto WebP optimizada (se genera solo en el sitio publicado, no se guarda en el repositorio).
async function fotoJpg(d) {
    if (esJpgPng(d.imagen) && !esExterna(d.imagen)) return d.imagen;
    const origen = d._img && [join(RAIZ, d._img), join(SALIDA, d._img)].find((f) => existsSync(f));
    if (origen) {
        const nombre = `img/meta/${d._img.split("/").pop().replace(/-g\.webp$/, "")}.jpg`;
        const destino = join(SALIDA, nombre);
        if (!existsSync(destino)) {
            mkdirSync(dirname(destino), { recursive: true });
            try {
                await sharp(origen).flatten({ background: "#ffffff" }).jpeg({ quality: 85 }).toFile(destino);
            } catch (e) {
                // Una foto dañada no detiene la publicación: ese producto no va a Meta y el resto sigue
                rmSync(destino, { force: true });
                console.warn(`⚠ Sin foto JPG para Meta (${e.message}): ${d.titulo}`);
                return "";
            }
        }
        return `/${nombre}`;
    }
    return esJpgPng(d.imagen) ? d.imagen : "";
}

// Lista elegida por ventas para el catálogo de Meta (scripts/catalogo-whatsapp.txt).
// Vacía: entran todos los productos con stock.
function listaWhatsApp() {
    const archivo = join(RAIZ, "scripts/catalogo-whatsapp.txt");
    if (!existsSync(archivo)) return null;
    const codigos = readFileSync(archivo, "utf8")
        .split(/\r?\n/)
        .map((l) => l.replace(/#.*/, "").trim())
        .filter(Boolean);
    return codigos.length ? new Set(codigos) : null;
}

// Etiqueta de envío de Google (shipping_label): en Merchant Center permite poner otro costo de envío
// a los productos pesados. Los demás van sin etiqueta y usan la política general.
// "extragrande": generadores, motos, paneles solares y baterías desde 40 Ah.
// "pesado": UPS, inversores, monitores, cases, sillas, impresoras de oficina y PC de escritorio.
function etiquetaEnvio(d) {
    const t = normalizar(d.titulo);
    const amperios = /^bateria/.test(t) ? Number(t.match(/(\d+)\s*ah?\b/)?.[1]) || 0 : 0;
    if (/^(generador|moto(cicleta)?\b|panel(es)? solar)/.test(t) || amperios >= 40) return "extragrande";
    if (["monitores", "case"].includes(d.subcategoria) || /^(ups|inversor|silla)\b/.test(t)) return "pesado";
    if (d.categoria === "impresoras" && !/termic|thermal|label|rotuladora|\btm-/.test(t)) return "pesado";
    if (d.categoria === "computadoras" && /escritorio|all.?in.?one/.test(t)) return "pesado";
    return "";
}

// Costo de envío por producto para Google (reemplaza los $10 de la política general de Merchant Center).
// Tarifas del cotizador de Servientrega desde Cuenca a ciudades principales, con IVA y sin seguro
// (2026-12-24). El seguro es el 1 % del valor más IVA. Se redondea hacia arriba.
const ENVIO_LAPTOP = 7.12; // 3 kg (estimado)
const ENVIO_POR_CODIGO = {
    1156: 13.21, // UPS Forza FX-1500LCD, 11 kg
    5219: 13.21, // UPS Hikvision 2000VA, 11 kg
    5258: 22.39, // UPS Hikvision 3000VA, 19 kg
    5242: 16.03, // Generador Pulsar 1200W, 16 kg
    5259: 38.62, // Generador Pulsar 5000W, 36 kg
    5245: 73.42, // Generador Pulsar 7750W, 84 kg (peso de un modelo parecido)
};
function costoEnvio(d, precio) {
    const esLaptop = d.categoria === "computadoras" && /^laptop\b/.test(normalizar(d.titulo));
    const base = ENVIO_POR_CODIGO[d.codigo_caos] ?? (esLaptop ? ENVIO_LAPTOP : 0);
    return base ? Math.max(10, Math.ceil(base + precio * 0.01 * 1.15)) : 0;
}

async function archivoProductos(entradas, destino) {
    const absoluta = (u) => (u ? new URL(u, `${SITIO}/`).href : "");
    const meta = destino === "meta";
    const elegidos = meta ? listaWhatsApp() : null;
    const hoy = hoyEcuador();
    const items = [];
    for (const e of entradas) {
        const d = e.data;
        const precio = Number(d.precio) || 0;
        if (d.agotado || precio <= 0 || !esFotoProducto(d.imagen)) continue;
        // Oferta (se renueva cada semana): Google y Meta muestran el precio de oferta entre sus fechas.
        // Se publica hasta el domingo de la semana siguiente, para que no se corte si Google o Meta
        // leen el archivo antes de la publicación del lunes.
        const oferta = datosOferta(d, hoy);
        // Los productos en oferta vigente entran a Meta aunque no estén en la lista (colección "Ofertas")
        if (elegidos && !elegidos.has(idDe(e)) && !ofertaVigente(d, hoy)) continue;
        const foto = meta ? await fotoJpg(d) : d._img || (/\.avif(\?|$)/i.test(d.imagen) ? "" : d.imagen);
        if (!foto) continue;
        const foto2 = d._img2 || d.imagen2;
        const marca = d.marca || marcaDe(d.titulo);
        const envio = meta ? 0 : costoEnvio(d, precio);
        const campos = [
            ["g:id", idDe(e)],
            ["g:title", textoPlano(d.titulo, 150)],
            ["g:description", textoPlano(d.descripcion, 5000) || d.titulo],
            ["g:link", SITIO + d._url],
            ["g:image_link", absoluta(foto)],
            !meta && foto2 && foto2 !== foto && esFotoProducto(d.imagen2) ? ["g:additional_image_link", absoluta(foto2)] : null,
            ["g:availability", meta ? "in stock" : "in_stock"],
            ["g:price", `${(oferta ? oferta.anterior : precio).toFixed(2)} USD`],
            oferta ? ["g:sale_price", `${oferta.precio.toFixed(2)} USD`] : null,
            oferta ? ["g:sale_price_effective_date", `${oferta.desde}T00:00-05:00/${sumarDiasFecha(oferta.hasta, 7)}T23:59-05:00`] : null,
            ["g:condition", "new"],
            marca ? ["g:brand", marca] : meta ? ["g:brand", "Genérico"] : ["g:identifier_exists", "no"],
            // "Energía y UPS > UPS": categoría y subcategoría de la tienda
            ["g:product_type", [NOMBRES_CATEGORIA[d.categoria], nombreSubcategoria(d.categoria, d.subcategoria)].filter(Boolean).join(" > ")],
            meta ? null : ["g:shipping_label", etiquetaEnvio(d)],
            envio ? ["g:shipping", [["g:country", "EC"], ["g:price", `${envio.toFixed(2)} USD`]]] : null,
            // Meta: etiquetas para armar las colecciones de WhatsApp (una por categoría)
            meta ? ["g:custom_label_0", NOMBRES_CATEGORIA[d.categoria]] : null,
            meta ? ["g:custom_label_1", nombreSubcategoria(d.categoria, d.subcategoria)] : null,
            // Solo mientras está vigente: con ella se arma la colección "Ofertas" de WhatsApp
            meta && ofertaVigente(d, hoy) ? ["g:custom_label_2", "Oferta"] : null,
        ].filter((c) => c && c[1]);
        items.push(`    <item>\n${campos.map(([k, v]) => `      <${k}>${Array.isArray(v) ? v.map(([k2, v2]) => `<${k2}>${xml(v2)}</${k2}>`).join("") : xml(v)}</${k}>`).join("\n")}\n    </item>`);
    }
    const archivo = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>${xml(TIENDA.nombre)}</title>
    <link>${SITIO}/</link>
    <description>Productos disponibles en ${xml(TIENDA.nombre)}, Cuenca, Ecuador. Precios en USD con IVA incluido.</description>
${items.join("\n")}
  </channel>
</rss>
`;
    return { archivo, cantidad: items.length };
}

// ---------- sitemap ----------

function sitemap(entradas, generado, categorias) {
    const fecha = (iso) => (iso || generado).slice(0, 10);
    const urls = [
        `  <url>\n    <loc>${SITIO}/</loc>\n    <lastmod>${generado.slice(0, 10)}</lastmod>\n  </url>`,
        ...categorias.map((slug) => `  <url>\n    <loc>${SITIO}/c/${slug}/</loc>\n    <lastmod>${generado.slice(0, 10)}</lastmod>\n  </url>`),
        ...Object.keys(PAGINAS).map((slug) => `  <url>\n    <loc>${SITIO}/${slug}/</loc>\n    <lastmod>${generado.slice(0, 10)}</lastmod>\n  </url>`),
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
// Dos problemas hacían lentas las fotos:
//   1. ImgBB (i.ibb.co), donde están la mayoría, a veces tarda 30 s o responde error 503.
//   2. Algunas fotos pesan mucho (hay PNG de varios MB) y se mostraban en tamaño completo.
// Por eso cada foto de producto se sirve desde el propio dominio, en WebP y en dos tamaños:
//   - <código>-g.webp: hasta 1000 px, para la ficha del producto.
//   - <código>-m.webp: hasta 480 px, para tarjetas, carrito y buscador.
// Dónde se guardan:
//   - img/p/ → fotos de ImgBB. Van en el repositorio: bajarlas es lento, así que cada
//     publicación solo descarga las nuevas (de 2 en 2 y con tope de tiempo; lo que no alcance
//     queda para la siguiente). Para bajar de una vez todas las que falten, en una computadora:
//       node scripts/generar-catalogo.mjs --salida _sitio --tope-fotos-min 120   y commit de img/p/
//   - img/l/ → fotos de la carpeta IMAGENES/. Se rehacen al publicar (no van en el repositorio).
// En Firestore no cambia nada: `imagen` sigue igual y admin funciona como siempre. Las copias van
// en `_img` / `_min` / `_img2`, y las páginas las prefieren. Si una foto no se puede descargar o
// procesar, se usa la original: ningún producto queda sin foto.

const FOTOS_IMGBB = join(RAIZ, "img", "p");
const FOTOS_LOCALES = join(RAIZ, "img", "l");
const ORIGINALES_VIEJOS = [".webp", ".jpg", ".jpeg", ".png", ".gif", ".avif"]; // copias sin procesar de la versión anterior
const TOPE_DESCARGAS_MS = Number(opcion("--tope-fotos-min") ?? 8) * 60000;
// ImgBB se traba si se le piden muchas fotos a la vez (con 8 a la vez casi todas se cortaban;
// de a una responden en 1 s). Por eso se piden de 2 en 2.
const FOTOS_A_LA_VEZ = 2;
// --sin-descargas: no baja nada de ImgBB y no borra copias (pruebas rápidas en la computadora)
const SIN_DESCARGAS = args.includes("--sin-descargas");
const MAX_BYTES_FOTO = 40 * 1024 * 1024; // ImgBB acepta hasta 32 MB
const CABECERAS_FOTO = {
    "user-agent": "Mozilla/5.0 (compatible; SkynetSmart-publicador/1.0; +https://skynetsmart.com.ec)",
    accept: "image/avif,image/webp,image/*,*/*;q=0.8",
};
const esExterna = (u) => typeof u === "string" && /^https?:\/\//i.test(u) && !u.startsWith(SITIO);
const esLocal = (u) => typeof u === "string" && u && !/^(https?:|\/|data:)/i.test(u);
const sha = (dato) => createHash("sha1").update(dato).digest("hex").slice(0, 16);

const { default: sharp } = await import("sharp");
const FORMATOS_FOTO = new Set(["jpeg", "png", "webp", "gif", "heif"]);

function escribirSeguro(destino, datos) {
    // Se escribe aparte y luego se renombra: nunca queda una foto a medias.
    writeFileSync(`${destino}.tmp`, datos);
    renameSync(`${destino}.tmp`, destino);
}

async function optimizar(datos, dir, id) {
    const fuente = sharp(datos, { failOn: "none" }).rotate();
    const [grande, mini] = await Promise.all([
        fuente.clone().resize({ width: 1000, height: 1000, fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toBuffer(),
        fuente.clone().resize({ width: 480, height: 480, fit: "inside", withoutEnlargement: true }).webp({ quality: 75 }).toBuffer(),
    ]);
    escribirSeguro(join(dir, `${id}-g.webp`), grande);
    escribirSeguro(join(dir, `${id}-m.webp`), mini);
}

const lista = (f) => existsSync(join(f.dir, `${f.id}-g.webp`)) && existsSync(join(f.dir, `${f.id}-m.webp`));

async function bajarFoto(url) {
    for (let intento = 1; intento <= 2; intento++) {
        try {
            const r = await fetch(url, { headers: CABECERAS_FOTO, signal: AbortSignal.timeout(40000) });
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            if (!fotoPermitida(r.url)) throw new Error("el enlace lleva a otro sitio");
            const tipo = r.headers.get("content-type") || "";
            if (!tipo.startsWith("image/")) throw new Error(`no es una imagen (${tipo || "sin tipo"})`);
            if (Number(r.headers.get("content-length")) > MAX_BYTES_FOTO) throw new Error("foto demasiado grande");
            const datos = Buffer.from(await r.arrayBuffer());
            if (!datos.length) throw new Error("archivo vacío");
            if (datos.length > MAX_BYTES_FOTO) throw new Error("foto demasiado grande");
            // Se mira el contenido, no lo que dice el servidor: un SVG, por ejemplo, puede traer código.
            const { format } = await sharp(datos).metadata();
            if (!FORMATOS_FOTO.has(format)) throw new Error(`formato no permitido (${format})`);
            return datos;
        } catch (e) {
            if (intento === 2) {
                console.warn(`⚠ Foto no copiada (${e.message}); se usa el enlace original: ${url}`);
                return null;
            }
            await new Promise((listo) => setTimeout(listo, 3000 * intento));
        }
    }
    return null;
}

async function procesarFotos(entradas) {
    mkdirSync(FOTOS_IMGBB, { recursive: true });
    mkdirSync(FOTOS_LOCALES, { recursive: true });

    // Una "fuente" por foto distinta: las de ImgBB se identifican por su enlace; las locales, por
    // su contenido (si se reemplaza el archivo, se vuelve a procesar).
    const fuentes = new Map();
    const fuenteDe = (u) => {
        if (fuentes.has(u)) return fuentes.get(u);
        let f = null;
        if (esExterna(u)) f = { tipo: "imgbb", url: u, dir: FOTOS_IMGBB, carpeta: "p", id: sha(u) };
        else if (esLocal(u) && existsSync(join(RAIZ, u))) f = { tipo: "local", ruta: join(RAIZ, u), dir: FOTOS_LOCALES, carpeta: "l", id: sha(readFileSync(join(RAIZ, u))) };
        fuentes.set(u, f);
        return f;
    };
    for (const e of entradas) for (const u of [e.data.imagen, e.data.imagen2]) if (u) fuenteDe(u);
    const todas = [...new Set([...fuentes.values()].filter(Boolean))];
    const unicas = [...new Map(todas.map((f) => [`${f.carpeta}/${f.id}`, f])).values()];

    const estad = { imgbb: 0, imgbbListas: 0, descargadas: 0, locales: 0, localesNuevas: 0, errores: 0 };
    const procesar = async (f, datos) => {
        try {
            await optimizar(datos, f.dir, f.id);
            return true;
        } catch (e) {
            estad.errores++;
            console.warn(`⚠ Foto no procesada (${e.message}): ${f.url || relative(RAIZ, f.ruta)}`);
            return false;
        }
    };

    // 1. Fotos de IMAGENES/: rápidas, sin tope
    for (const f of unicas.filter((f) => f.tipo === "local")) {
        estad.locales++;
        if (!lista(f) && (await procesar(f, readFileSync(f.ruta)))) estad.localesNuevas++;
    }

    // 2. Fotos de ImgBB: primero las copias sin procesar de la versión anterior; luego descargas
    const deImgbb = unicas.filter((f) => f.tipo === "imgbb");
    estad.imgbb = deImgbb.length;
    const pendientes = [];
    for (const f of deImgbb) {
        if (lista(f)) continue;
        const vieja = ORIGINALES_VIEJOS.map((ext) => join(FOTOS_IMGBB, f.id + ext)).find((r) => existsSync(r));
        if (vieja && (await procesar(f, readFileSync(vieja)))) rmSync(vieja, { force: true });
        else if (!SIN_DESCARGAS) pendientes.push(f);
    }
    let siguiente = 0;
    const limite = Date.now() + TOPE_DESCARGAS_MS;
    const trabajador = async () => {
        while (siguiente < pendientes.length && Date.now() < limite) {
            const f = pendientes[siguiente++];
            const datos = await bajarFoto(f.url);
            if (datos && (await procesar(f, datos))) estad.descargadas++;
        }
    };
    await Promise.all(Array.from({ length: FOTOS_A_LA_VEZ }, trabajador));
    const sinIntentar = pendientes.length - Math.min(siguiente, pendientes.length);
    if (sinIntentar) console.warn(`⚠ Se acabó el tiempo para fotos: ${sinIntentar} quedan para la próxima publicación.`);

    // 3. Limpieza: cada carpeta guarda solo las fotos que el catálogo usa hoy (y nada a medias)
    if (!SIN_DESCARGAS) {
        for (const [dir, carpeta] of [[FOTOS_IMGBB, "p"], [FOTOS_LOCALES, "l"]]) {
            const enUso = new Set(unicas.filter((f) => f.carpeta === carpeta).flatMap((f) => [`${f.id}-g.webp`, `${f.id}-m.webp`]));
            for (const n of readdirSync(dir)) if (!enUso.has(n)) rmSync(join(dir, n), { force: true });
        }
    }

    // 4. Al sitio publicado y a los datos de cada producto
    for (const f of unicas) {
        if (!lista(f)) continue;
        if (f.tipo === "imgbb") estad.imgbbListas++;
        const destino = join(SALIDA, "img", f.carpeta);
        mkdirSync(destino, { recursive: true });
        for (const n of [`${f.id}-g.webp`, `${f.id}-m.webp`]) if (!existsSync(join(destino, n))) cpSync(join(f.dir, n), join(destino, n));
    }
    for (const e of entradas) {
        for (const [campo, grande, mini] of [["imagen", "_img", "_min"], ["imagen2", "_img2", null]]) {
            const u = e.data[campo];
            if (!u) continue;
            const f = fuentes.get(u);
            if (f && lista(f)) {
                e.data[grande] = `/img/${f.carpeta}/${f.id}-g.webp`;
                if (mini) e.data[mini] = `/img/${f.carpeta}/${f.id}-m.webp`;
            } else if (esLocal(u)) {
                // Sin copia: la original, con ruta desde la raíz (funciona también en /p/ y /c/)
                e.data[grande] = `/${u}`;
            }
        }
    }
    return estad;
}

// Una foto solo puede venir de IMAGENES/, de ImgBB o de este mismo sitio. Cualquier otra dirección
// (o una ruta con "..", que se saldría de la carpeta) se descarta: la publicación nunca abre
// archivos ni sitios que alguien escriba en la base de datos.
function fotoPermitida(u) {
    if (typeof u !== "string" || !u) return false;
    if (/^IMAGENES\//.test(u)) return !u.includes("\\") && !u.split("/").includes("..");
    try {
        const { protocol, host } = new URL(u);
        return protocol === "https:" && ["i.ibb.co", new URL(SITIO).host].includes(host);
    } catch {
        return false;
    }
}

// Freno contra borrados o cambios masivos (una cuenta del admin robada, un Excel equivocado). Si de
// golpe falta más de un tercio de los productos, o más del 15 % de los precios se multiplicó o se
// dividió por más de 2, no se publica: la web sigue con la versión anterior y GitHub avisa por
// correo. Si el cambio es correcto: Actions → Publicar sitio → Run workflow → "Aceptar cambio grande".
function frenoDeSeguridad(antes, ahora) {
    if (antes.length < 50) return;
    const actuales = new Map(ahora.map((e) => [e.docId, e.data]));
    const faltan = antes.filter((e) => !actuales.has(e.docId)).length;
    const raros = antes.filter((e) => {
        const [a, b] = [Number(e.data?.precio), Number(actuales.get(e.docId)?.precio)];
        return a > 0 && actuales.has(e.docId) && !(b >= a / 2 && b <= a * 2);
    }).length;
    const motivos = [];
    if (faltan > antes.length / 3) motivos.push(`faltan ${faltan} de ${antes.length} productos`);
    if (raros > antes.length * 0.15) motivos.push(`${raros} de ${antes.length} precios cambiaron a más del doble o a menos de la mitad`);
    if (!motivos.length) return;
    if (process.env.ACEPTAR_CAMBIO_GRANDE === "true") return console.warn(`⚠ Cambio grande aceptado a mano: ${motivos.join("; ")}`);
    throw new Error(`Publicación detenida por seguridad: ${motivos.join("; ")}. La web sigue con la versión anterior. Si el cambio es correcto, publique a mano con "Aceptar cambio grande".`);
}

// ---------- principal ----------

const { docs, fuente } = await obtenerDocumentos();
if (!docs.length) throw new Error("El catálogo vino vacío: no se publica para no dejar la tienda sin productos.");

const generado = new Date().toISOString();

// Fecha de última modificación por producto (para el sitemap): si el producto no cambió
// respecto del catálogo publicado, se conserva su fecha anterior.
const anteriores = new Map();
const publicados = ENTRADA ? [] : await leerPublicado().catch(() => []);
if (!ENTRADA) {
    for (const e of publicados) {
        // Los campos "_" (ficha, fotos copiadas) los agrega este script: no cuentan como cambio.
        const resto = Object.fromEntries(Object.entries(e.data || {}).filter(([k]) => !k.startsWith("_")));
        anteriores.set(e.docId, { firma: JSON.stringify(resto), actualizado: e.actualizado });
    }
}
const firmaDe = (data) => JSON.stringify(data);
const usadas = new Set();
// Los descontinuados sin stock no se publican: ni ficha, ni catálogo, ni sitemap.
const borradores = docs.filter((e) => esBorrador(e.data)).length;
const ocultos = docs.filter((e) => ocultoEnWeb(e.data)).length - borradores;
const entradas = docs.filter((e) => !ocultoEnWeb(e.data)).map((e) => {
    const data = Object.fromEntries(CAMPOS.filter((c) => e.data[c] !== undefined && e.data[c] !== null).map((c) => [c, e.data[c]]));
    // Nombres todo en MAYÚSCULAS → formato normal (scripts/titulos.mjs). La dirección /p/ sale
    // del nombre original, para que no cambie.
    for (const campo of ["imagen", "imagen2"]) {
        if (!data[campo] || fotoPermitida(data[campo])) continue;
        console.warn(`⚠ Foto descartada (dirección no permitida) en ${e.docId}: ${String(data[campo]).slice(0, 80)}`);
        delete data[campo];
    }
    if (data.titulo) data.titulo = tituloNormal(data.titulo);
    if (data.descripcion) data.descripcion = limpiarDescripcion(data.descripcion);
    const previo = anteriores.get(e.docId);
    const actualizado = e.actualizado || (previo && previo.firma === firmaDe(data) ? previo.actualizado : generado);
    // Con el código tal cual (también el genérico 2000), para no cambiar direcciones ya publicadas.
    const base = `${slug(String(data.codigo_caos || data.codigoInterno || e.docId)) || slug(e.docId)}-${slug(e.data.titulo).slice(0, 70).replace(/-+$/, "") || "producto"}`;
    let nombre = base;
    for (let i = 2; usadas.has(nombre); i++) nombre = `${base}-${i}`;
    usadas.add(nombre);
    data._url = `/p/${nombre}.html`;
    return { docId: e.docId, actualizado, data };
});

frenoDeSeguridad(publicados, entradas);

const copiados = copiarSitio();
// El asistente descarga JS/paginas.js: en la web va sin las páginas ocultas, para no publicar borradores
if (!VISTA_PREVIA) {
    writeFileSync(
        join(SALIDA, "JS/paginas.js"),
        `// Generado por scripts/generar-catalogo.mjs: solo las páginas publicadas.\nexport const PAGINAS = ${JSON.stringify(PAGINAS, null, 1)};\nexport const PAGINAS_PUBLICADAS = PAGINAS;\n`
    );
}
for (const archivo of ["index.html", "producto.html"]) writeFileSync(join(SALIDA, archivo), terminarHtml(readFileSync(join(SALIDA, archivo), "utf8")));
const fotos = await procesarFotos(entradas);
const plantilla = terminarHtml(readFileSync(join(RAIZ, "producto.html"), "utf8"));
mkdirSync(join(SALIDA, "p"), { recursive: true });
for (const e of entradas) writeFileSync(join(SALIDA, e.data._url), paginaProducto(plantilla, e));

writeFileSync(join(SALIDA, "catalogo.json"), JSON.stringify({ generado, fuente, productos: entradas.map(({ docId, actualizado, data }) => ({ docId, actualizado, data })) }));
// Páginas de categoría: solo las que tienen productos (y Servicios, que no los necesita)
const plantillaInicio = terminarHtml(readFileSync(join(RAIZ, "index.html"), "utf8"));
const categorias = Object.keys(CATEGORIAS_SEO).filter((slug) => !CATEGORIAS_SEO[slug].galeria || entradas.some((e) => e.data.categoria === slug));
for (const slug of categorias) {
    const { html } = paginaCategoria(plantillaInicio, slug, entradas);
    mkdirSync(join(SALIDA, "c", slug), { recursive: true });
    writeFileSync(join(SALIDA, "c", slug, "index.html"), html);
}

for (const [slug, pagina] of Object.entries(PAGINAS_SALIDA)) {
    mkdirSync(join(SALIDA, slug), { recursive: true });
    writeFileSync(join(SALIDA, slug, "index.html"), paginaFija(plantillaInicio, slug, pagina));
}

// Al final, cuando las páginas ya no cambian: la huella depende del texto exacto de cada <script>
let conCsp = 0;
for (const archivo of readdirSync(SALIDA, { recursive: true })) {
    if (!archivo.endsWith(".html")) continue;
    const ruta = join(SALIDA, archivo);
    writeFileSync(ruta, conPolitica(readFileSync(ruta, "utf8"), archivo === "admin.html" ? POLITICAS.admin : POLITICAS.web));
    conCsp++;
}

writeFileSync(join(SALIDA, "sitemap.xml"), sitemap(entradas, generado, categorias));
writeFileSync(join(SALIDA, "llms.txt"), llmsTxt(categorias));
const feeds = {};
for (const destino of ["google", "meta"]) {
    const { archivo, cantidad } = await archivoProductos(entradas, destino);
    writeFileSync(join(SALIDA, `productos-${destino}.xml`), archivo);
    feeds[destino] = cantidad;
}

console.log(
    `Catálogo: ${entradas.length} productos (fuente: ${fuente})${ocultos ? `; ${ocultos} descontinuados sin publicar` : ""}${borradores ? `; ${borradores} borradores sin publicar` : ""}`
);
console.log(
    `Fotos: ImgBB ${fotos.imgbbListas} de ${fotos.imgbb} servidas desde el dominio (${fotos.descargadas} descargadas ahora); ` +
        `IMAGENES ${fotos.locales} (${fotos.localesNuevas} procesadas ahora)${fotos.errores ? `; ${fotos.errores} con error` : ""}`
);
console.log(`Archivos de productos: Google ${feeds.google}, Meta ${feeds.meta} (productos-google.xml, productos-meta.xml)`);
console.log(`Categorías: ${categorias.length} páginas (${categorias.join(", ")})`);
console.log(`Política de seguridad: ${conCsp} páginas`);
console.log(`Sitio: ${copiados} archivos copiados + ${entradas.length} fichas en ${relative(process.cwd(), SALIDA) || "."}`);
