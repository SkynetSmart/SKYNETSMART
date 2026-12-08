// Navegación, búsqueda y catálogo viven en catalogo.js (módulo).
// Aquí quedan el carrusel publicitario, el menú horizontal y el chatbot.

const numeroWhatsApp = "593988024097";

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

// ==========================================
// LÓGICA BÁSICA DEL CHATBOT
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    const btnAbrirChat = document.getElementById('btn-abrir-chat');
    const btnCerrarChat = document.getElementById('btn-cerrar-chat');
    const ventanaChat = document.getElementById('skynet-chatbot');

    if (btnAbrirChat && btnCerrarChat && ventanaChat) {
        btnAbrirChat.addEventListener('click', () => {
            ventanaChat.style.display = 'flex';
            btnAbrirChat.style.display = 'none';
        });

        btnCerrarChat.addEventListener('click', () => {
            ventanaChat.style.display = 'none';
            btnAbrirChat.style.display = 'flex';
        });
    }
});

// ==========================================
// LÓGICA DEL MENÚ PRINCIPAL DEL CHATBOT
// ==========================================

function procesarOpcion(opcion) {
    const areaMensajes = document.getElementById('chatbot-mensajes');
    const areaOpciones = document.getElementById('chatbot-opciones');

    if (opcion === 'catalogo') {
        areaMensajes.innerHTML += `
            <div class="mensaje-bot">
                <p>¡Perfecto! Usa la barra de búsqueda (o presiona la tecla "/"), elige una categoría del menú o toca el logo de una marca. Agrega lo que te guste al carrito y envíanos tu pedido por WhatsApp.</p>
            </div>
        `;
    }
    else if (opcion === 'servicios') {
        areaMensajes.innerHTML += `
            <div class="mensaje-bot">
                <p>Contamos con 4 áreas de especialidad técnica. Te he llevado a nuestra sección de servicios. ¡Haz clic en el banner del servicio que necesites para detallar tu problema!</p>
            </div>
        `;

        if (typeof mostrarSeccion === 'function') {
            mostrarSeccion('Servicios');
        }

        setTimeout(() => {
            const seccionServicios = document.getElementById('Servicios');
            if (seccionServicios) {
                seccionServicios.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }, 150);
    }
    else if (opcion === 'info') {
        areaMensajes.innerHTML += `
            <div class="mensaje-bot">
                <p>📍 <strong>Ubicación:</strong> Manuel Vega 7-32, Cuenca.<br>
                📦 <strong>Envíos:</strong> A nivel nacional por Servientrega.<br>
                💳 <strong>Pagos:</strong> Efectivo, transferencias y tarjetas de crédito.</p>
            </div>
        `;
    }
    else if (opcion === 'asesor') {
        areaMensajes.innerHTML += `
            <div class="mensaje-bot">
                <p>Te comunicaré con nuestro equipo. Por favor, escribe tu consulta abajo para que el asesor pueda ayudarte más rápido:</p>
            </div>
        `;
        areaOpciones.innerHTML = `
            <textarea id="input-general" placeholder="Escribe tu consulta aquí..." class="chat-textarea"></textarea>
            <button class="btn-opcion-chat btn-chat-principal" onclick="enviarWhatsAppGeneral()">
                Ir a WhatsApp
            </button>
            <button class="btn-opcion-chat btn-chat-volver" onclick="volverAlMenuPrincipal()">
                ← Volver al inicio
            </button>
        `;
    }

    areaMensajes.scrollTop = areaMensajes.scrollHeight;
}

function enviarWhatsAppGeneral() {
    const inputGeneral = document.getElementById('input-general').value;

    if (inputGeneral.trim() === "") {
        alert("Por favor, escribe un breve mensaje antes de ir a WhatsApp.");
        return;
    }

    const mensajeFinal = `Hola Skynet Smart, tengo una consulta:\n\n"${inputGeneral}"`;
    window.open(`https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(mensajeFinal)}`, '_blank');

    volverAlMenuPrincipal();
}

// ==========================================
// LÓGICA AVANZADA DEL CHATBOT Y SERVICIOS
// ==========================================

const flujosServicio = {
    mantenimiento: {
        titulo: "🛠️ Mantenimiento y Reparación",
        mensajeBot: "¡Hola! Para ayudarte con el mantenimiento o reparación, cuéntanos: ¿Qué equipo tienes (marca/modelo) y cuál es el problema principal?",
        textoWhatsApp: "Hola Skynet Smart, necesito ayuda con el Mantenimiento/Reparación de mi equipo. Te detallo el problema:"
    },
    upgrades: {
        titulo: "🚀 Repotenciación de Equipos",
        mensajeBot: "¡Excelente decisión! Para cotizar el upgrade adecuado, dinos: ¿Qué computadora tienes y qué buscas mejorar (más velocidad, espacio, etc.)?",
        textoWhatsApp: "Hola Skynet Smart, me interesa repotenciar mi equipo. Esta es la información:"
    },
    redes: {
        titulo: "📹 Cámaras y Redes",
        mensajeBot: "¡Perfecto! Para proyectos de seguridad o redes necesitamos algunos detalles. ¿Es para hogar o empresa? Cuéntanos un poco de lo que necesitas.",
        textoWhatsApp: "Hola Skynet Smart, requiero cotizar un proyecto de Cámaras/Redes. Te cuento los detalles:"
    },
    empresas: {
        titulo: "🏢 Asesoría Corporativa",
        mensajeBot: "¡Un gusto saludarte! Para darte la mejor asesoría IT, por favor indícanos el nombre de tu empresa y el requerimiento principal.",
        textoWhatsApp: "Hola Skynet Smart, me contacto por sus servicios de Asesoría Corporativa. El requerimiento es el siguiente:"
    }
};

let flujoActual = null;

function abrirChatServicio(tipoServicio) {
    const ventanaChat = document.getElementById('skynet-chatbot');
    const btnAbrirChat = document.getElementById('btn-abrir-chat');
    const areaMensajes = document.getElementById('chatbot-mensajes');
    const areaOpciones = document.getElementById('chatbot-opciones');

    ventanaChat.style.display = 'flex';
    btnAbrirChat.style.display = 'none';

    const flujo = flujosServicio[tipoServicio];
    flujoActual = tipoServicio;

    areaMensajes.innerHTML = `
        <div class="mensaje-bot">
            <p>${flujo.mensajeBot}</p>
        </div>
    `;

    areaOpciones.innerHTML = `
        <textarea id="input-problema" placeholder="Escribe aquí los detalles (marca, modelo, problema)..." class="chat-textarea"></textarea>
        <button class="btn-opcion-chat btn-chat-principal" onclick="enviarWhatsAppServicio()">
            Enviar a WhatsApp
        </button>
        <button class="btn-opcion-chat btn-chat-volver" onclick="volverAlMenuPrincipal()">
            ← Volver al inicio
        </button>
    `;

    areaMensajes.scrollTop = areaMensajes.scrollHeight;
}

function enviarWhatsAppServicio() {
    const inputProblema = document.getElementById('input-problema').value;

    if (inputProblema.trim() === "") {
        alert("Por favor, escribe un pequeño detalle de tu requerimiento antes de continuar.");
        return;
    }

    const flujo = flujosServicio[flujoActual];
    const mensajeFinal = `${flujo.textoWhatsApp}\n\n"${inputProblema}"`;
    window.open(`https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(mensajeFinal)}`, '_blank');

    volverAlMenuPrincipal();
}

function volverAlMenuPrincipal() {
    const areaMensajes = document.getElementById('chatbot-mensajes');
    const areaOpciones = document.getElementById('chatbot-opciones');
    flujoActual = null;

    areaMensajes.innerHTML = `
        <div class="mensaje-bot">
            <p>¡Hola! Soy el asistente virtual de Skynet Smart. ¿En qué te puedo ayudar hoy?</p>
        </div>
    `;

    areaOpciones.innerHTML = `
        <button class="btn-opcion-chat" onclick="procesarOpcion('catalogo')">💻 Busco equipos o partes</button>
        <button class="btn-opcion-chat" onclick="procesarOpcion('servicios')">🛠️ Soporte o servicios</button>
        <button class="btn-opcion-chat" onclick="procesarOpcion('info')">📍 Ubicación y envíos</button>
        <button class="btn-opcion-chat" onclick="procesarOpcion('asesor')">💬 Hablar con un asesor</button>
    `;
}

document.addEventListener('DOMContentLoaded', () => {
    const reproductor = document.getElementById('reproductor-promo');

    const listaVideos = [
        "IMAGENES/imagenes publicidad/tecladomsi.mp4",
        "IMAGENES/imagenes publicidad/hpvideo.mp4",
        "IMAGENES/imagenes publicidad/publicidadvideolaptopopen.mp4",
        "IMAGENES/imagenes publicidad/publicidadvideocelulares.mp4",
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
