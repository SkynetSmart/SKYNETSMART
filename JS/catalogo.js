import { cargarProductos } from "./datos.js";
import { NOMBRES_CATEGORIA, NOMBRE_OFERTAS, escapeHtml, formatoPrecio, normalizar, urlWhatsApp } from "./config.js";
import { normalizarProducto, renderTarjeta, renderSkeleton, urlProducto, productosEnOferta } from "./tarjeta.js";
import { iniciarCarritoUI } from "./carrito.js";
import { evento, eventoEcommerce, itemGA } from "./analitica.js";
import { pintarInicio } from "./inicio.js";
import { CATEGORIAS_SEO, PREGUNTAS_COMUNES } from "./categorias.js";
import { prepararSalto, silenciarTransicion } from "./cabecera.js";
import { prepararParaBuscar, buscarProductos } from "./busqueda.js";

// Clave = slug de la URL y valor de `categoria` en Firestore. El id de cada sección en index.html es su nombre visible.
const GALERIAS = {
    computadoras: "galeriacomputadoras",
    celulares: "galeriaCelulares",
    componentes: "galeriaComponentes",
    accesorios: "galeriaAccesorios",
    perifericos: "galeriaPerifericos",
    impresoras: "galeriaImpresoras",
    suministros: "galeriaSuministros",
    redes: "galeriaRedes",
    servicios: null,
    proteccion: "galeriaProteccion",
    software: "galeriaSoftware",
    varios: "galeriaVarios",
};
// Página de categoría generada (/c/<slug>/): sin ruta en el hash, muestra esa categoría.
const CATEGORIA_PAGINA = document.documentElement.dataset.categoria || null;
// Página de texto generada (/preguntas-frecuentes/…): id de su sección; sin ruta en el hash, se muestra esa.
const PAGINA_FIJA = document.documentElement.dataset.pagina || null;
const TITULO_INICIAL = document.title;

const CATEGORIAS = Object.fromEntries(
    Object.entries(GALERIAS).map(([slug, galeria]) => [slug, { seccion: NOMBRES_CATEGORIA[slug], nombre: NOMBRES_CATEGORIA[slug], galeria }])
);

const PILDORAS = {
    btnSubTodo: ["suministros", "todo"],
    btnSubTinta: ["suministros", "Tinta"],
    btnSubLaser: ["suministros", "Laser"],
    btnSubTermico: ["suministros", "Termico"],
    btnSubMatricial: ["suministros", "Matricial"],

    btnPeriTodo: ["perifericos", "todo"],
    btnPeriMonitores: ["perifericos", "monitores"],
    btnPeriTeclados: ["perifericos", "teclados"],
    btnPeriMouses: ["perifericos", "mouses"],
    btnPeriCamaras: ["perifericos", "camaras"],
    btnPeriAudio: ["perifericos", "audio-domotica"],
    btnPeriMemorias: ["perifericos", "almacenamiento-extra"],
    btnPeriVarios: ["perifericos", "accesorios-varios"],

    btnCompTodo: ["componentes", "todo"],
    btnCompMainboard: ["componentes", "mainboard"],
    btnCompAlmacenamiento: ["componentes", "almacenamiento"],
    btnCompProcesador: ["componentes", "procesador"],
    btnCompTarjetaVideo: ["componentes", "tarjetavideo"],
    btnCompRam: ["componentes", "ram"],
    btnCompCase: ["componentes", "case"],
    btnCompFuente: ["componentes", "fuente"],
    btnCompRefrigeracion: ["componentes", "refrigeracion"],

    btnAccTodo: ["accesorios", "todo"],
    btnAccCargadores: ["accesorios", "cargadores-cables"],
    btnAccCables: ["accesorios", "cables-adaptadores"],
    btnAccHubs: ["accesorios", "hubs-multipuertos"],
    btnAccFundas: ["accesorios", "fundas-mochilas"],
    btnAccAlmacenamiento: ["accesorios", "almacenamiento-externo"],
    btnAccRepuestos: ["accesorios", "repuestos-laptop"],
    btnAccOtros: ["accesorios", "otros-accesorios"],

    btnVarTodo: ["varios", "todo"],
    btnVarBiometricos: ["varios", "biometricos-seguridad"],
    btnVarPuntoVenta: ["varios", "punto-venta"],
    btnVarVideo: ["varios", "video-streaming"],
    btnVarTelefonia: ["varios", "telefonia"],
    btnVarSoportes: ["varios", "soportes"],
    btnVarLimpieza: ["varios", "limpieza-repuestos"],
    btnVarWearables: ["varios", "wearables"],
    btnVarOtros: ["varios", "otros-varios"],

    // Energía y UPS: valores de JS/subcategorias.js
    btnEneTodo: ["proteccion", "todo"],
    btnEneUps: ["proteccion", "UPS"],
    btnEneReguladores: ["proteccion", "Reguladores"],
    btnEneBaterias: ["proteccion", "Baterías"],
    btnEneInversores: ["proteccion", "Inversores"],
    btnEneSolar: ["proteccion", "Solar"],
    btnEneGeneradores: ["proteccion", "Generadores"],
    btnEneElectrico: ["proteccion", "Eléctrico"],

    // Redes: valores de JS/subcategorias.js
    btnRedTodo: ["redes", "todo"],
    btnRedRouters: ["redes", "Routers"],
    btnRedSwitches: ["redes", "Switches"],
    btnRedAccessPoint: ["redes", "Access Point"],
    btnRedAdaptadores: ["redes", "Adaptadores"],
    btnRedCableado: ["redes", "Cableado"],
    btnRedCamaras: ["redes", "Seguridad"],
    btnRedTelefonia: ["redes", "Telefonia IP"],
};

const ORDEN_SUBCATEGORIA = {
    componentes: { mainboard: 1, almacenamiento: 2, procesador: 3, tarjetavideo: 4, ram: 5, case: 6, fuente: 7, refrigeracion: 8 },
    perifericos: { monitores: 1, teclados: 2, mouses: 3, camaras: 4, "audio-domotica": 5, "almacenamiento-extra": 6, "accesorios-varios": 7 },
    // Mismo orden que JS/subcategorias.js: UPS primero
    proteccion: { UPS: 1, Reguladores: 2, "Baterías": 3, Inversores: 4, Solar: 5, Generadores: 6, "Eléctrico": 7 },
    redes: { Routers: 1, Switches: 2, "Access Point": 3, Adaptadores: 4, Cableado: 5, Seguridad: 6, "Telefonia IP": 7 },
};

function prioridadFamiliaSuministro(t) {
    if (t.includes("544")) return 10;
    if (t.includes("504")) return 20;
    if (t.includes("664")) return 30;
    if (t.includes("t748xxl")) return 40;
    if (t.includes("canon")) return 50;
    if (t.includes("almohadilla") || t.includes("mantenimiento")) return 60;
    if (t.includes("bond") || t.includes("resma")) return 70;
    if (t.includes("toner")) return 80;
    if (t.includes("ribbon")) return 90;
    if (t.includes("termico")) return 100;
    if (t.includes("etiqueta")) return 110;
    if (t.includes("quimico")) return 120;
    if (t.includes("cinta")) return 130;
    return 999;
}

function prioridadColor(t) {
    if (t.includes("negro")) return 1;
    if (t.includes("cyan")) return 2;
    if (t.includes("magenta")) return 3;
    if (t.includes("amarillo")) return 4;
    return 5;
}

function comparadorRecomendado(categoria) {
    const porTitulo = (a, b) => a.titulo.localeCompare(b.titulo);
    const mapa = ORDEN_SUBCATEGORIA[categoria];
    if (mapa) {
        return (a, b) => (mapa[a.subcategoria] || 99) - (mapa[b.subcategoria] || 99) || porTitulo(a, b);
    }
    if (categoria === "suministros") {
        return (a, b) =>
            prioridadFamiliaSuministro(a._titulo) - prioridadFamiliaSuministro(b._titulo) ||
            prioridadColor(a._titulo) - prioridadColor(b._titulo);
    }
    return porTitulo;
}

// ---------- Estado ----------

let productos = null;
let errorCarga = false;
const estado = { orden: "recomendado", soloDisponibles: false };
let seccionActual = null;
let ultimoTerminoRegistrado = null;
const menosMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)");

// ---------- Memoria local: búsquedas recientes y categorías más visitadas ----------

const CLAVE_BUSQUEDAS = "skynet_busquedas";
const CLAVE_VISITAS = "skynet_categorias_vistas";
const CATEGORIAS_POPULARES = ["computadoras", "componentes", "accesorios", "perifericos", "suministros", "redes"];

function leerLocal(clave, porDefecto) {
    try {
        const v = JSON.parse(localStorage.getItem(clave));
        // Si lo guardado está dañado o no tiene la forma esperada, se ignora
        if (Array.isArray(porDefecto)) return Array.isArray(v) ? v.filter((x) => typeof x === "string") : porDefecto;
        return v && typeof v === "object" ? v : porDefecto;
    } catch {
        return porDefecto;
    }
}

function guardarLocal(clave, valor) {
    try {
        localStorage.setItem(clave, JSON.stringify(valor));
    } catch {
        /* sin almacenamiento disponible */
    }
}

function guardarBusqueda(q) {
    const clave = normalizar(q).trim();
    const lista = leerLocal(CLAVE_BUSQUEDAS, []).filter((b) => normalizar(b).trim() !== clave);
    guardarLocal(CLAVE_BUSQUEDAS, [q, ...lista].slice(0, 6));
}

function contarVisita(categoria) {
    const visitas = leerLocal(CLAVE_VISITAS, {});
    visitas[categoria] = (visitas[categoria] || 0) + 1;
    guardarLocal(CLAVE_VISITAS, visitas);
}

// Las 6 más visitadas por este cliente, completadas con las populares de la tienda.
function categoriasSugeridas() {
    const visitas = leerLocal(CLAVE_VISITAS, {});
    const propias = Object.keys(visitas)
        .filter((c) => CATEGORIAS[c])
        .sort((a, b) => visitas[b] - visitas[a]);
    return [...new Set([...propias, ...CATEGORIAS_POPULARES])].slice(0, 6);
}

function htmlChipsCategorias(clase = "chip-categoria", conRol = false) {
    return categoriasSugeridas()
        .map(
            (c, i) =>
                `<a href="/c/${c}/" class="${clase}"${conRol ? ` role="option" id="sug-c${i}"` : ""}>${escapeHtml(CATEGORIAS[c].nombre)}</a>`
        )
        .join("");
}

const pantallaInicio = document.getElementById("pantallaInicio");
const inputBuscar = document.getElementById("buscar");

async function cargarCatalogo() {
    try {
        // Catálogo estático (sin lecturas de Firestore); Firestore solo como respaldo
        const lista = await cargarProductos();
        productos = lista.map((e) => prepararParaBuscar(normalizarProducto(e.docId, e.data)));
    } catch (err) {
        console.error("Error al cargar productos:", err);
        errorCarga = true;
        productos = [];
    }
    renderRuta();
    if (document.activeElement === inputBuscar && inputBuscar.value.trim()) pintarSugerencias();
}

// ---------- Búsqueda ----------

// Misma búsqueda que el asistente (JS/busqueda.js): plurales, sinónimos y precio ("hasta $600")
function buscar(q) {
    if (!productos) return [];
    return buscarProductos(productos.filter((p) => CATEGORIAS[p.categoria]?.galeria), q);
}

// ---------- Ordenar / filtrar ----------

function compararPrecio(a, b, signo) {
    const sinA = !(a.precio > 0);
    const sinB = !(b.precio > 0);
    if (sinA || sinB) return sinA - sinB;
    return (a.precio - b.precio) * signo;
}

function ordenar(lista, categoria) {
    const copia = lista.slice();
    if (estado.orden === "precio-asc") copia.sort((a, b) => compararPrecio(a, b, 1));
    else if (estado.orden === "precio-desc") copia.sort((a, b) => compararPrecio(a, b, -1));
    else if (categoria) copia.sort(comparadorRecomendado(categoria));
    // Primero lo que hay en tienda, luego "Bajo pedido" y al final los agotados
    const rango = (p) => (p.agotado ? 2 : p.bajoPedido ? 1 : 0);
    return copia.sort((a, b) => rango(a) - rango(b));
}

function asegurarBarra(seccion, galeria) {
    let barra = seccion.querySelector(".barra-catalogo");
    if (!barra) {
        barra = document.createElement("div");
        barra.className = "barra-catalogo";
        barra.innerHTML = `
            <span class="barra-conteo" aria-live="polite"></span>
            <label class="barra-orden">Ordenar
                <select data-orden>
                    <option value="recomendado">Recomendado</option>
                    <option value="precio-asc">Precio: menor a mayor</option>
                    <option value="precio-desc">Precio: mayor a menor</option>
                </select>
            </label>
            <label class="barra-disponibles"><input type="checkbox" data-disponibles> Solo disponibles</label>`;
        const contenedor = galeria.parentElement;
        contenedor.parentElement.insertBefore(barra, contenedor);
    }
    barra.querySelector("[data-orden]").value = estado.orden;
    barra.querySelector("[data-disponibles]").checked = estado.soloDisponibles;
    return barra;
}

function pintar(seccion, galeria, lista, { categoria = null, nombreLista = "", termino = "" } = {}) {
    const conteo = asegurarBarra(seccion, galeria).querySelector(".barra-conteo");

    if (lista === null) {
        conteo.textContent = "Cargando productos…";
        // Las páginas de categoría ya traen las tarjetas en el HTML: se dejan hasta que llegue el catálogo.
        if (!galeria.hasAttribute("data-estatico")) galeria.innerHTML = renderSkeleton();
        return;
    }
    galeria.removeAttribute("data-estatico");
    if (errorCarga) {
        conteo.textContent = "";
        galeria.innerHTML = `<div class="catalogo-vacio"><p>No pudimos cargar el catálogo.</p><button type="button" class="btn btn-primario">Reintentar</button></div>`;
        galeria.querySelector(".catalogo-vacio button").addEventListener("click", () => location.reload());
        return;
    }

    let visibles = ordenar(lista, categoria);
    if (estado.soloDisponibles) visibles = visibles.filter((p) => !p.agotado);
    conteo.textContent = `${visibles.length} producto${visibles.length === 1 ? "" : "s"}`;

    if (!visibles.length) {
        const consulta = termino
            ? `Hola Skynet Smart, estoy buscando: ${termino}. ¿Lo tienen o lo pueden conseguir?`
            : `Hola Skynet Smart, busco productos de ${nombreLista}`;
        const filtrado = estado.soloDisponibles && lista.length > 0;
        galeria.innerHTML = `
            <div class="catalogo-vacio">
                <p class="vacio-titulo">No encontramos productos${termino ? ` para “${escapeHtml(termino)}”` : " aquí"}.</p>
                ${
                    filtrado
                        ? `<p>Hay ${lista.length} agotado${lista.length === 1 ? "" : "s"}. Quita “Solo disponibles” para verlos.</p>`
                        : termino
                        ? `<p>Revisa la ortografía, prueba con menos palabras o pregúntanos: muchas cosas las conseguimos bajo pedido.</p>`
                        : ""
                }
                <a class="btn btn-wa" href="${urlWhatsApp(consulta)}" target="_blank" rel="noopener">Pregúntanos por WhatsApp</a>
                ${termino ? `<div class="vacio-categorias"><span>O explora una categoría</span><div class="chips-categorias">${htmlChipsCategorias()}</div></div>` : ""}
            </div>`;
        return;
    }

    galeria.innerHTML = visibles.map((p, i) => renderTarjeta(p, i, nombreLista)).join("");
    eventoEcommerce("view_item_list", visibles.slice(0, 20).map((p, i) => itemGA(p, 1, i)), { item_list_name: nombreLista });
}

// ---------- Router ----------

function leerRuta() {
    const crudo = location.hash.replace(/^#\/?/, "");
    const [tipo, ...resto] = crudo.split("/");
    const dec = (s) => {
        try {
            return decodeURIComponent(s);
        } catch {
            return s;
        }
    };
    if (tipo === "c" && Object.hasOwn(CATEGORIAS, resto[0] ?? "")) return { tipo: "categoria", categoria: resto[0], sub: resto[1] ? dec(resto[1]) : "todo" };
    if (tipo === "buscar" && resto.join("")) return { tipo: "buscar", q: dec(resto.join("/")) };
    if (tipo === "marca" && resto[0]) return { tipo: "marca", q: dec(resto[0]) };
    if (tipo === "ofertas") return { tipo: "ofertas" };
    // En una página de categoría, sin ruta (o con #contenido) se muestra su categoría; "#/" es el inicio.
    if (CATEGORIA_PAGINA && location.hash !== "#/") return { tipo: "categoria", categoria: CATEGORIA_PAGINA, sub: "todo" };
    if (PAGINA_FIJA && location.hash !== "#/") return { tipo: "fija" };
    return { tipo: "inicio" };
}

// Título, texto de entrada y preguntas frecuentes de la categoría (los mismos de /c/<slug>/).
// Las páginas /c/ ya los traen en el HTML; en el inicio se agregan la primera vez que se abre.
function asegurarTextos(slug, seccion) {
    const seo = CATEGORIAS_SEO[slug];
    if (!seo || seccion.querySelector(".intro-categoria")) return;
    const titulo = seccion.querySelector("h2");
    if (titulo) {
        titulo.textContent = seo.h1;
        titulo.insertAdjacentHTML("afterend", `<div class="intro-categoria"><p>${escapeHtml(seo.intro)}</p>${seo.enlace ? `<p class="intro-enlace"><a href="${escapeHtml(seo.enlace.href)}">${escapeHtml(seo.enlace.texto)}</a></p>` : ""}</div>`);
    }
    const preguntas = [...seo.preguntas, ...PREGUNTAS_COMUNES]
        .map((q) => `<details><summary>${escapeHtml(q.p)}</summary><p>${escapeHtml(q.r)}</p></details>`)
        .join("");
    seccion.insertAdjacentHTML(
        "beforeend",
        `<section class="faq-categoria" aria-labelledby="faq-${slug}"><h2 id="faq-${slug}">Preguntas frecuentes</h2>${preguntas}</section>`
    );
}

function mostrarSolo(seccion) {
    document.querySelectorAll(".seccion-oculta.seccion-activa").forEach((s) => s.classList.remove("seccion-activa"));
    pantallaInicio.hidden = Boolean(seccion);
    if (seccion) seccion.classList.add("seccion-activa");
}

function marcarMenu(categoria) {
    document.querySelectorAll(".carrusel .enlace").forEach((a) => {
        a.classList.toggle("activo", a.getAttribute("href") === `/c/${categoria}/`);
    });
}

function irArriba(seccionId) {
    if (seccionActual !== seccionId) window.scrollTo({ top: 0 });
    seccionActual = seccionId;
}

function renderRuta() {
    const ruta = leerRuta();
    cerrarSugerencias();

    if (ruta.tipo === "fija") {
        mostrarSolo(document.getElementById(PAGINA_FIJA));
        marcarMenu(null);
        return;
    }

    if (ruta.tipo === "inicio") {
        if (CATEGORIA_PAGINA || PAGINA_FIJA) {
            location.assign("/");
            return;
        }
        document.title = TITULO_INICIAL;
        mostrarSolo(null);
        marcarMenu(null);
        inputBuscar.value = "";
        pintarInicio(errorCarga ? [] : productos);
        irArriba(null);
        return;
    }

    if (ruta.tipo === "categoria") {
        const cat = CATEGORIAS[ruta.categoria];
        const seccion = document.getElementById(cat.seccion);
        asegurarTextos(ruta.categoria, seccion);
        document.title = CATEGORIAS_SEO[ruta.categoria]?.titulo || TITULO_INICIAL;
        mostrarSolo(seccion);
        marcarMenu(ruta.categoria);
        inputBuscar.value = "";
        seccion.querySelectorAll(".btn-pildora, .btn-suministro").forEach((b) => {
            b.classList.toggle("activo", PILDORAS[b.id]?.[1] === ruta.sub);
        });
        if (cat.galeria) {
            const lista = productos && productos.filter((p) => p.categoria === ruta.categoria && (ruta.sub === "todo" || p.subcategoria === ruta.sub));
            pintar(seccion, document.getElementById(cat.galeria), lista, { categoria: ruta.categoria, nombreLista: cat.nombre });
        }
        if (seccionActual !== cat.seccion) contarVisita(ruta.categoria);
        irArriba(cat.seccion);
        return;
    }

    const nota = document.getElementById("resultados-nota");
    if (ruta.tipo === "ofertas") {
        document.title = `${NOMBRE_OFERTAS} | Skynet Smart`;
        const seccion = document.getElementById("Resultados");
        mostrarSolo(seccion);
        marcarMenu(null);
        inputBuscar.value = "";
        document.getElementById("resultados-titulo").textContent = NOMBRE_OFERTAS;
        if (nota) {
            nota.textContent =
                "Precios rebajados que se renuevan cada semana, hasta agotar stock. Mismo precio con tarjeta, transferencia o efectivo.";
            nota.hidden = false;
        }
        pintar(seccion, document.getElementById("galeriaResultados"), productos && productosEnOferta(productos), { nombreLista: NOMBRE_OFERTAS });
        irArriba("ofertas");
        return;
    }
    if (nota) nota.hidden = true;

    document.title = TITULO_INICIAL;
    const seccion = document.getElementById("Resultados");
    mostrarSolo(seccion);
    marcarMenu(null);
    inputBuscar.value = ruta.q;
    document.getElementById("resultados-titulo").textContent =
        ruta.tipo === "marca" ? `Marca: ${ruta.q.toUpperCase()}` : `Resultados para “${ruta.q}”`;
    const resultados = productos && buscar(ruta.q);
    pintar(seccion, document.getElementById("galeriaResultados"), resultados, {
        nombreLista: ruta.tipo === "marca" ? `Marca ${ruta.q}` : "Búsqueda",
        termino: ruta.q,
    });
    if (productos && ultimoTerminoRegistrado !== ruta.q) {
        // `resultados` permite ver en GA4 qué buscan los clientes y no encuentran (= 0).
        evento("search", { search_term: ruta.q, resultados: resultados.length });
        if (ruta.tipo === "buscar") guardarBusqueda(ruta.q);
        ultimoTerminoRegistrado = ruta.q;
    }
    irArriba(`${ruta.tipo}:${ruta.q}`);
}

// ---------- Sugerencias del buscador ----------

const formBuscar = inputBuscar.closest("form");
const caja = document.createElement("div");
caja.className = "sugerencias";
caja.id = "sugerencias";
caja.setAttribute("role", "listbox");
caja.hidden = true;
formBuscar.appendChild(caja);
inputBuscar.setAttribute("role", "combobox");
inputBuscar.setAttribute("aria-autocomplete", "list");
inputBuscar.setAttribute("aria-controls", "sugerencias");
inputBuscar.setAttribute("aria-expanded", "false");

let indiceActivo = -1;
let temporizador;

function cerrarSugerencias() {
    caja.hidden = true;
    indiceActivo = -1;
    inputBuscar.setAttribute("aria-expanded", "false");
    inputBuscar.removeAttribute("aria-activedescendant");
}

const ICONO_RELOJ = `<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 3.5a.5.5 0 0 0-1 0V9a.5.5 0 0 0 .252.434l3.5 2a.5.5 0 0 0 .496-.868L8 8.71z"/><path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16m7-8A7 7 0 1 1 1 8a7 7 0 0 1 14 0"/></svg>`;

// Buscador enfocado y vacío: búsquedas recientes + categorías sugeridas.
function pintarPanelInicial() {
    const recientes = leerLocal(CLAVE_BUSQUEDAS, []);
    caja.innerHTML = `
        ${
            recientes.length
                ? `<div class="sug-grupo">
                <div class="sug-cabecera"><span id="sug-recientes-titulo">Búsquedas recientes</span><button type="button" class="btn-texto sug-borrar">Borrar</button></div>
                ${recientes
                    .map(
                        (b, i) =>
                            `<a href="#/buscar/${encodeURIComponent(b)}" class="sug-reciente" role="option" id="sug-r${i}">${ICONO_RELOJ}<span>${escapeHtml(b)}</span></a>`
                    )
                    .join("")}
            </div>`
                : ""
        }
        <div class="sug-grupo">
            <div class="sug-cabecera"><span>Categorías</span></div>
            <div class="sug-chips">${htmlChipsCategorias("sug-chip", true)}</div>
        </div>`;
    indiceActivo = -1;
    caja.hidden = false;
    inputBuscar.setAttribute("aria-expanded", "true");
}

function pintarSugerencias() {
    const q = inputBuscar.value.trim();
    if (!q) return pintarPanelInicial();
    if (!productos) {
        caja.innerHTML = `<div class="sug-vacio">Cargando catálogo…</div>`;
    } else {
        const resultados = buscar(q);
        caja.innerHTML = resultados.length
            ? resultados
                  .slice(0, 6)
                  .map(
                      (p, i) => `
                <a href="${urlProducto(p)}" class="sug-item" role="option" id="sug-${i}">
                    <img src="${escapeHtml(p.miniatura)}" alt="" width="44" height="44" loading="lazy">
                    <span class="sug-titulo">${escapeHtml(p.titulo)}</span>
                    <span class="sug-precio">${formatoPrecio(p.precio)}</span>
                </a>`
                  )
                  .join("") +
              `<a href="#/buscar/${encodeURIComponent(q)}" class="sug-todos" role="option" id="sug-todos">Ver todos los resultados (${resultados.length})</a>`
            : `<div class="sug-vacio">Sin resultados para “${escapeHtml(q)}”.
                 <a href="${urlWhatsApp(`Hola Skynet Smart, estoy buscando: ${q}. ¿Lo tienen o lo pueden conseguir?`)}" target="_blank" rel="noopener" class="sug-wa" role="option" id="sug-wa">Pregúntanos por WhatsApp</a>
               </div>`;
    }
    indiceActivo = -1;
    caja.hidden = false;
    inputBuscar.setAttribute("aria-expanded", "true");
}

function marcarSugerencia(opciones) {
    opciones.forEach((o, i) => o.classList.toggle("activa", i === indiceActivo));
    const activa = opciones[indiceActivo];
    if (activa) {
        inputBuscar.setAttribute("aria-activedescendant", activa.id);
        activa.scrollIntoView({ block: "nearest" });
    }
}

inputBuscar.addEventListener("input", () => {
    clearTimeout(temporizador);
    temporizador = setTimeout(pintarSugerencias, 150);
});
inputBuscar.addEventListener("focus", pintarSugerencias);
inputBuscar.addEventListener("keydown", (e) => {
    const opciones = [...caja.querySelectorAll('[role="option"]')];
    if (e.key === "ArrowDown" && !caja.hidden && opciones.length) {
        e.preventDefault();
        indiceActivo = (indiceActivo + 1) % opciones.length;
        marcarSugerencia(opciones);
    } else if (e.key === "ArrowUp" && !caja.hidden && opciones.length) {
        e.preventDefault();
        indiceActivo = (indiceActivo - 1 + opciones.length) % opciones.length;
        marcarSugerencia(opciones);
    } else if (e.key === "Escape") {
        cerrarSugerencias();
    } else if (e.key === "Enter" && indiceActivo >= 0 && !caja.hidden) {
        e.preventDefault();
        opciones[indiceActivo].click();
    }
});
formBuscar.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = inputBuscar.value.trim();
    if (!q) return;
    cerrarSugerencias();
    inputBuscar.blur();
    const destino = `#/buscar/${encodeURIComponent(q)}`;
    if (location.hash === destino) renderRuta();
    else location.hash = destino;
});
caja.addEventListener("click", (e) => {
    if (e.target.closest(".sug-borrar")) {
        // El botón desaparece al repintar: sin esto, el clic "fuera del buscador" cerraría el panel.
        e.stopPropagation();
        guardarLocal(CLAVE_BUSQUEDAS, []);
        pintarPanelInicial();
        inputBuscar.focus({ preventScroll: true });
        return;
    }
    if (e.target.closest(".sug-todos, .sug-reciente, .sug-chip, .sug-wa")) {
        cerrarSugerencias();
        inputBuscar.blur();
    }
});

// ---------- Eventos globales ----------

document.addEventListener("click", (e) => {
    if (!formBuscar.contains(e.target)) cerrarSugerencias();

    // Enlaces a categorías: son direcciones reales (/c/<slug>/) para que Google las siga.
    // En el inicio se abren sin recargar la página, con el router; en otras páginas, normal.
    const enlaceCategoria = !CATEGORIA_PAGINA && !PAGINA_FIJA && !e.defaultPrevented && e.button === 0 && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) && e.target.closest('a[href^="/c/"]');
    const slugEnlace = enlaceCategoria && enlaceCategoria.getAttribute("href").match(/^\/c\/([a-z]+)\/$/)?.[1];
    if (slugEnlace && CATEGORIAS[slugEnlace]) {
        e.preventDefault();
        cerrarSugerencias();
        location.hash = `#/c/${slugEnlace}`;
        return;
    }

    const pildora = e.target.closest(".btn-pildora, .btn-suministro");
    if (pildora && PILDORAS[pildora.id]) {
        const [cat, sub] = PILDORAS[pildora.id];
        location.hash = sub === "todo" ? `#/c/${cat}` : `#/c/${cat}/${encodeURIComponent(sub)}`;
        return;
    }

    // "Saltar al contenido": el hash #contenido no es una ruta del router,
    // así que se enfoca el <main> sin tocar la URL.
    if (e.target.closest("[data-saltar]")) {
        e.preventDefault();
        const destino = document.querySelector(".seccion-activa :is(h1, h2)") ? document.querySelector(".seccion-activa") : document.getElementById("contenido");
        destino.setAttribute("tabindex", "-1");
        destino.focus();
        return;
    }

    // Botones que llevan a una sección del inicio sin cambiar la ruta
    const irSeccion = e.target.closest("[data-ir-seccion]");
    if (irSeccion) {
        const destino = document.getElementById(irSeccion.dataset.irSeccion);
        if (destino) {
            const suave = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            prepararSalto();
            destino.scrollIntoView({ behavior: suave ? "smooth" : "auto", block: "start" });
            destino.focus({ preventScroll: true });
        }
        return;
    }

    if (e.target.closest("[data-enfocar-busqueda]")) {
        window.scrollTo({ top: 0, behavior: "smooth" });
        inputBuscar.focus({ preventScroll: true });
        return;
    }

    if (e.target.closest("[data-ir-categorias]")) {
        window.scrollTo({ top: 0, behavior: "smooth" });
        const menu = document.querySelector(".carrusel");
        menu.classList.remove("resaltar");
        void menu.offsetWidth;
        menu.classList.add("resaltar");
        return;
    }

    const inicio = e.target.closest('a[href="#/"]');
    if (inicio && leerRuta().tipo === "inicio") window.scrollTo({ top: 0, behavior: "smooth" });
});

document.addEventListener("change", (e) => {
    if (e.target.matches("[data-orden]")) {
        estado.orden = e.target.value;
        renderRuta();
    } else if (e.target.matches("[data-disponibles]")) {
        estado.soloDisponibles = e.target.checked;
        renderRuta();
    }
});

document.addEventListener("keydown", (e) => {
    const activo = document.activeElement;
    const escribiendo = activo && (/^(INPUT|TEXTAREA|SELECT)$/.test(activo.tagName) || activo.isContentEditable);
    if (e.key === "/" && !escribiendo && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        inputBuscar.focus();
    }
});

// Funciones globales para enlaces antiguos con onclick (el chat viejo usaba mostrarSeccion)
window.mostrarSeccion = (idSeccion) => {
    const slug = Object.keys(CATEGORIAS).find((k) => CATEGORIAS[k].seccion === idSeccion);
    location.hash = slug ? `#/c/${slug}` : "#/";
};
window.irAlInicio = () => {
    location.hash = "#/";
};
window.filtrarPorMarca = (marca) => {
    location.hash = `#/marca/${encodeURIComponent(marca)}`;
};

// Cambio de vista con View Transition: la cuadrícula se funde y el pad encendido del
// menú se desliza a la nueva categoría. Sin soporte o con movimiento reducido, cambia directo.
function conTransicion(cambio) {
    if (!document.startViewTransition || menosMovimiento.matches || document.hidden) return cambio();
    silenciarTransicion(document.startViewTransition(cambio));
}

// Cada enlace del menú lleva su pad como elemento real (no ::after) para poder
// darle nombre de transición al pad activo.
document.querySelectorAll(".carrusel .enlace").forEach((a) => {
    a.insertAdjacentHTML("beforeend", '<span class="enlace-pad" aria-hidden="true"></span>');
});

window.addEventListener("hashchange", () => conTransicion(renderRuta));

iniciarCarritoUI();
renderRuta();
cargarCatalogo();
