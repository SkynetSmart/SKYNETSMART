import { TIENDA, PAGINA_GARANTIA, PAGINA_PRIVACIDAD, escapeHtml, formatoPrecio, paginaPublicada, urlWhatsApp } from "./config.js";
import { itemGA, eventoEcommerce, evento } from "./analitica.js";
import { enviarSenal } from "./senal.js";

const CLAVE = "skynet_carrito";
const CLAVE_CLIENTE = "skynet_cliente";
const ENTREGAS = {
    envio: "Envío por Servientrega",
    retiro: `Retiro en el local (${TIENDA.direccion})`,
};

let items = vencerOfertas(revisarGuardados(leer(CLAVE, [])));

// Lo guardado en el navegador puede estar dañado o alterado: solo entran productos con forma válida
function revisarGuardados(lista) {
    if (!Array.isArray(lista)) return [];
    return lista
        .filter((i) => i && typeof i === "object" && i.id && i.titulo)
        .map((i) => ({
            ...i,
            id: String(i.id),
            titulo: String(i.titulo),
            precio: Math.max(0, Number(i.precio) || 0),
            stock: Math.max(0, Number(i.stock) || 0),
            cantidad: Math.min(99, Math.max(1, Math.trunc(Number(i.cantidad)) || 1)),
        }));
}

// Las ofertas ya no tienen fecha de fin (se renuevan cada semana): los productos que se guardaron
// con la fecha de fin antigua conservan su precio de oferta y solo cambian de formato.
function vencerOfertas(lista) {
    let cambio = false;
    for (const i of lista) {
        if (i.ofertaHasta) {
            i.enOferta = true;
            delete i.ofertaHasta;
            delete i.precioNormal;
            cambio = true;
        }
    }
    if (cambio) {
        try {
            localStorage.setItem(CLAVE, JSON.stringify(lista));
        } catch {
            /* sin almacenamiento: queda corregido en memoria */
        }
    }
    return lista;
}

// Precio vigente del producto (con oferta, el de oferta y hasta cuándo dura)
function datosPrecio(p) {
    return {
        precio: Number(p.precio) || 0,
        // Las ofertas se renuevan cada semana: el carrito guarda el precio de oferta sin fecha de fin
        enOferta: p.oferta ? true : undefined,
    };
}

function leer(clave, porDefecto) {
    try {
        const v = JSON.parse(localStorage.getItem(clave));
        return v ?? porDefecto;
    } catch {
        return porDefecto;
    }
}

function guardar() {
    localStorage.setItem(CLAVE, JSON.stringify(items));
    actualizarUI();
}

export function obtenerItems() {
    return items.slice();
}

export function total() {
    return items.reduce((s, i) => s + (Number(i.precio) || 0) * i.cantidad, 0);
}

export function cantidadTotal() {
    return items.reduce((s, i) => s + i.cantidad, 0);
}

// Stock conocido (> 0) que la cantidad pedida supera. Si el stock no está cargado
// (0), no se avisa: no sabemos cuántas hay.
export function excedeStock(item) {
    const stock = Number(item.stock) || 0;
    return stock > 0 && item.cantidad > stock;
}

function textoExcedente(item) {
    const extra = item.cantidad - item.stock;
    const resto = extra === 1 ? "la unidad adicional" : `las ${extra} unidades adicionales`;
    return `Hay ${item.stock} en stock; te confirmamos ${resto} por WhatsApp.`;
}

// `origen`: el botón que se tocó. Desde ahí sale la señal hacia el carrito,
// y el contador cambia de número cuando la señal llega.
export function agregar(p, cantidad = 1, origen = null) {
    const id = String(p.id);
    const cantidadAntes = cantidadTotal();
    let item = items.find((i) => i.id === id);
    if (item) {
        item.cantidad = Math.min(item.cantidad + cantidad, 99);
        Object.assign(item, datosPrecio(p));
        item.stock = Number(p.stock) || 0;
        item.bajoPedido = Boolean(p.bajoPedido);
    } else {
        item = {
            id,
            titulo: p.titulo,
            ...datosPrecio(p),
            imagen: p.miniatura || p.imagen || "",
            categoria: p.categoria || "",
            marca: p.marca || "",
            stock: Number(p.stock) || 0,
            bajoPedido: Boolean(p.bajoPedido),
            cantidad,
        };
        items.push(item);
    }
    guardar();
    eventoEcommerce("add_to_cart", [itemGA(p, cantidad)]);
    const alerta = excedeStock(item);
    if (alerta) {
        mostrarAviso(`Agregado. ${textoExcedente(item)}`, "alerta");
    } else {
        mostrarAviso(`Agregado: ${p.titulo}`);
    }
    if (origen) pintarContadores(cantidadAntes);
    const senalId = ++senalesEnCurso;
    enviarSenal(origen, { alerta }).then(() => {
        // Si otra señal salió después, ella pinta el número final.
        if (senalId !== senalesEnCurso) return;
        pintarContadores(cantidadTotal());
        animarContador();
    });
}

let senalesEnCurso = 0;

export function quitar(id) {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    items = items.filter((i) => i.id !== id);
    guardar();
    eventoEcommerce("remove_from_cart", [itemGA(item, item.cantidad)]);
}

export function cambiarCantidad(id, cantidad) {
    if (cantidad <= 0) return quitar(id);
    const item = items.find((i) => i.id === id);
    if (!item) return;
    item.cantidad = Math.min(cantidad, 99);
    guardar();
}

export function vaciar() {
    items = [];
    guardar();
}

export function mensajePedido(cliente) {
    const lineas = items.map((i, n) => {
        const precio = Number(i.precio) > 0 ? `${formatoPrecio(i.precio)} c/u${i.enOferta ? " (precio de oferta)" : ""}` : "precio a consultar";
        let linea = `${n + 1}) ${i.cantidad} x *${i.titulo}*\n    ${precio} — Cód: ${i.id}`;
        if (excedeStock(i)) linea += `\n    ⚠️ Stock por confirmar (en la web hay ${i.stock})`;
        if (i.bajoPedido) linea += `\n    📦 Bajo pedido: ¿en cuánto tiempo llega?`;
        return linea;
    });
    const partes = [
        "Hola Skynet Smart, quiero hacer este pedido:",
        "",
        ...lineas,
        "",
        `*Total: ${formatoPrecio(total())}* (IVA incluido)`,
        "",
        `Nombre: ${cliente.nombre}`,
    ];
    if (cliente.ciudad) partes.push(`Ciudad: ${cliente.ciudad}`);
    partes.push(`Entrega: ${ENTREGAS[cliente.entrega]}`);
    // Queda escrito en el chat: respaldo de que el cliente aceptó las condiciones antes de comprar
    if (cliente.acepto) partes.push("", `✅ Leí y acepto las condiciones de garantía y devoluciones: ${TIENDA.url}${PAGINA_GARANTIA}/`);
    partes.push("", "¿Me confirman disponibilidad y forma de pago?");
    return partes.join("\n");
}

// ---------- UI ----------

let panel, overlay, lista, pie;

const ICONO_CERRAR = `<svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z"/></svg>`;

// Casilla de aceptación: solo cuando la página de garantía está publicada (JS/config.js). No se guarda:
// el cliente la marca en cada pedido.
const conCondiciones = () => paginaPublicada(PAGINA_GARANTIA);

function crearMarkup() {
    const cliente = leer(CLAVE_CLIENTE, { nombre: "", ciudad: "", entrega: "envio" });
    document.body.insertAdjacentHTML(
        "beforeend",
        `
        <div class="carrito-overlay" hidden></div>
        <aside class="carrito-panel" role="dialog" aria-modal="true" aria-labelledby="carrito-titulo" aria-hidden="true">
            <header class="carrito-cabecera">
                <h2 id="carrito-titulo">Tu pedido</h2>
                <button type="button" class="carrito-cerrar" aria-label="Cerrar carrito">${ICONO_CERRAR}</button>
            </header>
            <div class="carrito-lista"></div>
            <form class="carrito-pie" novalidate>
                <div class="carrito-total"><span>Total</span><strong data-total-carrito></strong></div>
                <p class="carrito-nota">Precio final con IVA incluido. Te confirmamos disponibilidad por WhatsApp.</p>
                <p class="carrito-nota-stock" hidden>Algunos productos superan el stock publicado: los conseguimos y te confirmamos el tiempo de entrega.</p>
                <label class="campo">Nombre
                    <input name="nombre" autocomplete="name" required value="${escapeHtml(cliente.nombre)}">
                </label>
                <fieldset class="campo-entrega">
                    <legend>Entrega</legend>
                    <label><input type="radio" name="entrega" value="envio" ${cliente.entrega !== "retiro" ? "checked" : ""}> ${ENTREGAS.envio}</label>
                    <label><input type="radio" name="entrega" value="retiro" ${cliente.entrega === "retiro" ? "checked" : ""}> ${escapeHtml(ENTREGAS.retiro)}</label>
                </fieldset>
                <label class="campo campo-ciudad">Ciudad de envío
                    <input name="ciudad" autocomplete="address-level2" value="${escapeHtml(cliente.ciudad)}">
                </label>
                ${conCondiciones() ? `<label class="campo-acepto">
                    <input type="checkbox" name="acepto" required>
                    <span>Leí y acepto las <a href="/${PAGINA_GARANTIA}/" target="_blank" rel="noopener">condiciones de garantía y la política de devoluciones</a>.</span>
                </label>
                <p class="carrito-nota-datos">Usamos tu nombre y tu ciudad solo para atender este pedido.${paginaPublicada(PAGINA_PRIVACIDAD) ? ` <a href="/${PAGINA_PRIVACIDAD}/" target="_blank" rel="noopener">Política de privacidad</a>` : ""}</p>` : ""}
                <p class="carrito-error" role="alert" hidden></p>
                <button type="submit" class="btn btn-wa btn-bloque">
                    <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.521a6.573 6.573 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.557 6.557 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592z"/></svg>
                    Enviar pedido por WhatsApp
                </button>
                <button type="button" class="btn-texto carrito-vaciar">Vaciar carrito</button>
            </form>
        </aside>
        <div class="aviso" role="status" aria-live="polite"></div>
        `
    );
    panel = document.querySelector(".carrito-panel");
    overlay = document.querySelector(".carrito-overlay");
    lista = panel.querySelector(".carrito-lista");
    pie = panel.querySelector(".carrito-pie");
}

function renderLista() {
    if (items.length === 0) {
        lista.innerHTML = `
            <div class="carrito-vacio">
                <p>Tu carrito está vacío.</p>
                <a href="/#/" class="btn btn-primario" data-cerrar-carrito>Ver productos</a>
            </div>`;
        pie.hidden = true;
        return;
    }
    pie.hidden = false;
    lista.innerHTML = items
        .map(
            (i) => `
        <div class="carrito-item" data-id="${escapeHtml(i.id)}">
            <img src="${escapeHtml(i.imagen)}" alt="" width="64" height="64" loading="lazy">
            <div class="carrito-item-info">
                <a href="/producto.html?id=${encodeURIComponent(i.id)}" class="carrito-item-titulo">${escapeHtml(i.titulo)}</a>
                <span class="carrito-item-precio">${formatoPrecio(i.precio)}</span>
                <div class="cantidad" aria-label="Cantidad">
                    <button type="button" data-accion="menos" aria-label="Quitar uno">−</button>
                    <span>${i.cantidad}</span>
                    <button type="button" data-accion="mas" aria-label="Agregar uno">+</button>
                </div>
                ${
                    excedeStock(i)
                        ? `<p class="carrito-item-stock"><strong>Stock por confirmar</strong> ${textoExcedente(i)}</p>`
                        : i.bajoPedido
                        ? `<p class="carrito-item-stock"><strong>Bajo pedido</strong> Te confirmamos el tiempo de entrega por WhatsApp.</p>`
                        : ""
                }
            </div>
            <button type="button" class="carrito-item-quitar" data-accion="quitar" aria-label="Eliminar ${escapeHtml(i.titulo)}">${ICONO_CERRAR}</button>
        </div>`
        )
        .join("");
}

function pintarContadores(n) {
    document.querySelectorAll("[data-contador-carrito]").forEach((el) => {
        el.textContent = n;
        el.hidden = n === 0;
    });
}

function actualizarUI() {
    pintarContadores(cantidadTotal());
    if (!panel) return;
    panel.querySelectorAll("[data-total-carrito]").forEach((el) => (el.textContent = formatoPrecio(total())));
    panel.querySelector(".carrito-nota-stock").hidden = !items.some(excedeStock);
    renderLista();
}

function animarContador() {
    document.querySelectorAll("[data-contador-carrito]").forEach((el) => {
        el.classList.remove("rebote");
        void el.offsetWidth;
        el.classList.add("rebote");
    });
}

let temporizadorAviso;
export function mostrarAviso(texto, tipo = "") {
    const aviso = document.querySelector(".aviso");
    if (!aviso) return;
    aviso.textContent = texto;
    aviso.classList.toggle("aviso-alerta", tipo === "alerta");
    aviso.classList.add("visible");
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(() => aviso.classList.remove("visible"), tipo === "alerta" ? 5000 : 2200);
}

let ultimoFoco = null;

export function abrir() {
    ultimoFoco = document.activeElement;
    overlay.hidden = false;
    panel.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => panel.classList.add("abierto"));
    document.documentElement.classList.add("sin-scroll");
    panel.querySelector(".carrito-cerrar").focus();
    if (items.length) eventoEcommerce("view_cart", items.map((i) => itemGA(i, i.cantidad)));
}

export function cerrar() {
    panel.classList.remove("abierto");
    panel.setAttribute("aria-hidden", "true");
    overlay.hidden = true;
    document.documentElement.classList.remove("sin-scroll");
    if (ultimoFoco && typeof ultimoFoco.focus === "function") ultimoFoco.focus();
}

function actualizarCampoCiudad() {
    const envio = pie.elements.entrega.value === "envio";
    pie.querySelector(".campo-ciudad").hidden = !envio;
}

function enviarPedido(e) {
    e.preventDefault();
    const error = pie.querySelector(".carrito-error");
    const cliente = {
        nombre: pie.elements.nombre.value.trim(),
        ciudad: pie.elements.ciudad.value.trim(),
        entrega: pie.elements.entrega.value,
    };
    const casilla = pie.elements.acepto;
    if (cliente.entrega === "retiro") cliente.ciudad = "";
    const faltan = [];
    if (!cliente.nombre) faltan.push("tu nombre");
    if (cliente.entrega === "envio" && !cliente.ciudad) faltan.push("la ciudad de envío");
    if (faltan.length) {
        error.textContent = `Por favor ingresa ${faltan.join(" y ")}.`;
        error.hidden = false;
        return;
    }
    if (casilla && !casilla.checked) {
        error.textContent = "Para enviar el pedido, marca que aceptas las condiciones de garantía y la política de devoluciones.";
        error.hidden = false;
        casilla.focus();
        return;
    }
    error.hidden = true;
    localStorage.setItem(CLAVE_CLIENTE, JSON.stringify(cliente));
    cliente.acepto = Boolean(casilla && casilla.checked);

    const itemsGA = items.map((i) => itemGA(i, i.cantidad));
    eventoEcommerce("begin_checkout", itemsGA);
    evento("generate_lead", { currency: "USD", value: Math.round(total() * 100) / 100, lead_source: "carrito_whatsapp" });

    window.open(urlWhatsApp(mensajePedido(cliente)), "_blank", "noopener");
}

export function iniciarCarritoUI() {
    if (panel) return;
    crearMarkup();
    actualizarUI();
    actualizarCampoCiudad();

    document.addEventListener("click", (e) => {
        if (e.target.closest("[data-abrir-carrito]")) {
            e.preventDefault();
            abrir();
        } else if (e.target.closest("[data-cerrar-carrito]")) {
            cerrar();
        }
    });
    overlay.addEventListener("click", cerrar);
    panel.querySelector(".carrito-cerrar").addEventListener("click", cerrar);
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && panel.classList.contains("abierto")) cerrar();
    });

    lista.addEventListener("click", (e) => {
        const boton = e.target.closest("[data-accion]");
        if (!boton) return;
        const id = boton.closest(".carrito-item").dataset.id;
        const item = items.find((i) => i.id === id);
        if (!item) return;
        const accion = boton.dataset.accion;
        if (accion === "mas") cambiarCantidad(id, item.cantidad + 1);
        else if (accion === "menos") cambiarCantidad(id, item.cantidad - 1);
        else if (accion === "quitar") quitar(id);
    });

    pie.addEventListener("change", (e) => {
        if (e.target.name === "entrega") actualizarCampoCiudad();
    });
    pie.addEventListener("submit", enviarPedido);
    pie.querySelector(".carrito-vaciar").addEventListener("click", () => {
        if (confirm("¿Vaciar el carrito?")) vaciar();
    });

    window.addEventListener("storage", (e) => {
        if (e.key === CLAVE) {
            items = leer(CLAVE, []);
            actualizarUI();
        }
    });
}
