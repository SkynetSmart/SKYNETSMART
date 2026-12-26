import { escapeHtml, formatoPrecio, urlWhatsApp, idPublico, limpiarDescripcion, ofertaVigente, fechaLarga } from "./config.js";
import { agregar } from "./carrito.js";
import { itemGA, eventoEcommerce, evento } from "./analitica.js";

const registro = new Map();

export const ICONO_CAMPANA = `<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 16a2 2 0 0 0 2-2H6a2 2 0 0 0 2 2M8 1.918l-.797.161A4 4 0 0 0 4 6c0 .628-.134 2.197-.459 3.742-.16.767-.376 1.566-.663 2.258h10.244c-.287-.692-.502-1.49-.663-2.258C12.134 8.197 12 6.628 12 6a4 4 0 0 0-3.203-3.92zM14.22 12c.223.447.481.801.78 1H1c.299-.199.557-.553.78-1C2.68 10.2 3 6.88 3 6c0-2.42 1.72-4.44 4.005-4.901a1 1 0 1 1 1.99 0A5 5 0 0 1 13 6c0 .88.32 4.2 1.22 6"/></svg>`;

export function normalizarProducto(docId, data) {
    // "Bajo pedido" (estado_web, se marca en admin): sin stock, pero la tienda lo consigue.
    // Solo cuenta mientras está agotado; si vuelve a haber stock, se muestra normal.
    const sinStock = Boolean(data.agotado);
    const bajoPedido = sinStock && data.estado_web === "bajo_pedido";
    // Oferta vigente hoy: el precio de venta pasa a ser el de oferta en todo el sitio
    const oferta = ofertaVigente(data);
    return {
        id: idPublico(docId, data),
        docId,
        titulo: data.titulo || "Producto",
        descripcion: limpiarDescripcion(data.descripcion),
        precio: oferta ? oferta.precio : Number(data.precio) || 0,
        // Con oferta: precio normal (se muestra tachado), % de descuento y fechas
        oferta,
        // _img/_img2/_min: copias de la foto en el propio dominio, en WebP (las genera
        // scripts/generar-catalogo.mjs). _img hasta 1000 px para la ficha; _min hasta 480 px para
        // tarjetas, carrito y buscador. Sin copia, se usa el enlace original.
        imagen: data._img || data.imagen || "",
        imagen2: data._img2 || data.imagen2 || "",
        miniatura: data._min || data._img || data.imagen || "",
        categoria: data.categoria || "",
        subcategoria: data.subcategoria || "",
        marca: data.marca || "",
        agotado: sinStock && !bajoPedido,
        bajoPedido,
        stock:Number(data.stock_real) || 0,
        destacado: data.destacado === true,
        // Ficha estática generada (/p/...). Sin catálogo, se usa la ficha dinámica.
        url: /^\/p\/[a-z0-9-]+\.html$/.test(data._url) ? data._url : "",
    };
}

export function urlProducto(p) {
    return p.url || `/producto.html?id=${encodeURIComponent(p.id)}`;
}

// Disponibilidad como "pad" (punto con anillo) + texto. Se usa en tarjeta y ficha.
export function estadoStock(p) {
    if (p.bajoPedido) return { clase: "estado estado-pedido", texto: "Bajo pedido" };
    if (p.agotado) return { clase: "estado estado-agotado", texto: "Agotado" };
    if (p.stock === 1) return { clase: "estado estado-pocas", texto: "Última unidad" };
    if (p.stock > 1 && p.stock <= 3) return { clase: "estado estado-pocas", texto: `Últimas ${p.stock}` };
    return { clase: "estado estado-ok", texto: "Disponible" };
}

// "Avísame cuando llegue": abre WhatsApp con el pedido de aviso ya escrito.
export function avisarCuandoLlegue(p) {
    const enlace = new URL(urlProducto(p), location.href).href;
    const mensaje = `Hola Skynet Smart, avísenme cuando llegue:\n\n*${p.titulo}*\nCód.: ${p.id}\n\nLo vi aquí: ${enlace}`;
    evento("generate_lead", { currency: "USD", value: p.precio, lead_source: "avisame" });
    window.open(urlWhatsApp(mensaje), "_blank", "noopener");
}

// Transición de la foto de la tarjeta a la ficha (View Transitions entre páginas).
// Solo una imagen puede llevar el nombre a la vez; la ficha la recibe por sessionStorage
// para mostrar la foto desde el primer cuadro.
function prepararFoto(enlace, p) {
    document.querySelectorAll(".vt-foto").forEach((el) => el.classList.remove("vt-foto"));
    const img = enlace.closest(".tp")?.querySelector(".tp-media img");
    if (!img || !p.imagen) return;
    img.classList.add("vt-foto");
    try {
        sessionStorage.setItem("skynet_vt_foto", JSON.stringify({ id: p.id, src: p.imagen }));
    } catch {
        /* modo privado sin almacenamiento: la transición sigue sin foto previa */
    }
}

function htmlEstado(p) {
    const e = estadoStock(p);
    return `<p class="${e.clase}">${e.texto}</p>`;
}

// Productos con oferta vigente hoy y en stock, del mayor descuento al menor.
// "Hasta agotar stock": los agotados y los de bajo pedido no se muestran como oferta.
export function productosEnOferta(productos) {
    return productos
        .filter((p) => p.oferta && !p.agotado && !p.bajoPedido && p.precio > 0)
        .sort((a, b) => b.oferta.descuento - a.oferta.descuento || a.precio - b.precio);
}

// Precio de la tarjeta. Con oferta: precio anterior tachado, nuevo precio, % y hasta cuándo.
function htmlPrecioTarjeta(p, conPrecio) {
    if (!p.oferta) {
        return `<div class="tp-precio"><strong>${formatoPrecio(p.precio)}</strong>${conPrecio ? `<small>IVA incl.</small>` : ""}</div>`;
    }
    const o = p.oferta;
    return `<div class="tp-precio tp-precio-oferta">
            <span class="tp-antes"><span class="sr-only">Precio anterior: </span><s>${formatoPrecio(o.anterior)}</s><span class="tp-descuento">-${o.descuento}%</span></span>
            <strong><span class="sr-only">Precio de oferta: </span>${formatoPrecio(p.precio)}</strong><small>IVA incl.</small>
            <span class="tp-vigencia">Hasta el ${fechaLarga(o.hasta)}</span>
        </div>`;
}

export function renderTarjeta(p, indice, lista = "") {
    registro.set(p.id, p);
    const url = urlProducto(p);
    const conPrecio = p.precio > 0;
    return `
    <article class="tp${p.agotado ? " tp-agotado" : ""}">
        <a href="${url}" class="tp-enlace" data-ver="${escapeHtml(p.id)}" data-indice="${indice}" data-lista="${escapeHtml(lista)}">
            <div class="tp-media">
                <img src="${escapeHtml(p.miniatura)}" alt="${escapeHtml(p.titulo)}" width="220" height="180" loading="lazy" decoding="async">
            </div>
            ${htmlEstado(p)}
            <h3 class="tp-titulo">${escapeHtml(p.titulo)}</h3>
        </a>
        ${htmlPrecioTarjeta(p, conPrecio)}
        <div class="tp-acciones">
            ${
                p.agotado
                    ? `<button type="button" class="btn btn-avisame" data-avisame="${escapeHtml(p.id)}" aria-label="Avísame cuando llegue: ${escapeHtml(p.titulo)}">${ICONO_CAMPANA}Avísame</button>`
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
        if (p) agregar(p, 1, btnAgregar);
        return;
    }
    const btnAvisame = e.target.closest("[data-avisame]");
    if (btnAvisame) {
        const p = registro.get(btnAvisame.dataset.avisame);
        if (p) avisarCuandoLlegue(p);
        return;
    }
    const ver = e.target.closest("[data-ver]");
    if (ver) {
        const p = registro.get(ver.dataset.ver);
        if (p) {
            prepararFoto(ver, p);
            eventoEcommerce("select_item", [itemGA(p, 1, Number(ver.dataset.indice) || 0)], {
                item_list_name: ver.dataset.lista || undefined,
            });
        }
    }
});
