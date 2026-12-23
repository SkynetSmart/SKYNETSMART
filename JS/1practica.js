// Navegación, búsqueda y catálogo viven en catalogo.js (módulo); el asistente, en asistente-lanzador.js.
// Aquí quedan el carrusel publicitario, el menú horizontal y el video promocional.

//carrusel
const carrusel = document.getElementById('publicidadInner');
const imagenesOriginales = carrusel.children;
const totalOriginales = imagenesOriginales.length;
let index = 0;
let autoavance;

// 1. Clonar la primera imagen y añadirla al final
const primeraClonada = imagenesOriginales[0].cloneNode(true);
primeraClonada.removeAttribute('fetchpriority');
primeraClonada.setAttribute('loading', 'lazy');
carrusel.appendChild(primeraClonada);

const moverCarrusel = (conAnimacion = true) => {
    const anchoExacto = carrusel.children[0].clientWidth;
    carrusel.style.transition = conAnimacion ? "transform 0.8s ease" : "none";
    carrusel.style.transform = `translateX(-${index * anchoExacto}px)`;
};

const siguiente = () => {
    index++;
    moverCarrusel(true);

    // Si llegamos al clon (al final), saltamos al inicio real sin que se note
    if (index === totalOriginales) {
        setTimeout(() => {
            index = 0;
            moverCarrusel(false);
        }, 800);
    }
};

const anterior = () => {
    if (index === 0) {
        index = totalOriginales;
        moverCarrusel(false);
        setTimeout(() => {
            index = totalOriginales - 1;
            moverCarrusel(true);
        }, 10);
    } else {
        index--;
        moverCarrusel(true);
    }
};

// Movimiento automático: se detiene si el usuario lo pausa, si pide menos
// movimiento en su sistema, o mientras el mouse/foco/dedo está sobre el carrusel.
const menosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
const cajaCarrusel = document.getElementById('carruselPromo');
const btnPausaCarrusel = document.getElementById('btnPausaCarrusel');
let pausadoPorUsuario = menosMovimiento.matches;
let interaccionando = false;

function marcarBotonPausa(boton, pausado, nombre) {
    if (!boton) return;
    boton.setAttribute('aria-pressed', String(pausado));
    boton.setAttribute('aria-label', `${pausado ? 'Reanudar' : 'Pausar'} ${nombre}`);
    boton.classList.toggle('pausado', pausado);
}

const iniciarTemporizador = () => {
    clearInterval(autoavance);
    if (pausadoPorUsuario || interaccionando) return;
    autoavance = setInterval(siguiente, 4000);
};

document.getElementById('btnSiguiente').addEventListener('click', () => {
    siguiente();
    iniciarTemporizador();
});

document.getElementById('btnAnterior').addEventListener('click', () => {
    anterior();
    iniciarTemporizador();
});

if (btnPausaCarrusel) {
    btnPausaCarrusel.addEventListener('click', () => {
        pausadoPorUsuario = !pausadoPorUsuario;
        marcarBotonPausa(btnPausaCarrusel, pausadoPorUsuario, 'carrusel');
        iniciarTemporizador();
    });
}

if (cajaCarrusel) {
    const detener = () => { interaccionando = true; clearInterval(autoavance); };
    const reanudar = () => { interaccionando = false; iniciarTemporizador(); };
    cajaCarrusel.addEventListener('mouseenter', detener);
    cajaCarrusel.addEventListener('mouseleave', reanudar);
    cajaCarrusel.addEventListener('focusin', detener);
    cajaCarrusel.addEventListener('focusout', (e) => {
        if (!cajaCarrusel.contains(e.relatedTarget)) reanudar();
    });
    cajaCarrusel.addEventListener('touchstart', detener, { passive: true });
}

marcarBotonPausa(btnPausaCarrusel, pausadoPorUsuario, 'carrusel');
iniciarTemporizador();

// HABILITAR SCROLL HORIZONTAL EN EL MENÚ PRINCIPAL
const carruselPrincipal = document.querySelector('.carrusel');

if (carruselPrincipal) {
    carruselPrincipal.addEventListener('wheel', function(e) {
        // Respeta el panel táctil de la laptop
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
            return;
        }
        // Sin desbordamiento no hay nada que desplazar: deja bajar la página
        if (carruselPrincipal.scrollWidth <= carruselPrincipal.clientWidth) {
            return;
        }
        e.preventDefault();
        carruselPrincipal.scrollLeft += (e.deltaY * 0.4);
    }, { passive: false });
}

document.addEventListener('DOMContentLoaded', () => {
    const reproductor = document.getElementById('reproductor-promo');

    const listaVideos = [
        "IMAGENES/imagenes publicidad/armado-pc-gamer.mp4", // el primero debe ser el mismo de index.html
        "IMAGENES/imagenes publicidad/rollos-termicos-68m.mp4",
        "IMAGENES/imagenes publicidad/audifonos-xtech.mp4",
        "IMAGENES/imagenes publicidad/tecladomsi.mp4",
        "IMAGENES/imagenes publicidad/publicidadosmo.mp4",
    ];

    let indiceActual = 0;
    const btnPausaVideo = document.getElementById('btnPausaVideo');
    let videoPausado = menosMovimiento.matches;

    if (videoPausado) {
        reproductor.removeAttribute('autoplay');
        reproductor.pause();
    }
    marcarBotonPausa(btnPausaVideo, videoPausado, 'video');

    if (btnPausaVideo) {
        btnPausaVideo.addEventListener('click', () => {
            videoPausado = !videoPausado;
            if (videoPausado) reproductor.pause();
            else reproductor.play().catch(() => {});
            marcarBotonPausa(btnPausaVideo, videoPausado, 'video');
        });
    }

    reproductor.addEventListener('ended', () => {
        indiceActual = (indiceActual + 1) % listaVideos.length;
        reproductor.src = listaVideos[indiceActual];
        if (!videoPausado) reproductor.play().catch(() => {});
    });
});
