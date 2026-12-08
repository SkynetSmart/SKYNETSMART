// La señal: al agregar al carrito, un punto verde recorre una traza de placa
// (un tramo recto y uno a 45°) desde el botón hasta el carrito visible.
// Si el pedido supera el stock, la señal viaja en ámbar.
// Con movimiento reducido (o sin carrito a la vista) no hay recorrido: solo se enciende el carrito.

const SVG = "http://www.w3.org/2000/svg";
const DURACION = 450;
const menosMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)");

function centro(el) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, r };
}

function carritoVisible() {
    for (const boton of document.querySelectorAll("[data-abrir-carrito]")) {
        const objetivo = boton.querySelector(".icono-con-contador") || boton;
        const { r } = centro(objetivo);
        const visible =
            r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < window.innerHeight && r.left < window.innerWidth;
        if (visible && getComputedStyle(boton).visibility !== "hidden") return { boton, objetivo };
    }
    return null;
}

// Ruta de placa: primero recto por el eje más largo y luego a 45° hasta el destino.
function ruta(a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const diagonal = Math.min(Math.abs(dx), Math.abs(dy));
    const codo =
        Math.abs(dx) > Math.abs(dy)
            ? { x: a.x + Math.sign(dx) * (Math.abs(dx) - diagonal), y: a.y }
            : { x: a.x, y: a.y + Math.sign(dy) * (Math.abs(dy) - diagonal) };
    const recto = Math.hypot(codo.x - a.x, codo.y - a.y);
    const total = recto + diagonal * Math.SQRT2;
    return { codo, total, fraccionCodo: total ? recto / total : 0 };
}

function encender(boton, alerta) {
    boton.classList.remove("carrito-encendido", "carrito-alerta");
    void boton.offsetWidth;
    boton.classList.add("carrito-encendido");
    if (alerta) boton.classList.add("carrito-alerta");
    setTimeout(() => boton.classList.remove("carrito-encendido", "carrito-alerta"), 700);
}

/**
 * Lanza la señal desde `origen` hasta el carrito. Devuelve una promesa que se
 * resuelve cuando la señal llega (o de inmediato si no hay recorrido).
 */
export function enviarSenal(origen, { alerta = false } = {}) {
    const destino = carritoVisible();
    if (!destino) return Promise.resolve();
    if (!origen || menosMovimiento.matches || typeof Element.prototype.animate !== "function") {
        encender(destino.boton, alerta);
        return Promise.resolve();
    }

    const a = centro(origen);
    const b = centro(destino.objetivo);
    const { codo, total, fraccionCodo } = ruta(a, b);
    const clase = alerta ? "senal senal-alerta" : "senal";

    const svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("class", clase);
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = `
        <polyline points="${a.x},${a.y} ${codo.x},${codo.y} ${b.x},${b.y}" pathLength="${total}"
            stroke-dasharray="${total}" stroke-dashoffset="${total}"></polyline>
        <circle class="senal-pad" cx="${a.x}" cy="${a.y}" r="5"></circle>`;
    const punto = document.createElement("div");
    punto.className = alerta ? "senal-punto senal-alerta" : "senal-punto";
    document.body.append(svg, punto);

    const curva = "cubic-bezier(0.5, 0, 0.2, 1)";
    const trazo = svg.querySelector("polyline");
    trazo.animate([{ strokeDashoffset: total }, { strokeDashoffset: 0 }], { duration: DURACION, easing: curva, fill: "forwards" });

    const pos = (p) => `translate(${p.x}px, ${p.y}px)`;
    const viaje = punto.animate(
        [
            { transform: `${pos(a)} scale(0.6)`, offset: 0 },
            { transform: `${pos(codo)} scale(1)`, offset: fraccionCodo },
            { transform: `${pos(b)} scale(1)`, offset: 1 },
        ],
        { duration: DURACION, easing: curva, fill: "forwards" }
    );

    return viaje.finished
        .catch(() => {})
        .then(() => {
            encender(destino.boton, alerta);
            punto.remove();
            svg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: "forwards" }).finished.finally(() => svg.remove());
        });
}
