export const TIENDA = {
    nombre: "Skynet Smart",
    whatsapp: "593988024097",
    direccion: "Manuel Vega 7-32, Cuenca",
    telefonos: "(07) 282-4240 / +593 98 802 4097",
    email: "ventas@skynetsmart.com.ec",
    url: "https://skynetsmart.com.ec/",
    // También escrito en index.html (datos para Google y texto del inicio) y en JS/categorias.js
    horario: "lunes a viernes de 9:00 a 18:00 y sábados de 9:00 a 13:00",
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
    proteccion: "Protección eléctrica",
    software: "Software",
    varios: "Varios",
};

export function urlWhatsApp(mensaje) {
    return `https://wa.me/${TIENDA.whatsapp}?text=${encodeURIComponent(mensaje)}`;
}

const ENTIDADES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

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
