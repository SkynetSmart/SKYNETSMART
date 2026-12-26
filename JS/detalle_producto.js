import { EN_VIVO, cargarCatalogo, idDe, buscarEnFirestore, relacionadosEnFirestore, leerEnVivo } from "./datos.js";
import { NOMBRES_CATEGORIA, TIENDA, PAGINA_GARANTIA, formatoPrecio, urlWhatsApp, htmlOfertaFicha, paginaPublicada, textoGarantia } from "./config.js";
import { normalizarProducto, renderTarjeta, estadoStock, avisarCuandoLlegue, ICONO_CAMPANA } from "./tarjeta.js";
import { iniciarCarritoUI, agregar } from "./carrito.js";
import { evento, eventoEcommerce, itemGA } from "./analitica.js";
import { registrarVisto } from "./inicio.js";
import "./cabecera.js";

const $ = (id) => document.getElementById(id);
// Ícono original del botón principal, para volver a él si el producto deja de estar agotado
const ICONO_CARRITO = $("btn-agregar-carrito").querySelector("svg").outerHTML;

iniciarCarritoUI();

$("form-buscar-producto").addEventListener("submit", (e) => {
    e.preventDefault();
    const q = $("buscar").value.trim();
    if (q) location.href = `/#/buscar/${encodeURIComponent(q)}`;
});

// Datos incrustados en la ficha estática (/p/...): abrirla no consulta la base.
function datosDeLaPagina() {
    try {
        const nodo = document.getElementById("datos-producto");
        return nodo ? JSON.parse(nodo.textContent) : null;
    } catch {
        return null;
    }
}

function quitarSkeleton() {
    ["prod-titulo", "prod-codigo", "prod-precio", "prod-descripcion", "caja-img-skeleton"].forEach((id) =>
        $(id).classList.remove("skeleton", "skel-titulo", "skel-codigo", "skel-precio", "skel-texto", "skel-img")
    );
}

function setMeta(selector, atributo, valor) {
    const el = document.head.querySelector(selector);
    if (el) el.setAttribute(atributo, valor);
}

function actualizarSEO(p) {
    const url = new URL(p.url || `/producto.html?id=${encodeURIComponent(p.id)}`, TIENDA.url).href;
    const descripcion = (p.descripcion || p.titulo).replace(/\s+/g, " ").slice(0, 155);
    document.title = `${p.titulo} | Skynet Smart`;
    setMeta('meta[name="description"]', "content", descripcion);
    setMeta('link[rel="canonical"]', "href", url);
    setMeta('meta[property="og:title"]', "content", p.titulo);
    setMeta('meta[property="og:description"]', "content", descripcion);
    if (p.imagen) setMeta('meta[property="og:image"]', "content", p.imagen);

    const datos = {
        "@context": "https://schema.org",
        "@type": "Product",
        name: p.titulo,
        sku: p.id,
        description: p.descripcion || undefined,
        image: [p.imagen, p.imagen2].filter(Boolean),
        brand: p.marca ? { "@type": "Brand", name: p.marca } : undefined,
        category: NOMBRES_CATEGORIA[p.categoria] || undefined,
    };
    if (p.precio > 0) {
        datos.offers = {
            "@type": "Offer",
            url,
            priceCurrency: "USD",
            price: p.precio.toFixed(2),
            priceValidUntil: p.oferta ? p.oferta.hasta : undefined,
            availability: p.bajoPedido
                ? "https://schema.org/BackOrder"
                : p.agotado
                ? "https://schema.org/OutOfStock"
                : "https://schema.org/InStock",
            itemCondition: "https://schema.org/NewCondition",
            seller: { "@type": "Organization", name: TIENDA.nombre },
        };
    }
    if (document.getElementById("datos-producto")) return; // la ficha estática ya trae sus datos estructurados
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(datos);
    document.head.appendChild(script);
}

// ---------- Monitor de stock ----------
// Un LED por unidad: verde = unidad en tienda que el cliente está pidiendo,
// ámbar = unidad en tienda aún no pedida, punteado = unidad por confirmar.
const CANTIDAD_MAX = 20;
let cantidadElegida = 1;

function notaStock(p) {
    if (p.bajoPedido) return "No lo tenemos en la tienda ahora, pero lo pedimos para ti. Escríbenos y te confirmamos el tiempo de entrega.";
    if (p.agotado) return "Pídenos un aviso y te escribimos por WhatsApp apenas vuelva a estar disponible.";
    if (p.stock === 1) return "Es la última en nuestra tienda de Cuenca. Si necesitas más, las conseguimos.";
    if (p.stock > 1 && p.stock <= 3) return `Quedan ${p.stock} en nuestra tienda de Cuenca. Si necesitas más, las conseguimos.`;
    return "Lista para retiro en Cuenca o envío a todo Ecuador.";
}

function pintarLeds(p) {
    const leds = $("monitor-leds");
    const stockConocido = p.stock > 0;
    const mostrar = stockConocido && (p.stock <= 3 || cantidadElegida > p.stock);
    if (!mostrar) {
        leds.innerHTML = "";
        return;
    }
    const total = Math.min(Math.max(p.stock, cantidadElegida), 8);
    let html = "";
    for (let i = 0; i < total; i++) {
        const clase = i < p.stock ? (i < cantidadElegida ? "led led-pedido" : "led led-libre") : "led led-confirmar";
        html += `<i class="${clase}"></i>`;
    }
    leds.innerHTML = html;
}

function pintarResumen(p) {
    const resumen = $("monitor-resumen");
    if (p.stock > 0 && cantidadElegida > p.stock) {
        const extra = cantidadElegida - p.stock;
        resumen.textContent = `${p.stock} en stock y ${extra} por confirmar`;
        resumen.className = "monitor-resumen por-confirmar";
    } else if (p.stock > 0) {
        resumen.textContent = cantidadElegida === 1 ? "Disponible ahora" : `${cantidadElegida} disponibles ahora`;
        resumen.className = "monitor-resumen";
    } else {
        resumen.textContent = "";
    }
    $("monitor-valor").textContent = cantidadElegida;
    const btnAgregar = $("btn-agregar-carrito");
    if (!p.agotado) {
        btnAgregar.lastChild.textContent = cantidadElegida > 1 ? ` Agregar ${cantidadElegida} al carrito` : " Agregar al carrito";
    }
}

function pintarEstadoStock(p) {
    const monitor = $("monitor-stock");
    const estado = estadoStock(p);
    const disponibilidad = $("prod-disponibilidad");
    disponibilidad.className = estado.clase;
    disponibilidad.textContent = estado.texto;
    $("monitor-nota").textContent = notaStock(p);
    monitor.classList.toggle("monitor-pocas", estado.clase.includes("estado-pocas"));
    monitor.hidden = false;
}

// Botones según el estado: disponible → carrito y compra; agotado → aviso y alternativas.
// Se vuelve a llamar si la consulta en vivo trae un estado distinto al publicado.
function pintarBotones(p) {
    const btnAgregar = $("btn-agregar-carrito");
    const btnWhatsApp = $("btn-comprar-whatsapp");
    btnAgregar.querySelector("svg").outerHTML = p.agotado ? ICONO_CAMPANA : ICONO_CARRITO;
    btnAgregar.classList.toggle("btn-avisame", p.agotado);
    btnAgregar.classList.toggle("btn-primario", !p.agotado);
    btnAgregar.lastChild.textContent = p.agotado
        ? " Avísame cuando llegue"
        : cantidadElegida > 1
        ? ` Agregar ${cantidadElegida} al carrito`
        : " Agregar al carrito";
    btnWhatsApp.lastChild.textContent = p.agotado
        ? " Preguntar por alternativas"
        : p.bajoPedido
        ? " Consultar por WhatsApp"
        : " Comprar por WhatsApp";
    $("monitor-cantidad").hidden = p.agotado;
}

function pintarMonitorStock(p) {
    const monitor = $("monitor-stock");
    pintarEstadoStock(p);

    const actualizar = () => {
        pintarLeds(p);
        pintarResumen(p);
    };
    monitor.addEventListener("click", (e) => {
        const boton = e.target.closest("[data-paso]");
        if (!boton) return;
        cantidadElegida = Math.min(CANTIDAD_MAX, Math.max(1, cantidadElegida + Number(boton.dataset.paso)));
        actualizar();
    });
    actualizar();
}

function pintarGaleria(p) {
    const principal = $("prod-imagen");
    const miniaturas = $("contenedor-miniaturas");
    principal.style.opacity = "1";
    if (!p.imagen) {
        principal.alt = "Imagen no disponible";
        miniaturas.hidden = true;
        return;
    }
    principal.src = p.imagen;
    principal.alt = p.titulo;
    if (!p.imagen2) {
        miniaturas.hidden = true;
        return;
    }
    [p.imagen, p.imagen2].forEach((url, i) => {
        const mini = document.createElement("img");
        mini.src = url;
        mini.alt = `${p.titulo} — foto ${i + 1}`;
        mini.className = "miniatura" + (i === 0 ? " activa" : "");
        mini.addEventListener("click", () => {
            principal.src = url;
            miniaturas.querySelectorAll(".miniatura").forEach((m) => m.classList.toggle("activa", m === mini));
        });
        miniaturas.appendChild(mini);
    });
}

// Oferta vigente: precio anterior tachado, % y ahorro arriba; vigencia legal debajo del precio
function pintarOferta(p) {
    const antes = $("prod-antes");
    const vigencia = $("prod-vigencia");
    if (!antes || !vigencia) return;
    const html = p.oferta ? htmlOfertaFicha(p.oferta) : null;
    antes.innerHTML = html ? html.antes : "";
    vigencia.textContent = html ? html.vigencia : "";
    antes.hidden = vigencia.hidden = !html;
}

// Plazo de garantía y aviso de condiciones: solo si la página de garantía está publicada
function pintarGarantia(p) {
    const publicada = paginaPublicada(PAGINA_GARANTIA);
    const texto = publicada && textoGarantia(p.categoria, p.subcategoria);
    const li = $("prod-garantia");
    if (li) {
        li.hidden = !texto;
        if (texto) $("prod-garantia-texto").textContent = texto;
    }
    const nota = $("nota-condiciones");
    if (nota) nota.hidden = !publicada;
}

function pintarProducto(p) {
    quitarSkeleton();
    $("prod-titulo").textContent = p.titulo;
    $("prod-codigo").textContent = p.id;
    $("prod-precio").textContent = formatoPrecio(p.precio);
    pintarOferta(p);
    pintarGarantia(p);
    $("prod-descripcion").textContent = p.descripcion || "Sin descripción disponible.";

    const miga = $("miga-categoria");
    if (NOMBRES_CATEGORIA[p.categoria]) {
        miga.textContent = NOMBRES_CATEGORIA[p.categoria];
        miga.href = `/c/${p.categoria}/`;
    }

    pintarGaleria(p);

    const btnAgregar = $("btn-agregar-carrito");
    const btnWhatsApp = $("btn-comprar-whatsapp");
    btnWhatsApp.disabled = false;
    btnAgregar.disabled = false;
    // El estado se revisa al hacer clic: puede cambiar con la consulta en vivo.
    btnAgregar.addEventListener("click", () => (p.agotado ? avisarCuandoLlegue(p) : agregar(p, cantidadElegida, btnAgregar)));
    pintarBotones(p);
    pintarMonitorStock(p);

    btnWhatsApp.addEventListener("click", () => {
        const cantidad = cantidadElegida > 1 ? `\nCantidad: ${cantidadElegida}` : "";
        const mensaje = p.agotado
            ? `Hola Skynet Smart, este producto aparece agotado:\n\n*${p.titulo}*\nCódigo: ${p.id}\n\n¿Tienen alguna alternativa similar?\n\nLo vi aquí: ${location.href}`
            : p.bajoPedido
            ? `Hola Skynet Smart, me interesa este producto bajo pedido:\n\n*${p.titulo}*\nCódigo: ${p.id}\nPrecio publicado: ${formatoPrecio(p.precio)}${cantidad}\n\n¿En cuánto tiempo lo tendrían?\n\nLo vi aquí: ${location.href}`
            : `Hola Skynet Smart, estoy interesado en comprar este producto:\n\n*${p.titulo}*\nCódigo: ${p.id}\n${p.oferta ? `Precio de oferta: ${formatoPrecio(p.precio)} (antes ${formatoPrecio(p.oferta.anterior)}, válido hasta el ${p.oferta.hasta.split("-").reverse().join("/")})` : `Precio: ${formatoPrecio(p.precio)}`}${cantidad}\n\nLo vi aquí: ${location.href}`;
        const origen = p.agotado ? "producto_alternativas" : p.bajoPedido ? "producto_bajo_pedido" : "producto_whatsapp";
        evento("generate_lead", { currency: "USD", value: p.precio, lead_source: origen });
        window.open(urlWhatsApp(mensaje), "_blank", "noopener");
    });

    actualizarSEO(p);
    eventoEcommerce("view_item", [itemGA(p)]);
}

function barajar(lista) {
    for (let i = lista.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [lista[i], lista[j]] = [lista[j], lista[i]];
    }
    return lista;
}

async function cargarRelacionados(p) {
    const contenedor = $("contenedor-relacionados");
    try {
        const catalogo = await cargarCatalogo();
        const lista = catalogo ? catalogo.filter((e) => e.data.categoria === p.categoria) : await relacionadosEnFirestore(p.categoria);
        const candidatos = lista
            .map((e) => normalizarProducto(e.docId, e.data))
            .filter((r) => r.id !== p.id && !r.agotado);
        const elegidos = barajar(candidatos).slice(0, 4);
        contenedor.innerHTML = elegidos.length
            ? elegidos.map((r, i) => renderTarjeta(r, i, "Relacionados")).join("")
            : `<p class="catalogo-vacio">No hay más productos en esta categoría por ahora.</p>`;
    } catch (error) {
        console.error("Error cargando relacionados:", error);
    }
}

function iniciarLightbox() {
    const modal = $("modal-imagen");
    const ampliada = $("img-expandida");
    const foto = $("prod-imagen");
    const cerrar = () => (modal.style.display = "none");

    foto.addEventListener("click", () => {
        if (!foto.src) return;
        ampliada.src = foto.src;
        ampliada.alt = foto.alt;
        modal.style.display = "block";
    });
    $("btn-cerrar-modal").addEventListener("click", cerrar);
    modal.addEventListener("click", (e) => {
        if (e.target === modal) cerrar();
    });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") cerrar();
    });
}

// Precio, stock, "agotado" y "bajo pedido" pueden haber cambiado desde la última generación del catálogo:
// una lectura del documento y, si difieren, se corrigen en pantalla (y en el carrito/WhatsApp,
// que leen el mismo objeto). Si la base no responde, se queda lo que trae la página.
async function refrescarEnVivo(p) {
    if (!EN_VIVO) return;
    try {
        const datos = await leerEnVivo(p.docId);
        if (!datos) return;
        const fresco = normalizarProducto(p.docId, datos);
        // Un precio muy distinto al publicado (cuenta robada o error de tipeo) no se muestra aquí: se
        // mantiene el publicado hasta la próxima publicación, que pasa por el freno del generador.
        if (p.precio > 0 && !(fresco.precio >= p.precio / 2 && fresco.precio <= p.precio * 2)) return;
        const mismaOferta = JSON.stringify(fresco.oferta) === JSON.stringify(p.oferta);
        if (mismaOferta && fresco.precio === p.precio && fresco.stock === p.stock && fresco.agotado === p.agotado && fresco.bajoPedido === p.bajoPedido) return;
        p.precio = fresco.precio;
        p.oferta = fresco.oferta;
        p.stock = fresco.stock;
        p.agotado = fresco.agotado;
        p.bajoPedido = fresco.bajoPedido;
        $("prod-precio").textContent = formatoPrecio(p.precio);
        pintarOferta(p);
        pintarEstadoStock(p);
        pintarBotones(p);
        pintarLeds(p);
        pintarResumen(p);
    } catch {
        /* sin conexión o cuota agotada: se mantiene lo publicado */
    }
}

// Ficha dinámica (producto.html?id=...): si el producto tiene ficha estática, se va a ella.
function irAFichaEstatica(entrada) {
    const destino = entrada?.data?._url;
    if (!destino || location.pathname === destino) return false;
    const params = new URLSearchParams(location.search);
    params.delete("id");
    const resto = params.toString();
    location.replace(destino + (resto ? `?${resto}` : "") + location.hash);
    return true;
}

async function iniciar() {
    iniciarLightbox();
    const id = document.documentElement.dataset.producto || new URLSearchParams(location.search).get("id");
    if (!id) {
        $("prod-titulo").textContent = "Producto no encontrado.";
        return;
    }
    try {
        let encontrado = datosDeLaPagina();
        if (!encontrado) {
            const catalogo = await cargarCatalogo();
            encontrado = catalogo?.find((e) => idDe(e) === id) || null;
            if (irAFichaEstatica(encontrado)) return;
            encontrado ??= await buscarEnFirestore(id);
        }
        if (!encontrado) {
            quitarSkeleton();
            $("prod-titulo").textContent = "El producto no existe o ya no está disponible.";
            return;
        }
        const p = normalizarProducto(encontrado.docId, encontrado.data);
        pintarProducto(p);
        registrarVisto(p.id);
        if (p.categoria) cargarRelacionados(p);
        refrescarEnVivo(p);
    } catch (error) {
        console.error("Error obteniendo el producto:", error);
        $("prod-titulo").textContent = "Error de conexión. Intenta recargar la página.";
    }
}

iniciar();
