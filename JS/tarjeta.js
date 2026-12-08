import { escapeHtml, formatoPrecio } from "./config.js";
import { agregar } from "./carrito.js";
import { itemGA, eventoEcommerce } from "./analitica.js";

const registro = new Map();

export function normalizarProducto(docId, data) {
    return {
        id: String(data.codigo_caos || data.codigoInterno || docId),
        docId,
        titulo: data.titulo || "Producto",
        descripcion: data.descripcion || "",
        precio: Number(data.precio) || 0,
        imagen: data.imagen || "",
        imagen2: data.imagen2 || "",
        categoria: data.categoria || "",
        subcategoria: data.subcategoria || "",
        marca: data.marca || "",
        agotado: Boolean(data.agotado),
        stock: Number(data.stock_real) || 0,
        destacado: data.destacado === true,
    };
}

export function urlProducto(p) {
    return `producto.html?id=${encodeURIComponent(p.id)}`;
}

// Disponibilidad como "pad" (punto con anillo) + texto. Se usa en tarjeta y ficha.
export function estadoStock(p) {
    if (p.agotado) return { clase: "estado estado-agotado", texto: "Agotado" };
    if (p.stock === 1) return { clase: "estado estado-pocas", texto: "Última unidad" };
    if (p.stock > 1 && p.stock <= 3) return { clase: "estado estado-pocas", texto: `Últimas ${p.stock}` };
    return { clase: "estado estado-ok", texto: "Disponible" };
}

function htmlEstado(p) {
    const e = estadoStock(p);
    return `<p class="${e.clase}">${e.texto}</p>`;
}

export function renderTarjeta(p, indice, lista = "") {
    registro.set(p.id, p);
    const url = urlProducto(p);
    const conPrecio = p.precio > 0;
    return `
    <article class="tp${p.agotado ? " tp-agotado" : ""}">
        <a href="${url}" class="tp-enlace" data-ver="${escapeHtml(p.id)}" data-indice="${indice}" data-lista="${escapeHtml(lista)}">
            <div class="tp-media">
                <img src="${escapeHtml(p.imagen)}" alt="${escapeHtml(p.titulo)}" width="220" height="180" loading="lazy" decoding="async">
            </div>
            ${htmlEstado(p)}
            <h3 class="tp-titulo">${escapeHtml(p.titulo)}</h3>
        </a>
        <div class="tp-precio">
            <strong>${formatoPrecio(p.precio)}</strong>${conPrecio ? `<small>IVA incl.</small>` : ""}
        </div>
        <div class="tp-acciones">
            ${
                p.agotado
                    ? `<button type="button" class="btn btn-secundario" disabled>Agotado</button>`
                    : `<button type="button" class="btn btn-primario" data-agregar="${escapeHtml(p.id)}">Agregar</button>`
            }
            <a href="${url}" class="btn btn-contorno" data-ver="${escapeHtml(p.id)}" data-indice="${indice}" data-lista="${escapeHtml(lista)}">Ver</a>
        </div>
    </article>`;
}

export function renderSkeleton(n = 8) {
    return Array.from({ length: n }, () => `
        <div class="tp tp-skeleton" aria-hidden="true">
            <div class="skeleton tp-skel-img"></div>
            <div class="skeleton tp-skel-linea"></div>
            <div class="skeleton tp-skel-linea corta"></div>
            <div class="skeleton tp-skel-boton"></div>
        </div>`).join("");
}

document.addEventListener("click", (e) => {
    const btnAgregar = e.target.closest("[data-agregar]");
    if (btnAgregar) {
        const p = registro.get(btnAgregar.dataset.agregar);
        if (p) agregar(p);
        return;
    }
    const ver = e.target.closest("[data-ver]");
    if (ver) {
        const p = registro.get(ver.dataset.ver);
        if (p) {
            eventoEcommerce("select_item", [itemGA(p, 1, Number(ver.dataset.indice) || 0)], {
                item_list_name: ver.dataset.lista || undefined,
            });
        }
    }
});
