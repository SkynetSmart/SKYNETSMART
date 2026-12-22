// Botón de la mascota, en todas las páginas. El asistente (JS/asistente.js y CSS/asistente.css)
// se descarga recién cuando el cliente lo abre, así no le pesa a la carga de la página.
// Los botones con data-asistente-servicio="mantenimiento|upgrades|redes|empresas" lo abren en ese servicio.

import { urlWhatsApp } from "./config.js";

// Subir este número al cambiar JS/asistente.js o CSS/asistente.css, para que el navegador no use la copia vieja
const VERSION = "3";
const CLAVE_SALUDO = "skynet_asistente_saludo";
const ESPERA_SALUDO = 20000;
const DURA_SALUDO = 12000;
const ESCRITORIO = matchMedia("(min-width: 769px)");

let modulo = null;
function cargar() {
    if (!modulo) {
        const css = document.createElement("link");
        css.rel = "stylesheet";
        css.href = new URL(`../CSS/asistente.css?v=${VERSION}`, import.meta.url).href;
        const cssListo = new Promise((listo) => {
            css.onload = css.onerror = listo;
        });
        document.head.append(css);
        modulo = Promise.all([import(`./asistente.js?v=${VERSION}`), cssListo]).then(([m]) => m);
        modulo.catch(() => {
            modulo = null;
            css.remove();
        });
    }
    return modulo;
}

const boton = document.createElement("button");
boton.type = "button";
boton.className = "asis-boton";
boton.setAttribute("aria-label", "Abrir a Litto, el asistente de compras");
boton.setAttribute("aria-expanded", "false");
boton.innerHTML = `<img src="${new URL("../IMAGENES/mascota/cara.webp", import.meta.url).href}" alt="" width="56" height="56" decoding="async">`;
document.body.append(boton);

async function abrirAsistente(opciones) {
    quitarSaludo();
    boton.setAttribute("aria-busy", "true");
    try {
        (await cargar()).abrir(opciones);
    } catch {
        // Sin conexión o error al descargar: el cliente igual puede escribir por WhatsApp
        window.open(urlWhatsApp("Hola Skynet Smart, quiero información"), "_blank", "noopener");
    } finally {
        boton.removeAttribute("aria-busy");
    }
}

boton.addEventListener("click", () => abrirAsistente({ origen: "boton" }));
// Con el mouse encima ya se descarga, para que abra al instante
boton.addEventListener("pointerenter", () => cargar()?.catch(() => {}), { once: true });

document.addEventListener("click", (e) => {
    const servicio = e.target.closest("[data-asistente-servicio]");
    if (!servicio) return;
    e.preventDefault();
    abrirAsistente({ origen: "servicio", servicio: servicio.dataset.asistenteServicio });
});

// ---------- Saludo: una vez por visita, en fichas de producto y categorías ----------

function leerSesion(clave) {
    try {
        return sessionStorage.getItem(clave);
    } catch {
        return "1"; // sin almacenamiento: no se saluda, para no repetirlo en cada página
    }
}

function marcarSesion(clave) {
    try {
        sessionStorage.setItem(clave, "1");
    } catch {
        /* modo privado estricto */
    }
}

let saludo = null;

function quitarSaludo() {
    saludo?.remove();
    saludo = null;
    boton.querySelector(".asis-punto")?.remove();
}

function mostrarSaludo() {
    const enProducto = document.body.classList.contains("pagina-producto");
    const enCategoria = Boolean(document.documentElement.dataset.categoria) || location.hash.startsWith("#/c/");
    if (!enProducto && !enCategoria) return;
    if (leerSesion(CLAVE_SALUDO) || document.hidden || boton.getAttribute("aria-expanded") === "true") return;
    if (document.querySelector(".carrito-panel.abierto")) return;
    marcarSesion(CLAVE_SALUDO);

    // En el celular, solo un punto en el botón: un globo taparía la página
    if (!ESCRITORIO.matches) {
        boton.insertAdjacentHTML("beforeend", '<span class="asis-punto" aria-hidden="true"></span>');
        return;
    }
    saludo = document.createElement("div");
    saludo.className = "asis-saludo";
    saludo.innerHTML = `<button type="button" class="asis-saludo-texto">${enProducto ? "Soy Litto. ¿Tiene dudas sobre este producto?" : "Soy Litto. ¿Le ayudo a elegir?"}</button><button type="button" class="asis-saludo-cerrar" aria-label="Cerrar el saludo"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>`;
    saludo.querySelector(".asis-saludo-texto").addEventListener("click", () => abrirAsistente({ origen: "saludo" }));
    saludo.querySelector(".asis-saludo-cerrar").addEventListener("click", quitarSaludo);
    document.body.append(saludo);
    setTimeout(quitarSaludo, DURA_SALUDO);
}

setTimeout(mostrarSaludo, ESPERA_SALUDO);
