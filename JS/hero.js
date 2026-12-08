// Momento de entrada del inicio: cuando llegan los destacados, una señal sale del
// cerebro (pad de origen, a la izquierda de la vitrina), recorre la traza común
// y enciende cada tarjeta al pasar por su conexión. Ocurre una sola vez por carga.
const menosMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)");
const conTraza = window.matchMedia("(min-width: 1025px)");

// Se espera a que el cerebro termine de encenderse (animación CSS de ~1,6 s)
const FIN_ENCENDIDO = 1650;
const DURACION = 1300;
const BRILLO_TARJETA = 650;

let hecho = false;

const tarjetasDe = (vitrina) => [...vitrina.querySelectorAll(":scope > .tp:not(.tp-skeleton)")].slice(0, 3);

export function encenderVitrina(vitrina) {
    if (hecho || !vitrina || !tarjetasDe(vitrina).length) return;
    hecho = true;
    // Sin animación posible o sin la traza a la vista: no se hace nada (todo queda en reposo).
    if (menosMovimiento.matches || !conTraza.matches || !vitrina.animate) return;
    const pantalla = document.getElementById("pantallaInicio");
    if (pantalla?.hidden) return;
    const caja = vitrina.getBoundingClientRect();
    if (caja.bottom < 0 || caja.top > window.innerHeight) return;

    const espera = Math.max(0, FIN_ENCENDIDO - performance.now());
    setTimeout(() => recorrer(vitrina), espera);
}

function recorrer(vitrina) {
    // Se buscan de nuevo: la vitrina pudo repintarse durante la espera.
    const tarjetas = tarjetasDe(vitrina);
    if (!tarjetas.length || document.getElementById("pantallaInicio")?.hidden) return;
    const caja = vitrina.getBoundingClientRect();
    const inicio = -40; // centro del pad de origen, relativo a la vitrina
    const centros = tarjetas.map((t) => {
        const r = t.getBoundingClientRect();
        return r.left + r.width / 2 - caja.left;
    });
    const fin = centros[centros.length - 1];
    const recorrido = fin - inicio;

    const punto = document.createElement("span");
    punto.className = "vitrina-pulso";
    punto.setAttribute("aria-hidden", "true");
    vitrina.append(punto);
    vitrina.classList.add("vitrina-pulso-activo");

    const anim = punto.animate(
        [
            { transform: "translateX(0)", opacity: 0 },
            { opacity: 1, offset: 0.08 },
            { opacity: 1, offset: 0.92 },
            { transform: `translateX(${recorrido}px)`, opacity: 0 },
        ],
        { duration: DURACION, easing: "cubic-bezier(0.4, 0, 0.25, 1)" }
    );

    // Cada tarjeta se enciende cuando la señal pasa por su conexión.
    // Con la curva de arriba el avance no es lineal: se aproxima midiendo
    // el progreso real en cada cuadro.
    const pendientes = tarjetas.map((t, i) => ({ t, x: centros[i] - inicio }));
    const seguir = () => {
        const progreso = anim.effect.getComputedTiming().progress;
        if (progreso == null) return;
        const x = progreso * recorrido;
        while (pendientes.length && pendientes[0].x <= x + 2) {
            const { t } = pendientes.shift();
            t.classList.add("tp-encendida");
            setTimeout(() => t.classList.remove("tp-encendida"), BRILLO_TARJETA);
        }
        if (pendientes.length) requestAnimationFrame(seguir);
    };
    requestAnimationFrame(seguir);

    const limpiar = () => {
        punto.remove();
        vitrina.classList.remove("vitrina-pulso-activo");
        pendientes.splice(0).forEach(({ t }) => {
            t.classList.add("tp-encendida");
            setTimeout(() => t.classList.remove("tp-encendida"), BRILLO_TARJETA);
        });
    };
    anim.finished.then(limpiar, limpiar);
}
