export const TIENDA = {
    nombre: "Skynet Smart",
    whatsapp: "593988024097",
    direccion: "Manuel Vega 7-32, Cuenca",
    telefonos: "(07) 282-4240 / +593 98 802 4097",
    email: "ventas@skynetsmart.com.ec",
    url: "https://skynetsmart.com.ec/",
    // También escrito en index.html (datos para Google y texto del inicio) y en JS/categorias.js
    horario: "lunes a viernes de 9:00 a 18:00 y sábados de 9:00 a 13:00",
    // El mismo horario, para que el asistente sepa si la tienda está abierta (hora de Ecuador).
    // Día 0 = domingo; [hora de apertura, hora de cierre]. Si cambia el horario, cambie también el texto de arriba.
    horarioSemanal: { 1: [9, 18], 2: [9, 18], 3: [9, 18], 4: [9, 18], 5: [9, 18], 6: [9, 13] },
};

export const NOMBRES_CATEGORIA = {
    computadoras: "Computadoras",
    celulares: "Celulares & Tablets",
    componentes: "Componentes",
    accesorios: "Accesorios",
    perifericos: "Periféricos",
    impresoras: "Impresoras",
    suministros: "Suministros de Impresión",
    redes: "Redes",
    servicios: "Servicios",
    proteccion: "Energía y UPS",
    software: "Software",
    varios: "Varios",
};

export function urlWhatsApp(mensaje) {
    return `https://wa.me/${TIENDA.whatsapp}?text=${encodeURIComponent(mensaje)}`;
}

// Códigos CAOS genéricos: en CAOS, varios productos distintos se facturan con el mismo código
// (2000 = producto genérico). Por eso estos productos:
//   - se identifican en la web por su ID web (id del documento), no por el código;
//   - no se sincronizan con el Excel de CAOS: precio y stock se manejan a mano en admin;
//   - pueden repetir el código sin que admin lo marque como error.
export const CODIGOS_GENERICOS = ["2000"];
export const esCodigoGenerico = (codigo) => CODIGOS_GENERICOS.includes(String(codigo ?? "").trim());

// Identificador público de un producto (carrito, WhatsApp, Google, ficha dinámica):
// el código CAOS, o el ID web si no tiene código o el código es genérico.
export function idPublico(docId, data) {
    const codigo = String(data.codigo_caos || data.codigoInterno || "").trim();
    return codigo && !esCodigoGenerico(codigo) ? codigo : String(docId);
}

// ---------- Ofertas ----------
// Una oferta se marca en el admin con precio_oferta y oferta_desde ("AAAA-MM-DD", hora de Ecuador).
// No tiene fecha de fin: se renueva sola cada semana (de lunes a domingo) hasta que se quita en el
// admin. Mientras está vigente, el precio de venta es el de oferta en toda la web, el carrito,
// WhatsApp, Google y Meta; el precio normal se muestra tachado. La Ley de Defensa del Consumidor
// (Art. 46) exige mostrar el precio anterior, el nuevo y la duración: la duración que se muestra
// es la semana en curso ("del 14 al 20 de diciembre"). El campo oferta_hasta ya no se usa.
export const NOMBRE_OFERTAS = "Ofertas de la semana";

// Fecha de hoy en Ecuador ("AAAA-MM-DD")
export function hoyEcuador(ahora = new Date()) {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Guayaquil", year: "numeric", month: "2-digit", day: "2-digit" }).format(ahora);
}

const esFecha = (f) => /^\d{4}-\d{2}-\d{2}$/.test(String(f ?? ""));

// "2026-12-18" + 3 días → "2026-12-21"
export function sumarDiasFecha(f, n) {
    const d = new Date(`${f}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
}

// Lunes y domingo de la semana de una fecha
const diaDeSemana = (f) => (new Date(`${f}T12:00:00Z`).getUTCDay() + 6) % 7; // lunes = 0
export const lunesDe = (f) => sumarDiasFecha(f, -diaDeSemana(f));
export const domingoDe = (f) => sumarDiasFecha(f, 6 - diaDeSemana(f));

// Oferta con datos válidos: precio menor al normal y fecha de inicio. Las fechas que devuelve son
// las de la semana de `hoy` (o la de inicio, si todavía no empieza).
// El precio anterior que se muestra tachado es el que se cobraba al crear la oferta
// (oferta_precio_anterior, lo guarda el admin), aunque CAOS cambie el precio durante la oferta.
// Si CAOS baja el precio por debajo del de oferta, la oferta deja de mostrarse.
export function datosOferta(data, hoy = hoyEcuador()) {
    const normal = Number(data.precio) || 0;
    const oferta = Number(data.precio_oferta) || 0;
    if (!(oferta > 0 && oferta < normal) || !esFecha(data.oferta_desde)) return null;
    const registrado = Number(data.oferta_precio_anterior) || 0;
    const anterior = registrado > oferta ? registrado : normal;
    const base = data.oferta_desde > hoy ? data.oferta_desde : hoy;
    const lunes = lunesDe(base);
    return {
        precio: oferta,
        anterior,
        inicio: data.oferta_desde,
        desde: data.oferta_desde > lunes ? data.oferta_desde : lunes,
        hasta: domingoDe(base),
        descuento: Math.round((1 - oferta / anterior) * 100),
    };
}

// Oferta vigente hoy (o null)
export function ofertaVigente(data, hoy = hoyEcuador()) {
    const o = datosOferta(data, hoy);
    return o && o.inicio <= hoy ? o : null;
}

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
// "2026-12-28" → "28 de diciembre"
export function fechaLarga(f) {
    const [, m, d] = String(f).split("-").map(Number);
    return `${d} de ${MESES[m - 1]}`;
}

// Texto legal de la oferta: duración visible (Art. 46) y mismo precio con tarjeta (JPRFM-2026-048-T)
export function textoVigencia(o) {
    // Mismo mes: "del 18 al 24 de diciembre"; si no, "del 28 de diciembre al 3 de enero"
    const desde = o.desde.slice(0, 7) === o.hasta.slice(0, 7) ? String(Number(o.desde.slice(8))) : fechaLarga(o.desde);
    return `Oferta válida del ${desde} al ${fechaLarga(o.hasta)} o hasta agotar stock`;
}

// Ficha de producto: fila "Antes" (precio anterior tachado, % y ahorro) y fila de vigencia.
// Devuelve HTML ya escapado (solo números y fechas).
export function htmlOfertaFicha(o) {
    return {
        antes: `<span class="sr-only">Precio anterior: </span>Antes <s>${formatoPrecio(o.anterior)}</s> <span class="tp-descuento">-${o.descuento}%</span> <span class="prod-ahorro">Ahorra ${formatoPrecio(o.anterior - o.precio)}</span>`,
        vigencia: `${textoVigencia(o)}. Mismo precio con tarjeta, transferencia o efectivo.`,
    };
}

const ENTIDADES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

// Quita rótulos pegados al inicio de la descripción ("Descripción Comercial:", "Descripción:",
// "Comercial:"), que vienen de copiar fichas de proveedor. Se usa al publicar y en la web.
export function limpiarDescripcion(texto) {
    return String(texto ?? "").replace(/^\s*(?:descripci[oó]n\s+comercial|descripci[oó]n|comercial)\s*:\s*/i, "");
}

export function escapeHtml(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, (c) => ENTIDADES[c]);
}

const fmt = new Intl.NumberFormat("es-EC", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function formatoPrecio(valor) {
    const n = Number(valor);
    return Number.isFinite(n) && n > 0 ? `$${fmt.format(n)}` : "Consultar";
}

export function normalizar(texto) {
    return String(texto ?? "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "");
}

// ---------- Páginas de ayuda publicadas ----------
// scripts/generar-catalogo.mjs pone en cada página <meta name="paginas-publicadas" content="slug slug…">
// (en la vista previa, también las ocultas). Así lo que enlaza a una página que aún no está publicada
// (casilla del carrito, línea de garantía, respuesta del asistente) no aparece en la web.
export const PAGINA_GARANTIA = "garantia-y-devoluciones";
export const PAGINA_PRIVACIDAD = "politica-de-privacidad";
export function paginaPublicada(slug) {
    if (typeof document === "undefined") return false;
    const meta = document.querySelector('meta[name="paginas-publicadas"]');
    return Boolean(meta && meta.content.split(/\s+/).includes(slug));
}

// ---------- Garantía por tipo de producto ----------
// Los mismos plazos que "Plazos de garantía" en JS/paginas.js: si cambia uno, cambie el otro.
// Primero se busca la subcategoría ("*": cualquier otra de esa categoría) y después la categoría. Lo que no está aquí no muestra plazo en su ficha.
const GARANTIA_12 = "12 meses";
const GARANTIA_3 = "3 meses";
const GARANTIA_FUNCIONAMIENTO = "funcionamiento";
const GARANTIA_POR_SUBCATEGORIA = {
    perifericos: { monitores: GARANTIA_12, "*": GARANTIA_3 },
    accesorios: {
        "cables-adaptadores": GARANTIA_FUNCIONAMIENTO,
        "cargadores-cables": GARANTIA_FUNCIONAMIENTO,
        "fundas-mochilas": GARANTIA_3,
        "hubs-multipuertos": GARANTIA_3,
        "otros-accesorios": GARANTIA_3,
    },
    proteccion: { ups: GARANTIA_12, reguladores: GARANTIA_12, baterias: GARANTIA_FUNCIONAMIENTO },
    redes: {
        routers: GARANTIA_12,
        switches: GARANTIA_12,
        "access point": GARANTIA_12,
        adaptadores: GARANTIA_12,
        cableado: GARANTIA_FUNCIONAMIENTO,
    },
};
const GARANTIA_POR_CATEGORIA = {
    computadoras: GARANTIA_12,
    impresoras: GARANTIA_12,
    componentes: GARANTIA_12,
    suministros: GARANTIA_FUNCIONAMIENTO,
    software: GARANTIA_FUNCIONAMIENTO,
};

// Texto corto para la ficha ("Garantía de 12 meses…"), o null si no se muestra.
export function textoGarantia(categoria, subcategoria) {
    const sub = normalizar(subcategoria || "");
    const porSub = GARANTIA_POR_SUBCATEGORIA[categoria];
    const plazo = porSub ? porSub[sub] : undefined;
    const valor = porSub ? plazo || porSub["*"] : GARANTIA_POR_CATEGORIA[categoria];
    if (!valor) return null;
    return valor === GARANTIA_FUNCIONAMIENTO ? "Garantía de funcionamiento" : `Garantía de ${valor} contra defectos de fábrica${valor === GARANTIA_12 ? ", o lo que indique la marca" : ""}`;
}
