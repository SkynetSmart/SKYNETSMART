import { collection, getDocs, query, where, doc, getDoc, limit } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";
import { db } from "./firebase.js";
import { NOMBRES_CATEGORIA, TIENDA, formatoPrecio, urlWhatsApp } from "./config.js";
import { normalizarProducto, renderTarjeta } from "./tarjeta.js";
import { iniciarCarritoUI, agregar } from "./carrito.js";
import { evento, eventoEcommerce, itemGA } from "./analitica.js";

const $ = (id) => document.getElementById(id);

iniciarCarritoUI();

$("form-buscar-producto").addEventListener("submit", (e) => {
    e.preventDefault();
    const q = $("buscar").value.trim();
    if (q) location.href = `index.html#/buscar/${encodeURIComponent(q)}`;
});

async function buscarProducto(id) {
    const productosRef = collection(db, "productos");
    const consultas = [
        query(productosRef, where("codigo_caos", "==", id)),
        query(productosRef, where("codigoInterno", "==", id)),
    ];
    if (!isNaN(id)) consultas.push(query(productosRef, where("codigoInterno", "==", Number(id))));

    for (const q of consultas) {
        const snap = await getDocs(q);
        if (!snap.empty) return { docId: snap.docs[0].id, data: snap.docs[0].data() };
    }
    const docSnap = await getDoc(doc(db, "productos", id));
    return docSnap.exists() ? { docId: docSnap.id, data: docSnap.data() } : null;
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
    const url = `${TIENDA.url}producto.html?id=${encodeURIComponent(p.id)}`;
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
            availability: p.agotado ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
            itemCondition: "https://schema.org/NewCondition",
            seller: { "@type": "Organization", name: TIENDA.nombre },
        };
    }
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(datos);
    document.head.appendChild(script);
}

function pintarAlertaStock(p) {
    const contenedor = $("contenedor-alerta-stock");
    // Escasez solo en productos de ticket alto con 1-3 unidades
    if (!p.agotado && p.stock > 0 && p.stock <= 3 && p.precio >= 75) {
        contenedor.querySelector(".alerta-stock-bajo").innerHTML =
            p.stock === 1
                ? `🔥 ¡Apresúrate! Solo queda <strong>1</strong> unidad disponible.`
                : `🔥 ¡Apresúrate! Solo quedan <strong>${p.stock}</strong> unidades disponibles.`;
        contenedor.classList.remove("alerta-oculta");
    }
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

function pintarProducto(p) {
    quitarSkeleton();
    $("prod-titulo").textContent = p.titulo;
    $("prod-codigo").textContent = p.id;
    $("prod-precio").textContent = formatoPrecio(p.precio);
    $("prod-descripcion").textContent = p.descripcion || "Sin descripción disponible.";

    const disponibilidad = $("prod-disponibilidad");
    disponibilidad.hidden = false;
    if (p.agotado) {
        disponibilidad.className = "badge badge-agotado";
        disponibilidad.textContent = "Agotado";
    } else {
        disponibilidad.className = "badge badge-ok";
        disponibilidad.textContent = "Disponible";
    }

    const miga = $("miga-categoria");
    if (NOMBRES_CATEGORIA[p.categoria]) {
        miga.textContent = NOMBRES_CATEGORIA[p.categoria];
        miga.href = `index.html#/c/${p.categoria}`;
    }

    pintarAlertaStock(p);
    pintarGaleria(p);

    const btnAgregar = $("btn-agregar-carrito");
    const btnWhatsApp = $("btn-comprar-whatsapp");
    btnWhatsApp.disabled = false;
    if (p.agotado) {
        btnAgregar.lastChild.textContent = " Agotado";
        btnWhatsApp.lastChild.textContent = " Consultar disponibilidad";
    } else {
        btnAgregar.disabled = false;
        btnAgregar.addEventListener("click", () => agregar(p));
    }

    btnWhatsApp.addEventListener("click", () => {
        const intro = p.agotado ? "quisiera saber cuándo tendrán disponible este producto" : "estoy interesado en comprar este producto";
        const mensaje = `Hola Skynet Smart, ${intro}:\n\n*${p.titulo}*\nCódigo: ${p.id}\nPrecio: ${formatoPrecio(p.precio)}\n\nLo vi aquí: ${location.href}`;
        evento("generate_lead", { currency: "USD", value: p.precio, lead_source: "producto_whatsapp" });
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
        const snap = await getDocs(query(collection(db, "productos"), where("categoria", "==", p.categoria), limit(20)));
        const candidatos = snap.docs
            .map((d) => normalizarProducto(d.id, d.data()))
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

async function iniciar() {
    iniciarLightbox();
    const id = new URLSearchParams(location.search).get("id");
    if (!id) {
        $("prod-titulo").textContent = "Producto no encontrado.";
        return;
    }
    try {
        const encontrado = await buscarProducto(id);
        if (!encontrado) {
            quitarSkeleton();
            $("prod-titulo").textContent = "El producto no existe o ya no está disponible.";
            return;
        }
        const p = normalizarProducto(encontrado.docId, encontrado.data);
        pintarProducto(p);
        if (p.categoria) cargarRelacionados(p);
    } catch (error) {
        console.error("Error obteniendo el producto:", error);
        $("prod-titulo").textContent = "Error de conexión. Intenta recargar la página.";
    }
}

iniciar();
