// Asistente de compras de la web, con la mascota de la tienda (fase 1: guiado, sin IA).
// Lo descarga JS/asistente-lanzador.js la primera vez que el cliente lo abre.
//
// Solo usa los textos aprobados de Preguntas frecuentes (JS/paginas.js) y el catálogo publicado.
// No da costos ni tiempos de envío, recargos por pagar con tarjeta, garantía, devoluciones ni factura:
// en esos casos pasa la conversación a un asesor por WhatsApp. Cuando la página de garantía está
// publicada, además la enlaza (JS/paginas.js).

import { TIENDA, NOMBRES_CATEGORIA, NOMBRE_OFERTAS, PAGINA_GARANTIA, escapeHtml, formatoPrecio, normalizar, paginaPublicada, urlWhatsApp } from "./config.js";
import { cargarProductos } from "./datos.js";
import { normalizarProducto, estadoStock, avisarCuandoLlegue, urlProducto, productosEnOferta } from "./tarjeta.js";
import { agregar, cantidadTotal, abrir as abrirCarrito } from "./carrito.js";
import { evento } from "./analitica.js";
import { PAGINAS } from "./paginas.js";
import { prepararParaBuscar, interpretarConsulta, buscarProductos, terminosConocidos, textoDeConsulta } from "./busqueda.js";

// Nombre de la mascota: se cambia solo aquí.
const NOMBRE = "Litto";

// Poses en IMAGENES/mascota/. Mientras falte una, se usa la del saludo.
// Poses de la mascota (IMAGENES/mascota/). Para agregar una: subir el .webp y sumarla aquí.
const POSES = {
    saludo: "saludo.webp",
    feliz: "feliz.webp",
    buscando: "buscando.webp",
    apenado: "apenado.webp",
    tecnico: "tecnico.webp",
    asesor: "asesor.webp",
    cerrado: "cerrado.webp",
};
const urlPose = (pose) => new URL(`../IMAGENES/mascota/${POSES[pose] || POSES.saludo}`, import.meta.url).href;

const MENOS_MOVIMIENTO = matchMedia("(prefers-reduced-motion: reduce)");
const ESCRITORIO = matchMedia("(min-width: 769px)");
const MAX_TARJETAS = 4;
const SALUDO_WA = "Hola, vengo del asistente de la web.";
const MAPA = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${TIENDA.nombre}, ${TIENDA.direccion}`)}`;

const ICONO_WA = `<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.521a6.573 6.573 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.557 6.557 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592zm3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.729.729 0 0 0-.529.247c-.182.198-.691.677-.691 1.654 0 .977.71 1.916.81 2.049.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232z"/></svg>`;
const ICONO_CERRAR = `<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
const ICONO_ENVIAR = `<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11 4.5 16.5 10 11 15.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// ---------- Textos aprobados (Preguntas frecuentes) ----------

const FAQ = new Map(PAGINAS["preguntas-frecuentes"].grupos.flatMap((g) => g.preguntas.map((x) => [x.p, x.r])));
const faq = (pregunta) => FAQ.get(pregunta) || "Un asesor le responde por WhatsApp.";
const sinSi = (texto) => texto.replace(/^Sí\.\s*/, "");
const ENVIOS = "¿Hacen envíos fuera de Cuenca?";
const PAGOS = "¿Cómo puedo pagar?";
const IVA = "¿Los precios incluyen IVA?";
const RETIRO = "¿Puedo retirar en la tienda?";
const AGOTADO = 'Un producto dice "Agotado". ¿Qué puedo hacer?';
const BAJO_PEDIDO = '¿Qué significa "Bajo pedido"?';

// ---------- Horario (hora de Ecuador) ----------

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

function horaEcuador() {
    const partes = Object.fromEntries(
        new Intl.DateTimeFormat("en-US", { timeZone: "America/Guayaquil", weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" })
            .formatToParts(new Date())
            .map((x) => [x.type, x.value])
    );
    return { dia: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(partes.weekday), hora: Number(partes.hour) + Number(partes.minute) / 60 };
}

function estadoTienda() {
    const { dia, hora } = horaEcuador();
    const hoy = TIENDA.horarioSemanal[dia];
    if (hoy && hora >= hoy[0] && hora < hoy[1]) return { abierto: true, texto: `Abierto hasta las ${hoy[1]}:00` };
    for (let i = 0; i < 8; i++) {
        const d = (dia + i) % 7;
        const h = TIENDA.horarioSemanal[d];
        if (!h || (i === 0 && hora >= h[0])) continue;
        const cuando = `${i === 0 ? "hoy" : i === 1 ? "mañana" : `el ${DIAS[d]}`} a las ${h[0]}:00`;
        return { abierto: false, texto: `Cerrado. Abrimos ${cuando}`, cuando };
    }
    return { abierto: false, texto: "Cerrado", cuando: "pronto" };
}

// ---------- Catálogo ----------

let catalogo = null;
let ofertas = []; // ofertas vigentes del catálogo cargado (para el botón "Ver ofertas" del menú)
function productos() {
    catalogo ??= cargarProductos()
        .then((lista) => {
            const listos = lista
                .map((e) => prepararParaBuscar(normalizarProducto(e.docId, e.data)))
                .filter((p) => NOMBRES_CATEGORIA[p.categoria] && p.categoria !== "servicios");
            ofertas = productosEnOferta(listos);
            return listos;
        })
        .catch(() => {
            catalogo = null;
            return [];
        });
    return catalogo;
}

const porPrecio = (a, b) => (a.precio || Infinity) - (b.precio || Infinity);

// Disponibles primero, después bajo pedido; los agotados solo si no hay nada más
function elegir(lista, orden = porPrecio) {
    const ordenada = [...lista].sort(orden);
    const listos = [...ordenada.filter((p) => !p.agotado && !p.bajoPedido), ...ordenada.filter((p) => p.bajoPedido)];
    return listos.length ? { lista: listos.slice(0, MAX_TARJETAS), disponibles: true } : { lista: ordenada.slice(0, 3), disponibles: false };
}

// ---------- Página donde está el cliente ----------

function leerContexto() {
    const html = document.documentElement;
    if (document.body.classList.contains("pagina-producto")) {
        return { tipo: "producto", id: html.dataset.producto || new URLSearchParams(location.search).get("id") };
    }
    const ruta = location.hash.match(/^#\/c\/([^/]+)/);
    const categoria = (ruta && decodeURIComponent(ruta[1])) || html.dataset.categoria;
    if (categoria && NOMBRES_CATEGORIA[categoria]) return { tipo: "categoria", categoria };
    return { tipo: "general" };
}

async function productoDeLaPagina(id) {
    const nodo = document.getElementById("datos-producto");
    if (nodo) {
        try {
            const { docId, data } = JSON.parse(nodo.textContent);
            return prepararParaBuscar(normalizarProducto(docId, data));
        } catch {
            /* sigue con el catálogo */
        }
    }
    if (!id) return null;
    return (await productos()).find((p) => p.id === id || p.docId === id) || null;
}

// ---------- Panel ----------

let panel = null;
let log = null;
let entrada = null;
let cola = Promise.resolve();
let grupos = 0;
const accionesDe = new Map();
let esperandoTexto = null; // recibe el próximo texto escrito (detalle de un servicio)
let tecladoEnOpciones = false;
let saludado = false;
const enChat = new Map();

const lanzador = () => document.querySelector(".asis-boton");
const pausa = (ms) => new Promise((listo) => setTimeout(listo, ms));
const parrafo = (texto) => `<p>${escapeHtml(texto)}</p>`;
// Términos para Analytics sin datos personales (teléfonos, correos)
const limpiar = (texto) => texto.replace(/\S+@\S+/g, "[correo]").replace(/\+?\d[\d\s-]{6,}\d/g, "[número]").slice(0, 60);

function crearPanel() {
    panel = document.createElement("section");
    panel.id = "asistente";
    panel.className = "asis";
    panel.hidden = true;
    panel.tabIndex = -1;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "false");
    panel.setAttribute("aria-labelledby", "asis-nombre");
    panel.innerHTML = `
        <header class="asis-cabecera">
            <img class="asis-mascota" src="${urlPose("saludo")}" alt="" width="118" height="132">
            <div class="asis-identidad">
                <h2 class="asis-nombre" id="asis-nombre">${NOMBRE}</h2>
                <p class="asis-estado"><span class="asis-led" aria-hidden="true"></span><span class="asis-estado-texto"></span></p>
            </div>
            <a class="asis-wa" href="${escapeHtml(urlWhatsApp(`${SALUDO_WA} Tengo una consulta.`))}" target="_blank" rel="noopener" data-asis-lead="asesor">${ICONO_WA}<span>WhatsApp</span></a>
            <button type="button" class="asis-cerrar" aria-label="Cerrar el asistente">${ICONO_CERRAR}</button>
        </header>
        <div class="asis-mensajes" role="log" aria-live="polite" aria-label="Conversación con ${NOMBRE}"></div>
        <form class="asis-form" autocomplete="off">
            <label class="sr-only" for="asis-texto">Escriba qué busca o su pregunta</label>
            <input class="asis-texto" id="asis-texto" type="text" maxlength="120" enterkeyhint="send" placeholder="Escriba qué busca o su pregunta">
            <button type="submit" class="asis-enviar" aria-label="Enviar">${ICONO_ENVIAR}</button>
        </form>
        <p class="asis-nota">Respuestas automáticas. Para comprar, le atiende un asesor por WhatsApp.</p>`;
    document.body.append(panel);
    log = panel.querySelector(".asis-mensajes");
    entrada = panel.querySelector(".asis-texto");

    panel.querySelector(".asis-form").addEventListener("submit", (e) => {
        e.preventDefault();
        enviarTexto();
    });
    panel.querySelector(".asis-cerrar").addEventListener("click", () => cerrar());
    // Escape cierra si el foco está en el asistente o en ningún lado (no mientras se usa el carrito o la página)
    document.addEventListener("keydown", (e) => {
        if (e.key !== "Escape" || panel.hidden || document.querySelector(".carrito-panel.abierto")) return;
        const foco = document.activeElement;
        if (foco && foco !== document.body && !panel.contains(foco)) return;
        cerrar();
    });
    panel.addEventListener("click", alHacerClic);
    lanzador()?.setAttribute("aria-controls", "asistente");
}

function mostrar() {
    panel.hidden = false;
    document.documentElement.classList.add("asis-abierto");
    lanzador()?.setAttribute("aria-expanded", "true");
    actualizarEstado();
    ajustarAlto();
    window.visualViewport?.addEventListener("resize", ajustarAlto);
    window.visualViewport?.addEventListener("scroll", ajustarAlto);
    requestAnimationFrame(() => panel.classList.add("asis-visible"));
    // En el celular no se abre el teclado solo: taparía las opciones
    (ESCRITORIO.matches ? entrada : panel).focus({ preventScroll: true });
}

export function cerrar({ foco = true } = {}) {
    if (!panel || panel.hidden) return;
    panel.classList.remove("asis-visible");
    panel.hidden = true;
    document.documentElement.classList.remove("asis-abierto");
    window.visualViewport?.removeEventListener("resize", ajustarAlto);
    window.visualViewport?.removeEventListener("scroll", ajustarAlto);
    lanzador()?.setAttribute("aria-expanded", "false");
    if (foco) lanzador()?.focus({ preventScroll: true });
}

export function abrir({ origen = "boton", servicio = null } = {}) {
    if (!panel) crearPanel();
    if (panel.hidden) {
        mostrar();
        precargarPoses();
        evento("chat_abierto", { origen, pagina: leerContexto().tipo });
    }
    if (servicio) {
        saludado = true;
        reiniciarEspera();
        return servicio === "empresas" ? flujoEmpresa() : flujoServicio(servicio);
    }
    if (!saludado) {
        saludado = true;
        saludar();
    }
}

// Pantalla del celular con el teclado abierto: el panel ocupa solo lo que se ve
function ajustarAlto() {
    const vv = window.visualViewport;
    if (!vv || ESCRITORIO.matches) {
        panel.style.removeProperty("--asis-alto");
        panel.style.removeProperty("--asis-arriba");
        return;
    }
    panel.style.setProperty("--asis-alto", `${Math.round(vv.height)}px`);
    panel.style.setProperty("--asis-arriba", `${Math.round(vv.offsetTop)}px`);
}

function actualizarEstado() {
    const estado = estadoTienda();
    panel.querySelector(".asis-estado-texto").textContent = estado.texto;
    panel.querySelector(".asis-estado").classList.toggle("asis-cerrada", !estado.abierto);
}

// Descarga las demás poses la primera vez que se abre el panel, para que el cambio sea instantáneo
let posesPrecargadas = false;
function precargarPoses() {
    if (posesPrecargadas) return;
    posesPrecargadas = true;
    const cargar = () => Object.keys(POSES).forEach((p) => (new Image().src = urlPose(p)));
    "requestIdleCallback" in window ? requestIdleCallback(cargar) : setTimeout(cargar, 1500);
}

function pose(nombre) {
    const img = panel?.querySelector(".asis-mascota");
    const src = urlPose(nombre);
    if (img && img.src !== src) img.src = src;
}

// ---------- Mensajes ----------

function burbuja(clase, html) {
    const div = document.createElement("div");
    div.className = `asis-msj ${clase}`;
    div.innerHTML = html;
    log.append(div);
    return div;
}

// Muestra el comienzo del mensaje nuevo; si todo cabe, baja hasta el final
function bajar(el) {
    const fondo = log.scrollHeight - log.clientHeight;
    log.scrollTo({ top: Math.max(0, Math.min(el.offsetTop - 12, fondo)), behavior: MENOS_MOVIMIENTO.matches ? "auto" : "smooth" });
}

function mensajeCliente(texto) {
    bajar(burbuja("asis-cliente", escapeHtml(texto)));
}

// El asistente "escribe" un momento y responde. Las respuestas salen en orden.
function decir(html, { productos: lista = null, verTodos = null, opciones = null } = {}) {
    cola = cola
        .then(async () => {
            const escribiendo = burbuja("asis-bot asis-escribiendo", '<span class="asis-pensando"><i></i><i></i><i></i></span>');
            escribiendo.setAttribute("aria-hidden", "true");
            bajar(escribiendo);
            await pausa(MENOS_MOVIMIENTO.matches ? 150 : 450);
            escribiendo.remove();
            const msj = burbuja("asis-bot", html);
            if (lista?.length) log.append(bloqueProductos(lista, verTodos));
            if (opciones) mostrarOpciones(opciones);
            bajar(msj);
        })
        .catch(() => {});
    return cola;
}

function preguntar(html, textos) {
    return new Promise((elegido) => decir(escapeHtml(html), { opciones: textos.map((texto, i) => ({ texto, accion: () => elegido(i) })) }));
}

function pedirTexto(html) {
    return new Promise((listo) => {
        esperandoTexto = listo;
        decir(escapeHtml(html), { opciones: [{ texto: "Enviar sin detalle", accion: () => listo("") }] }).then(() => {
            if (ESCRITORIO.matches) entrada.focus({ preventScroll: true });
        });
    });
}

function mostrarOpciones(opciones) {
    quitarOpciones();
    const id = String(++grupos);
    accionesDe.set(id, opciones);
    const div = document.createElement("div");
    div.className = "asis-opciones";
    div.dataset.grupo = id;
    div.setAttribute("role", "group");
    div.setAttribute("aria-label", "Respuestas sugeridas");
    div.innerHTML = opciones
        .map((o, i) => {
            const clase = `asis-opcion${o.principal ? " asis-opcion-principal" : ""}${o.wa ? " asis-opcion-wa" : ""}`;
            if (!o.url) return `<button type="button" class="${clase}" data-asis-opcion="${i}">${escapeHtml(o.texto)}</button>`;
            const lead = o.lead ? ` data-asis-lead="${escapeHtml(o.lead)}"` : "";
            return `<a class="${clase}" href="${escapeHtml(o.url)}" target="_blank" rel="noopener"${lead}>${o.wa ? ICONO_WA : ""}${escapeHtml(o.texto)}</a>`;
        })
        .join("");
    log.append(div);
    if (tecladoEnOpciones) {
        tecladoEnOpciones = false;
        div.querySelector(".asis-opcion")?.focus({ preventScroll: true });
    }
}

function quitarOpciones() {
    log.querySelectorAll(".asis-opciones").forEach((el) => el.remove());
    accionesDe.clear();
}

// Un texto escrito o un servicio nuevo cancelan la pregunta que estaba esperando
function reiniciarEspera() {
    esperandoTexto = null;
    if (log) quitarOpciones();
}

function bloqueProductos(lista, verTodos) {
    for (const p of lista) enChat.set(p.id, p);
    const div = document.createElement("div");
    div.className = "asis-bloque";
    div.innerHTML = `<ul class="asis-productos">${lista.map(htmlProducto).join("")}</ul>${
        verTodos ? `<a class="asis-ver-todos" href="${escapeHtml(verTodos.url)}">${escapeHtml(verTodos.texto)}</a>` : ""
    }`;
    return div;
}

function htmlProducto(p) {
    const estado = estadoStock(p);
    const url = escapeHtml(urlProducto(p));
    const foto = p.miniatura || p.imagen;
    const id = escapeHtml(p.id);
    return `<li class="asis-prod">
        <a class="asis-prod-foto" href="${url}" tabindex="-1" aria-hidden="true">${foto ? `<img src="${escapeHtml(foto)}" alt="" width="64" height="64" loading="lazy" decoding="async">` : ""}</a>
        <div class="asis-prod-info">
            <a class="asis-prod-titulo" href="${url}">${escapeHtml(p.titulo)}</a>
            <p class="asis-prod-linea">${p.oferta ? `<s class="asis-prod-antes"><span class="sr-only">Precio anterior: </span>${escapeHtml(formatoPrecio(p.oferta.anterior))}</s>` : ""}<span class="asis-prod-precio">${escapeHtml(formatoPrecio(p.precio))}</span><span class="${estado.clase}">${escapeHtml(estado.texto)}</span></p>
            <div class="asis-prod-acciones">
                ${
                    p.agotado
                        ? `<button type="button" class="asis-accion" data-asis-avisame="${id}">Avíseme</button>`
                        : `<button type="button" class="asis-accion asis-accion-principal" data-asis-agregar="${id}">Agregar</button>`
                }
                <a class="asis-accion" href="${escapeHtml(urlWhatsApp(mensajeProducto(p)))}" target="_blank" rel="noopener" data-asis-lead="producto">Preguntar</a>
            </div>
        </div>
    </li>`;
}

function mensajeProducto(p, pregunta = "Quiero consultar por este producto:") {
    return `${SALUDO_WA} ${pregunta}\n\n*${p.titulo}*\nCódigo: ${p.id}\n${p.oferta ? `Precio de oferta: ${formatoPrecio(p.precio)} (antes ${formatoPrecio(p.oferta.anterior)})` : `Precio: ${formatoPrecio(p.precio)}`}\n${new URL(urlProducto(p), TIENDA.url).href}`;
}

function alHacerClic(e) {
    const opcion = e.target.closest("[data-asis-opcion]");
    if (opcion) return elegirOpcion(opcion, e);

    const btnAgregar = e.target.closest("[data-asis-agregar]");
    if (btnAgregar) return agregarDesdeChat(btnAgregar);

    const btnAvisame = e.target.closest("[data-asis-avisame]");
    if (btnAvisame) {
        const p = enChat.get(btnAvisame.dataset.asisAvisame);
        if (p) avisarCuandoLlegue(p);
        return;
    }

    if (e.target.closest("[data-asis-carrito]")) return verCarrito();

    const enlace = e.target.closest("a[href]");
    if (!enlace) return;
    if (enlace.dataset.asisLead) evento("generate_lead", { lead_source: "chatbot", motivo: enlace.dataset.asisLead });
    else if (!enlace.target) cerrar({ foco: false }); // va a otra página o a otra vista de la tienda
}

function elegirOpcion(boton, e) {
    const grupo = boton.closest(".asis-opciones");
    const opcion = accionesDe.get(grupo?.dataset.grupo)?.[Number(boton.dataset.asisOpcion)];
    if (!opcion) return;
    tecladoEnOpciones = e.detail === 0; // con Enter o espacio, el foco pasa a las opciones nuevas
    esperandoTexto = null;
    quitarOpciones();
    // El botón elegido desaparece: el foco queda en el panel (Escape y Tab siguen funcionando)
    if (!panel.contains(document.activeElement)) panel.focus({ preventScroll: true });
    mensajeCliente(opcion.texto);
    evento("chat_opcion", { opcion: opcion.texto });
    opcion.accion();
}

function agregarDesdeChat(boton) {
    const p = enChat.get(boton.dataset.asisAgregar);
    if (!p) return;
    agregar(p, 1, boton);
    const ver = document.createElement("button");
    ver.type = "button";
    ver.className = "asis-accion asis-accion-hecha";
    ver.dataset.asisCarrito = "";
    ver.textContent = "Ver carrito";
    const tenia = document.activeElement === boton;
    boton.replaceWith(ver);
    if (tenia) ver.focus({ preventScroll: true });
}

function verCarrito() {
    cerrar({ foco: false });
    abrirCarrito();
}

function enviarTexto() {
    const texto = entrada.value.trim().slice(0, 120);
    if (!texto) return;
    entrada.value = "";
    const esperando = esperandoTexto;
    reiniciarEspera();
    mensajeCliente(texto);
    if (esperando) return esperando(texto);
    responderTexto(texto);
}

// ---------- Opciones de siempre ----------

const opMenu = () => ({ texto: "Volver al menú", accion: () => menu() });
const opBuscar = () => ({ texto: "Buscar otra cosa", accion: pedirBusqueda });
const opAsesor = (detalle = "Tengo una consulta.", texto = "Hablar con un asesor", lead = "asesor") => ({
    texto,
    url: urlWhatsApp(`${SALUDO_WA} ${detalle}`),
    lead,
    wa: true,
});

// ---------- Saludo según la página ----------

async function saludar() {
    const ctx = leerContexto();
    if (ctx.tipo === "producto") {
        const p = await productoDeLaPagina(ctx.id);
        if (p) return saludoProducto(p);
    }
    if (ctx.tipo === "categoria") return saludoCategoria(ctx.categoria);
    // Se espera el catálogo un momento para ofrecer las ofertas en el primer menú
    await Promise.race([productos(), new Promise((r) => setTimeout(r, 1500))]);
    menu(`¡A la orden! Soy ${NOMBRE}, el asistente de ${TIENDA.nombre}. ¿En qué le ayudo?`);
}

function menu(texto = "¿En qué más le ayudo?") {
    const opciones = [
        { texto: "Buscar un producto", accion: pedirBusqueda },
        { texto: "Ayúdeme a elegir", accion: menuRecomendar },
        { texto: "Servicio técnico", accion: () => flujoServicio() },
        { texto: "Cotización para empresa", accion: flujoEmpresa },
        { texto: "Envíos y pagos", accion: enviosYPagos },
        { texto: "Ubicación y horario", accion: ubicacion },
    ];
    if (ofertas.length) opciones.splice(1, 0, { texto: `Ver ofertas (${ofertas.length})`, accion: verOfertas });
    const enCarrito = cantidadTotal();
    if (enCarrito) opciones.unshift({ texto: `Ver mi carrito (${enCarrito})`, accion: verCarrito });
    opciones.push(opAsesor());
    pose("saludo");
    decir(escapeHtml(texto), { opciones });
}

async function verOfertas() {
    const lista = productosEnOferta(await productos());
    if (!lista.length) {
        pose("apenado");
        decir("Por ahora no hay ofertas vigentes.", { opciones: [opBuscar(), opMenu()] });
        return;
    }
    evento("chat_ofertas", { resultados: lista.length });
    pose("feliz");
    decir(escapeHtml(`${NOMBRE_OFERTAS}: ${lista.length === 1 ? "1 producto" : `${lista.length} productos`} con descuento, hasta agotar stock. Cada uno indica hasta qué día vale.`), {
        productos: lista.slice(0, MAX_TARJETAS),
        verTodos: lista.length > MAX_TARJETAS ? { texto: `Ver las ${lista.length} ofertas`, url: "/#/ofertas" } : null,
        opciones: [opBuscar(), opMenu()],
    });
}

function saludoProducto(p) {
    enChat.set(p.id, p);
    panel.querySelector(".asis-wa").href = urlWhatsApp(mensajeProducto(p));
    decir(`¡A la orden! ¿Tiene alguna duda sobre <strong>${escapeHtml(p.titulo)}</strong>?`, {
        opciones: [
            { texto: "¿Está disponible?", accion: () => disponibilidad(p) },
            { texto: "¿Envían a mi ciudad?", accion: () => envioDeProducto(p) },
            { texto: "Ver parecidos", accion: () => parecidos(p) },
            { texto: "Preguntar por WhatsApp", url: urlWhatsApp(mensajeProducto(p)), lead: "producto", wa: true },
            { texto: "Otra consulta", accion: () => menu() },
        ],
    });
}

const RECOMENDADORES = {
    computadoras: [["Ayúdeme a elegir una laptop", () => recomendarLaptop()]],
    impresoras: [["Ayúdeme a elegir una impresora", () => recomendarImpresora()]],
    redes: [
        ["Mejorar mi WiFi", () => recomendarWifi()],
        ["Elegir cámaras de seguridad", () => recomendarCamaras()],
    ],
    proteccion: [["Elegir un UPS", () => recomendarUps()]],
};

function saludoCategoria(categoria) {
    const propias = (RECOMENDADORES[categoria] || []).map(([texto, accion]) => ({ texto, accion }));
    decir(`¡A la orden! Soy ${NOMBRE}. ¿Le ayudo a encontrar algo en ${escapeHtml(NOMBRES_CATEGORIA[categoria])}?`, {
        opciones: [...propias, { texto: "Buscar un producto", accion: pedirBusqueda }, opAsesor(), { texto: "Ver más opciones", accion: () => menu() }],
    });
}

// ---------- Ficha de producto ----------

function disponibilidad(p) {
    const estado = (document.getElementById("prod-disponibilidad")?.textContent || estadoStock(p).texto).trim();
    const precio = (document.getElementById("prod-precio")?.textContent || formatoPrecio(p.precio)).trim();
    const n = normalizar(estado);
    const preguntarWA = { texto: "Preguntar por WhatsApp", url: urlWhatsApp(mensajeProducto(p)), lead: "producto", wa: true };
    if (n.includes("agotado")) {
        pose("apenado");
        return decir(escapeHtml(`Ahora está agotado. ${faq(AGOTADO)}`), {
            opciones: [{ texto: "Avíseme cuando llegue", accion: () => avisarCuandoLlegue(p) }, { texto: "Ver parecidos", accion: () => parecidos(p) }, opMenu()],
        });
    }
    if (n.includes("pedido")) {
        return decir(escapeHtml(`Es bajo pedido. ${faq(BAJO_PEDIDO).replace(/^Que no/, "No")}`), {
            opciones: [preguntarWA, { texto: "Ver parecidos", accion: () => parecidos(p) }, opMenu()],
        });
    }
    pose("feliz");
    const quedan = n.includes("ultima") ? ` (${estado.toLowerCase()})` : "";
    decir(escapeHtml(`Sí, está disponible${quedan}. Precio: ${precio}, con IVA incluido.`), {
        opciones: [{ texto: "Agregar al carrito", accion: () => agregarProductoDeLaPagina(p) }, preguntarWA, opMenu()],
    });
}

function agregarProductoDeLaPagina(p) {
    agregar(p, 1);
    decir("Listo, está en su carrito.", { opciones: [{ texto: "Ver mi carrito", accion: verCarrito }, opMenu()] });
}

function envioDeProducto(p) {
    decir(escapeHtml(faq(ENVIOS)), {
        opciones: [
            {
                texto: "Preguntar el envío a mi ciudad",
                url: urlWhatsApp(mensajeProducto(p, "Quiero saber el costo y el tiempo de envío de este producto a mi ciudad:")),
                lead: "envio",
                wa: true,
            },
            { texto: "Prefiero retirar en la tienda", accion: ubicacion },
            opMenu(),
        ],
    });
}

async function parecidos(p) {
    const lista = (await productos()).filter((x) => x.categoria === p.categoria && x.docId !== p.docId);
    const mismaSub = p.subcategoria && p.subcategoria !== "general" ? lista.filter((x) => x.subcategoria === p.subcategoria) : [];
    const base = mismaSub.length >= 2 ? mismaSub : lista;
    const cerca = p.precio > 0 ? base.filter((x) => x.precio >= p.precio * 0.7 && x.precio <= p.precio * 1.3) : [];
    const candidatos = cerca.length >= 2 ? cerca : base;
    const elegidos = elegir(candidatos, (a, b) => Math.abs(a.precio - p.precio) - Math.abs(b.precio - p.precio));
    const opciones = [opAsesor(`Busco algo parecido a: ${p.titulo}`, "Pedir una alternativa", "alternativa"), opMenu()];
    if (!elegidos.lista.length) return decir("No encontré productos parecidos en la web.", { opciones });
    pose(elegidos.disponibles ? "feliz" : "apenado");
    decir(escapeHtml(elegidos.disponibles ? "Estos son parecidos y están disponibles:" : "Estos son parecidos, pero ahora están agotados:"), {
        productos: elegidos.lista,
        verTodos: { texto: `Ver todo en ${NOMBRES_CATEGORIA[p.categoria]}`, url: `/c/${p.categoria}/` },
        opciones,
    });
}

// ---------- Búsqueda ----------

function pedirBusqueda() {
    pose("buscando");
    decir("¿Qué producto busca? Escriba el nombre, la marca o el modelo. Por ejemplo: <em>laptop i5</em>, <em>impresora de tinta</em> o <em>router</em>.").then(() =>
        entrada.focus({ preventScroll: true })
    );
}

async function buscarYMostrar(texto) {
    const consulta = interpretarConsulta(texto);
    if (!consulta.terminos.length) return false;
    const resultados = buscarProductos(await productos(), consulta);
    if (!resultados.length) return false;
    mostrarResultados(resultados, consulta, texto);
    return true;
}

// Sin resultados con todas las palabras: sin las que no están en ningún producto, o solo con la primera
async function buscarFlexible(texto) {
    const consulta = interpretarConsulta(texto);
    if (consulta.terminos.length < 2) return false;
    const lista = await productos();
    const conocidos = terminosConocidos(lista, consulta);
    const enumerar = (terminos) => {
        const partes = terminos.map((t) => `«${t.palabra}»`);
        return partes.length > 1 ? `${partes.slice(0, -1).join(", ")} y ${partes.at(-1)}` : partes[0];
    };
    // Palabras que no están en ningún producto: se busca sin ellas
    if (conocidos.length && conocidos.length < consulta.terminos.length) {
        const reducida = { ...consulta, terminos: conocidos };
        const resultados = buscarProductos(lista, reducida);
        if (resultados.length) {
            const faltan = consulta.terminos.filter((t) => !conocidos.includes(t));
            mostrarResultados(resultados, reducida, texto, `No encontré ${enumerar(faltan)} en la web. Esto es lo más parecido:`);
            return true;
        }
    }
    // Todas existen, pero no juntas: se muestra lo de la primera palabra
    const reducida = { ...consulta, terminos: consulta.terminos.slice(0, 1) };
    const resultados = buscarProductos(lista, reducida);
    if (!resultados.length) return false;
    mostrarResultados(resultados, reducida, texto, `No encontré productos con ${enumerar(consulta.terminos)} a la vez. Estos son los de ${enumerar(reducida.terminos)}:`);
    return true;
}

function mostrarResultados(resultados, consulta, texto, intro = "") {
    const n = resultados.length;
    // Lo más parecido primero; entre iguales, lo disponible (y lo más barato si lo pidió)
    const orden = [...resultados].sort((a, b) => b._puntaje - a._puntaje || a.agotado - b.agotado || (consulta.barato ? porPrecio(a, b) : 0));
    evento("chat_busqueda", { search_term: limpiar(texto), resultados: n });
    pose("feliz");
    const mensaje = intro || (n === 1 ? "Encontré este producto:" : n <= MAX_TARJETAS ? `Encontré ${n} productos:` : `Encontré ${n} productos. Estos son los primeros:`);
    decir(escapeHtml(mensaje), {
        productos: orden.slice(0, MAX_TARJETAS),
        verTodos: n > MAX_TARJETAS ? { texto: `Ver los ${n} en la tienda`, url: `/#/buscar/${encodeURIComponent(textoDeConsulta(consulta))}` } : null,
        opciones: [opBuscar(), opAsesor(`Busco: ${texto}`), opMenu()],
    });
}

function sinResultados(texto) {
    evento("chat_sin_resultado", { search_term: limpiar(texto) });
    pose("apenado");
    decir(
        `No encontré «${escapeHtml(texto)}» en la web, pero muchas veces lo conseguimos bajo pedido. Escríbanos la marca y el modelo, y le confirmamos.`,
        {
            opciones: [
                opAsesor(`Busco este producto y no lo encontré en la web: ${texto}`, "Preguntar si lo consiguen", "bajo_pedido"),
                opBuscar(),
                opMenu(),
            ],
        }
    );
}

// ---------- Texto libre ----------

async function responderTexto(texto) {
    const n = normalizar(texto);
    // Temas que atiende siempre un asesor o que tienen su propio camino
    if (/garantia|devoluc|devolver|reembols|factura/.test(n)) return garantia(texto);
    if (/\b(asesor|humano|vendedor|una persona|hablar con)\b/.test(n)) return asesor();
    if (/reparar|reparacion|arregl|mantenimiento|formate|no prende|no enciende|no carga|se apaga|\bservicio\b|tecnico|repotenci/.test(n)) {
        return flujoServicio(null, texto);
    }
    if (/empresa|corporativ|institucion|mayorista|por mayor/.test(n)) return flujoEmpresa();
    if (/recomiend|me conviene|ayud\w* a elegir|no se cual|cual compro|cual es mejor/.test(n)) return recomendarPorTexto(n);

    pose("buscando");
    if (await buscarYMostrar(texto)) return;

    // Preguntas de la tienda (después de buscar: "tarjeta de video" es un producto)
    if (/\b(horario|hora|abren|abierto|cierran|atienden)\b/.test(n)) return ubicacion();
    if (/\b(donde|ubicacion|ubicados|direccion|local|como llego|mapa|queda)\b/.test(n)) return ubicacion();
    if (/envio|envian|enviar|despacho|servientrega|delivery|provincia|domicilio/.test(n)) return envios();
    if (/\bpagos?\b|pagar|transferencia|efectivo|credito|debito|cuotas|diferido|con tarjeta|aceptan tarjeta/.test(n)) return pagos();
    if (/\biva\b|impuesto/.test(n)) return decir(escapeHtml(faq(IVA)), { opciones: [opMenu()] });
    if (/^(hola|buenas|buenos|saludos|hey|que tal)\b/.test(n)) return menu("¡Hola! ¿En qué le ayudo?");
    if (/gracias|muy amable/.test(n)) return decir("¡Con gusto! Si necesita algo más, aquí estoy.", { opciones: [opMenu()] });

    if (await buscarFlexible(texto)) return;
    sinResultados(texto);
}

function recomendarPorTexto(n) {
    if (/laptop|portatil|compu|computador|\bpc\b/.test(n)) return recomendarLaptop();
    if (/impresora/.test(n)) return recomendarImpresora();
    if (/wifi|router|internet|senal/.test(n)) return recomendarWifi();
    if (/camara/.test(n)) return recomendarCamaras();
    if (/\bups\b|regulador|apagon|cortes? de luz/.test(n)) return recomendarUps();
    menuRecomendar();
}

// ---------- Información de la tienda ----------

function enviosYPagos() {
    decir(`${parrafo(faq(ENVIOS))}${parrafo(faq(PAGOS))}${parrafo(sinSi(faq(IVA)))}`, {
        opciones: [opAsesor("Quiero saber el costo y el tiempo de envío a mi ciudad:", "Preguntar el envío a mi ciudad", "envio"), opMenu()],
    });
}

function envios() {
    decir(escapeHtml(faq(ENVIOS)), {
        opciones: [opAsesor("Quiero saber el costo y el tiempo de envío a mi ciudad:", "Preguntar el envío a mi ciudad", "envio"), opMenu()],
    });
}

function pagos() {
    decir(`${parrafo(faq(PAGOS))}${parrafo(sinSi(faq(IVA)))}`, { opciones: [opAsesor(), opMenu()] });
}

function ubicacion() {
    const estado = estadoTienda();
    pose(estado.abierto ? "saludo" : "cerrado");
    decir(`${parrafo(sinSi(faq(RETIRO)))}${parrafo(`Ahora: ${estado.texto}.`)}${parrafo(`Teléfonos: ${TIENDA.telefonos}.`)}`, {
        opciones: [{ texto: "Ver en el mapa", url: MAPA }, opAsesor(), opMenu()],
    });
}

function garantia(texto) {
    pose("asesor");
    const publicada = paginaPublicada(PAGINA_GARANTIA);
    const opciones = [opAsesor(`Tengo una consulta: ${texto}`, "Preguntar a un asesor", "garantia"), opMenu()];
    if (publicada) opciones.unshift({ texto: "Ver garantía y devoluciones", url: `/${PAGINA_GARANTIA}/` });
    decir(
        publicada
            ? "Los plazos de garantía, cómo es el proceso y nuestra política de devoluciones están en la página de garantía. Para su caso en particular o para su factura, le responde un asesor."
            : "Sobre garantía, devoluciones o factura le responde un asesor, para darle la información exacta de su caso.",
        { opciones }
    );
}

function asesor() {
    const estado = estadoTienda();
    pose(estado.abierto ? "asesor" : "cerrado");
    const texto = estado.abierto
        ? "Claro. Un asesor le atiende por WhatsApp."
        : `Claro. Un asesor le atiende por WhatsApp. Ahora la tienda está cerrada: abrimos ${estado.cuando}.`;
    decir(escapeHtml(texto), { opciones: [opAsesor(), opMenu()] });
}

// ---------- Servicio técnico y empresas ----------

const SERVICIOS = {
    mantenimiento: { texto: "Mantenimiento o reparación", faq: "¿Hacen mantenimiento y reparación de equipos?" },
    upgrades: { texto: "Mejorar mi equipo (RAM o SSD)", faq: "¿Pueden mejorar mi laptop en vez de comprar una nueva?" },
    redes: { texto: "Instalar cámaras o redes", intro: "Instalamos cámaras, redes WiFi y cableado." },
    otro: { texto: "Otro servicio" },
};
const quitarEscribanos = (texto) => texto.replace(/\s*(Escríbanos|Pídanos)[^.]*\.\s*$/, "");

async function flujoServicio(tipo = null, textoInicial = "") {
    pose("tecnico");
    if (!SERVICIOS[tipo]) {
        const claves = Object.keys(SERVICIOS);
        tipo = claves[await preguntar("¿Qué servicio necesita?", claves.map((k) => SERVICIOS[k].texto))];
    }
    const servicio = SERVICIOS[tipo];
    const intro = servicio.faq ? sinSi(quitarEscribanos(faq(servicio.faq))) : servicio.intro;
    if (intro) decir(escapeHtml(intro));
    const datos = [["Servicio", servicio.texto]];
    if (tipo === "redes") {
        const lugares = ["Casa", "Negocio u oficina"];
        datos.push(["Lugar", lugares[await preguntar("¿Es para su casa o para un negocio?", lugares)]]);
    } else if (tipo !== "otro") {
        const equipos = ["Laptop", "Computadora de escritorio", "Impresora", "Otro equipo"];
        datos.push(["Equipo", equipos[await preguntar("¿Qué equipo es?", equipos)]]);
    }
    const detalle = textoInicial || (await pedirTexto("Si quiere, escriba la marca, el modelo o qué le pasa al equipo. Si no, envíe así."));
    if (detalle) datos.push(["Detalle", detalle]);
    resumenParaWhatsApp("servicio", "Necesito servicio técnico:", datos);
}

async function flujoEmpresa() {
    pose("saludo");
    decir(escapeHtml(sinSi(quitarEscribanos(faq("¿Atienden a empresas?")))));
    const necesidades = ["Equipos (computadoras, impresoras)", "Cámaras, redes o cableado", "Mantenimiento de equipos", "Otro"];
    const datos = [["Necesidad", necesidades[await preguntar("¿Qué necesita su empresa?", necesidades)]]];
    const cantidades = ["1 a 5", "6 a 20", "Más de 20"];
    datos.push(["Equipos o personas", cantidades[await preguntar("¿Para cuántos equipos o personas?", cantidades)]]);
    const detalle = await pedirTexto("Si quiere, escriba el nombre de la empresa o más detalles. Si no, envíe así.");
    if (detalle) datos.push(["Detalle", detalle]);
    resumenParaWhatsApp("empresa", "Quiero una cotización para mi empresa:", datos);
}

function resumenParaWhatsApp(lead, titulo, datos) {
    const lineas = datos.map(([clave, valor]) => `- ${clave}: ${valor}`).join("\n");
    const estado = estadoTienda();
    const cerrado = estado.abierto ? "" : parrafo(`La tienda está cerrada ahora. Abrimos ${estado.cuando}. Puede enviar el mensaje igual.`);
    pose(estado.abierto ? "asesor" : "cerrado");
    decir(
        `${parrafo("Listo. Envíe este mensaje por WhatsApp y un asesor le atiende:")}<ul class="asis-resumen">${datos
            .map(([clave, valor]) => `<li><span>${escapeHtml(clave)}:</span> ${escapeHtml(valor)}</li>`)
            .join("")}</ul>${cerrado}`,
        { opciones: [{ texto: "Enviar por WhatsApp", url: urlWhatsApp(`${SALUDO_WA} ${titulo}\n${lineas}`), lead, wa: true, principal: true }, opMenu()] }
    );
}

// ---------- Ayúdeme a elegir ----------

function menuRecomendar() {
    decir("¿Qué quiere elegir?", {
        opciones: [
            { texto: "Laptop o computadora", accion: () => recomendarLaptop() },
            { texto: "Impresora", accion: () => recomendarImpresora() },
            { texto: "WiFi para casa u oficina", accion: () => recomendarWifi() },
            { texto: "Cámaras de seguridad", accion: () => recomendarCamaras() },
            { texto: "UPS para cortes de luz", accion: () => recomendarUps() },
            opMenu(),
        ],
    });
}

// Cierra un recomendador: productos elegidos, o qué hacer si no hay ninguno disponible
function recomendar({ tipo, candidatos, orden = porPrecio, intro, nota = "", pedido, categoria }) {
    evento("chat_recomendador", { tipo });
    const elegidos = elegir(candidatos, orden);
    const opciones = [
        opAsesor(pedido, "Pedir recomendación a un asesor", "recomendador"),
        { texto: "Elegir otra cosa", accion: menuRecomendar },
        opMenu(),
    ];
    const verTodos = categoria ? { texto: `Ver todo en ${NOMBRES_CATEGORIA[categoria]}`, url: `/c/${categoria}/` } : null;
    const extra = nota ? parrafo(nota) : "";
    if (elegidos.disponibles) {
        pose("feliz");
        return decir(extra + parrafo(intro), { productos: elegidos.lista, verTodos, opciones });
    }
    pose("apenado");
    if (elegidos.lista.length) {
        return decir(extra + parrafo("Ahora no tenemos opciones disponibles para eso. Estas están agotadas: pulse «Avíseme» y le escribimos cuando lleguen, o pida a un asesor una opción bajo pedido."), {
            productos: elegidos.lista,
            verTodos,
            opciones,
        });
    }
    decir(extra + parrafo("Ahora no tenemos opciones para eso en la web. Un asesor le puede conseguir una bajo pedido."), { opciones });
}

async function recomendarLaptop() {
    const usos = ["Estudio u oficina", "Diseño, video o programación", "No estoy seguro"];
    const uso = await preguntar("¿Para qué la va a usar?", usos);
    const presupuestos = [
        ["Hasta $600", 0, 600, "de hasta $600"],
        ["$600 a $900", 600, 900, "de $600 a $900"],
        ["Más de $900", 900, Infinity, "de más de $900"],
        ["No sé todavía", 0, Infinity, "sin un presupuesto definido"],
    ];
    const [, min, max, textoPresupuesto] = presupuestos[await preguntar("¿Cuánto quiere invertir?", presupuestos.map((x) => x[0]))];
    const potencia = (p) =>
        (/\b(i7|i9|core 7|core 9|ryzen 7|ryzen 9|ultra)\b/.test(p._titulo) ? 2 : /\b(i5|core 5|ryzen 5)\b/.test(p._titulo) ? 1 : 0) +
        (/\b(16|32) ?gb\b/.test(p._titulo) ? 1 : 0);
    const computadoras = (await productos()).filter((p) => p.categoria === "computadoras");
    const exigente = uso === 1;
    const usoTexto = ["para estudio u oficina", "para diseño, video o programación", "para uso general"][uso];
    recomendar({
        tipo: "laptop",
        candidatos: computadoras.filter((p) => p.precio > min && p.precio <= max),
        orden: exigente ? (a, b) => potencia(b) - potencia(a) || porPrecio(a, b) : porPrecio,
        intro: `Para ${usoTexto.replace(/^para /, "")}, ${textoPresupuesto}, le recomiendo:`,
        nota: exigente ? "Para diseño o video conviene un procesador Core i7 o Ryzen 7 y 16 GB de RAM." : "",
        pedido: `Busco una laptop ${usoTexto}, ${textoPresupuesto}. ¿Qué me recomiendan?`,
        categoria: "computadoras",
    });
}

async function recomendarImpresora() {
    const usos = [
        ["Documentos o fotos en casa", /ecotank|multifuncion|\bl\d{4}\b|tinta|deskjet/, "una impresora para documentos o fotos en casa", "Para imprimir en casa, le recomiendo:"],
        ["Mucho volumen en oficina", /laser|workforce|pantum|\bm\d{4}\b|wf-/, "una impresora para mucho volumen en oficina", "Para mucho volumen, le recomiendo:"],
        ["Tickets o etiquetas para un negocio", /termica|ticket|recibo|label|etiqueta|rotuladora|tm-t|3nstar/, "una impresora de tickets o etiquetas", "Para tickets o etiquetas, le recomiendo:"],
    ];
    const [, patron, pedido, intro] = usos[await preguntar("¿Qué va a imprimir más?", usos.map((u) => u[0]))];
    const impresoras = (await productos()).filter((p) => p.categoria === "impresoras" && patron.test(p._titulo));
    recomendar({ tipo: "impresora", candidatos: impresoras, intro, pedido: `Busco ${pedido}. ¿Qué me recomiendan?`, categoria: "impresoras" });
}

async function recomendarWifi() {
    const lugares = [
        ["Departamento o casa pequeña", (p) => p.subcategoria === "Routers" && !/mikrotik|ruijie|mesh|deco/.test(p._titulo), "un router para departamento o casa pequeña", ""],
        [
            "Casa grande o de varios pisos",
            (p) => /mesh|deco|extensor|repetidor|access point/.test(p._busqueda),
            "WiFi para una casa grande o de varios pisos",
            "En una casa grande conviene un sistema mesh o un access point, que reparten la señal en varios puntos.",
        ],
        [
            "Oficina o negocio",
            (p) => /mikrotik|ruijie|omada|eap\d|access point|aruba/.test(p._busqueda) || p.subcategoria === "Switches",
            "WiFi para una oficina o negocio",
            "En una oficina conviene un router empresarial y, si hay muchos equipos, access points y un switch.",
        ],
    ];
    const [, filtro, pedido, nota] = lugares[await preguntar("¿Dónde necesita mejorar el WiFi?", lugares.map((l) => l[0]))];
    const redes = (await productos()).filter((p) => p.categoria === "redes" && filtro(p));
    const esSwitch = (p) => (p.subcategoria === "Switches" ? 1 : 0);
    recomendar({
        tipo: "wifi",
        candidatos: redes,
        orden: (a, b) => esSwitch(a) - esSwitch(b) || porPrecio(a, b),
        intro: "Le recomiendo:",
        nota,
        pedido: `Necesito ${pedido}. ¿Qué me recomiendan?`,
        categoria: "redes",
    });
}

async function recomendarCamaras() {
    const lugares = ["En casa", "En un negocio"];
    const lugar = await preguntar("¿Dónde las va a instalar?", lugares);
    const cantidades = ["1 o 2", "3 o 4", "5 o más"];
    const cuantas = await preguntar("¿Cuántas cámaras necesita?", cantidades);
    const camaras = (await productos()).filter((p) => p.categoria === "redes" && /camara|nvr|dvr/.test(p._titulo));
    recomendar({
        tipo: "camaras",
        candidatos: camaras,
        intro: "Estas cámaras le pueden servir:",
        nota: cuantas > 0 ? "Para 3 o más cámaras conviene un grabador (NVR) y la instalación. Un asesor le arma la cotización." : "",
        pedido: `Necesito ${cantidades[cuantas]} cámaras de seguridad ${lugares[lugar].toLowerCase()}. ¿Qué me recomiendan?`,
        categoria: "redes",
    });
}

async function recomendarUps() {
    const equipos = ["Una computadora", "Computadora y monitor", "Router o cámaras", "Varios equipos de oficina"];
    const i = await preguntar("¿Qué equipos quiere proteger de los cortes de luz?", equipos);
    const ups = (await productos()).filter((p) => p.categoria === "proteccion" && p.subcategoria === "UPS" && !/^bateria/.test(p._titulo));
    recomendar({
        tipo: "ups",
        candidatos: ups,
        intro: "Estos son los UPS disponibles. Un asesor le confirma qué capacidad necesita según sus equipos:",
        pedido: `Quiero un UPS para proteger: ${equipos[i].toLowerCase()}. ¿Cuál me recomiendan?`,
        categoria: "proteccion",
    });
}
