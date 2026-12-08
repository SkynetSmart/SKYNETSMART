// Cabecera compacta al bajar (solo escritorio).
// Histéresis: se compacta pasados 140 px y se expande al volver por debajo de 60 px,
// para que no "parpadee" justo en el límite.
// La cabecera es sticky (ocupa espacio en el flujo): al cambiar de alto, el contenido
// saltaría ~70 px. Se mide ese salto y se compensa con el scroll para que nada se mueva.
const cabecera = document.querySelector(".titulo");
const referencia = document.querySelector("main") || document.body;
const escritorio = window.matchMedia("(min-width: 769px)");
let pendiente = false;

function fijar(compacta, compensar = true) {
    if (!cabecera || cabecera.classList.contains("cabecera-compacta") === compacta) return;
    const antes = referencia.getBoundingClientRect().top;
    cabecera.classList.toggle("cabecera-compacta", compacta);
    const salto = referencia.getBoundingClientRect().top - antes;
    if (compensar && salto) window.scrollBy({ top: salto, behavior: "instant" });
}

// Mientras dura un salto programado (scroll suave) no se toca la cabecera.
let saltoHasta = 0;

function actualizar() {
    pendiente = false;
    if (performance.now() < saltoHasta) return;
    if (!escritorio.matches) {
        fijar(false, false);
        return;
    }
    const y = window.scrollY;
    if (y > 140) fijar(true);
    // Arriba del todo no se compensa: la página debe quedar en su inicio real.
    else if (y < 60) fijar(false, y > 0);
}

// Antes de un salto programado a una sección lejana: compactar primero,
// así el navegador calcula el destino con la cabecera ya en su alto final.
export function prepararSalto() {
    if (!escritorio.matches) return;
    fijar(true, false);
    saltoHasta = performance.now() + 1500;
}

window.addEventListener("scrollend", () => {
    if (saltoHasta) {
        saltoHasta = 0;
        actualizar();
    }
});

// Una View Transition abortada (página lenta, otra navegación encima) no es un error:
// la navegación ocurre igual, solo sin animación. Se evita el rechazo sin manejar en consola.
export function silenciarTransicion(vt) {
    if (!vt) return;
    [vt.ready, vt.finished, vt.updateCallbackDone].forEach((p) => p?.catch(() => {}));
}
window.addEventListener("pageswap", (e) => silenciarTransicion(e.viewTransition));

window.addEventListener(
    "scroll",
    () => {
        if (!pendiente) {
            pendiente = true;
            requestAnimationFrame(actualizar);
        }
    },
    { passive: true }
);
escritorio.addEventListener("change", actualizar);
actualizar();
