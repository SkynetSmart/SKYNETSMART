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
