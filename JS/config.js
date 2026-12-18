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
// Una oferta se marca en el admin con tres campos: precio_oferta, oferta_desde y oferta_hasta
// (fechas "AAAA-MM-DD", hora de Ecuador, ambos días incluidos). Mientras está vigente, el precio
// de venta es el de oferta en toda la web, el carrito, WhatsApp, Google y Meta; el precio normal
// (campo "precio", el de CAOS) se muestra tachado. La Ley de Defensa del Consumidor (Art. 46)
// exige mostrar el precio anterior, el nuevo y la duración: por eso las dos fechas son obligatorias.
export const NOMBRE_OFERTAS = "Ofertas de la semana";

// Fecha de hoy en Ecuador ("AAAA-MM-DD")
export function hoyEcuador(ahora = new Date()) {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Guayaquil", year: "numeric", month: "2-digit", day: "2-digit" }).format(ahora);
}

const esFecha = (f) => /^\d{4}-\d{2}-\d{2}$/.test(String(f ?? ""));

// Oferta con datos válidos (sin mirar la fecha de hoy): precio menor al normal y las dos fechas.
// El precio anterior que se muestra tachado es el que se cobraba al crear la oferta
// (oferta_precio_anterior, lo guarda el admin), aunque CAOS cambie el precio durante la oferta.
// Si CAOS baja el precio por debajo del de oferta, la oferta deja de mostrarse.
export function datosOferta(data) {
    const normal = Number(data.precio) || 0;
    const oferta = Number(data.precio_oferta) || 0;
    if (!(oferta > 0 && oferta < normal) || !esFecha(data.oferta_desde) || !esFecha(data.oferta_hasta) || data.oferta_hasta < data.oferta_desde) {
        return null;
    }
    const registrado = Number(data.oferta_precio_anterior) || 0;
    const anterior = registrado > oferta ? registrado : normal;
    return { precio: oferta, anterior, desde: data.oferta_desde, hasta: data.oferta_hasta, descuento: Math.round((1 - oferta / anterior) * 100) };
}

// Oferta vigente hoy (o null)
export function ofertaVigente(data, hoy = hoyEcuador()) {
    const o = datosOferta(data);
    return o && o.desde <= hoy && hoy <= o.hasta ? o : null;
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
