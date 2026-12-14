// Calculadora "¿Qué UPS necesito?" (página /calculadora-ups/, ver JS/paginas.js).
//
// El cliente marca sus equipos; se suma el consumo y se recomiendan los UPS del catálogo cuyos
// watts cubren esa carga con margen. Los consumos son típicos y redondeados hacia arriba.
// Capacidad de cada UPS: del título ("1500VA / 840W"). Si el título no trae los watts, se usa la
// mitad de los VA, que es lo que entregan los UPS de oficina más sencillos.

import { cargarProductos } from "./datos.js";
import { escapeHtml, urlWhatsApp } from "./config.js";
import { normalizarProducto, renderTarjeta } from "./tarjeta.js";
import { evento } from "./analitica.js";

const EQUIPOS = [
    { id: "pc", nombre: "Computadora de escritorio de oficina", w: 150 },
    { id: "pc-gamer", nombre: "Computadora gamer o de diseño", w: 450 },
    { id: "laptop", nombre: "Laptop", w: 65 },
    { id: "monitor", nombre: "Monitor de hasta 24 pulgadas", w: 25 },
    { id: "monitor-grande", nombre: "Monitor de 27 pulgadas o más", w: 45 },
    { id: "router", nombre: "Router, módem o equipo de internet", w: 15 },
    { id: "switch", nombre: "Switch de red", w: 20 },
    { id: "dvr", nombre: "Grabador de cámaras (DVR o NVR)", w: 40 },
    { id: "camara", nombre: "Cámara de seguridad", w: 6 },
    { id: "impresora", nombre: "Impresora de tinta", w: 20 },
    { id: "pos", nombre: "Impresora de tickets (térmica)", w: 40 },
    { id: "tv", nombre: "Televisor de hasta 55 pulgadas", w: 110 },
    { id: "consola", nombre: "Consola de videojuegos", w: 200 },
    { id: "servidor", nombre: "Servidor pequeño", w: 300 },
];

// Margen sobre el consumo: 30 % para guardar y apagar; el doble para más tiempo con batería
// (el UPS trabaja a la mitad de su capacidad). Mismo 30 % que la pregunta de JS/categorias.js.
const RESPALDO = {
    corto: { factor: 1.3, texto: "Guardar y apagar (5 a 10 minutos)" },
    largo: { factor: 2, texto: "Seguir trabajando más tiempo" },
};
const FACTOR_POTENCIA = 0.6; // VA mínimos = watts / 0,6
const MAX_CANTIDAD = 20;

const contenedor = document.querySelector('[data-herramienta="calculadora-ups"]');
const cantidades = Object.fromEntries(EQUIPOS.map((e) => [e.id, 0]));
let otro = { nombre: "", w: 0, cantidad: 0 };
let respaldo = "corto";
let upsCatalogo = null; // null: cargando; []: sin datos

// ---------- catálogo ----------

export function capacidadUps(titulo) {
    const t = String(titulo || "");
    if (!/\bups\b/i.test(t) || /bater[ií]a|cargador/i.test(t)) return null;
    const va = Number(t.match(/(\d{3,5})\s*VA\b/i)?.[1]) || 0;
    const w = Number(t.match(/(\d{3,5})\s*W\b/i)?.[1]) || 0;
    if (!va && !w) return null;
    return { va: va || Math.round(w / FACTOR_POTENCIA), w: w || Math.round(va / 2), wEstimado: !w };
}

async function cargarUps() {
    try {
        const entradas = await cargarProductos();
        upsCatalogo = entradas
            .map((e) => normalizarProducto(e.docId, e.data))
            .map((p) => ({ p, cap: capacidadUps(p.titulo) }))
            .filter((u) => u.cap && u.p.precio > 0)
            .sort((a, b) => a.cap.w - b.cap.w || a.p.precio - b.p.precio);
    } catch {
        upsCatalogo = [];
    }
    pintarResultado();
}

// ---------- cálculo ----------

function lineas() {
    const lista = EQUIPOS.filter((e) => cantidades[e.id] > 0).map((e) => ({ nombre: e.nombre, cantidad: cantidades[e.id], w: e.w }));
    if (otro.cantidad > 0 && otro.w > 0) lista.push({ nombre: otro.nombre.trim() || "Otro equipo", cantidad: otro.cantidad, w: otro.w });
    return lista;
}

function calcular() {
    const lista = lineas();
    const consumo = lista.reduce((s, l) => s + l.w * l.cantidad, 0);
    const wMinimo = Math.ceil((consumo * RESPALDO[respaldo].factor) / 10) * 10;
    const vaMinimo = Math.ceil(wMinimo / FACTOR_POTENCIA / 50) * 50;
    return { lista, consumo, wMinimo, vaMinimo };
}

// Los 3 UPS más chicos que cubren la carga: primero los que se pueden comprar ya.
function recomendados(wMinimo) {
    if (!upsCatalogo) return [];
    const sirven = upsCatalogo.filter((u) => u.cap.w >= wMinimo);
    const disponibles = sirven.filter((u) => !u.p.agotado);
    return (disponibles.length ? disponibles : sirven).slice(0, 3);
}

// ---------- interfaz ----------

function filaEquipo(e) {
    return `
        <li class="cu-equipo">
            <span class="cu-nombre">${escapeHtml(e.nombre)}<small>unos ${e.w} W</small></span>
            ${selectorCantidad(e.id, e.nombre)}
        </li>`;
}

function selectorCantidad(id, nombre) {
    return `
            <span class="cu-cantidad" role="group" aria-label="${escapeHtml(nombre)}">
                <button type="button" data-restar="${id}" aria-label="Quitar uno">−</button>
                <output data-cantidad="${id}" aria-live="polite">0</output>
                <button type="button" data-sumar="${id}" aria-label="Agregar uno">+</button>
            </span>`;
}

function pintarBase() {
    contenedor.innerHTML = `
    <div class="cu">
        <section class="cu-equipos" aria-labelledby="cu-titulo-equipos">
            <h2 id="cu-titulo-equipos">Sus equipos</h2>
            <ul>${EQUIPOS.map(filaEquipo).join("")}
                <li class="cu-equipo cu-otro">
                    <span class="cu-nombre">
                        <label for="cu-otro-nombre">Otro equipo</label>
                        <span class="cu-otro-campos">
                            <input id="cu-otro-nombre" type="text" placeholder="Nombre" maxlength="40" autocomplete="off">
                            <input id="cu-otro-w" type="number" inputmode="numeric" min="0" max="3000" step="5" placeholder="Watts" aria-label="Consumo en watts">
                        </span>
                    </span>
                    ${selectorCantidad("otro", "Otro equipo")}
                </li>
            </ul>
            <a class="cu-mini" href="#cu-titulo-resultado" hidden></a>
            <p class="cu-nota">No conecte al UPS impresoras láser, refrigeradoras, microondas ni herramientas con motor: consumen mucho al arrancar y lo sobrecargan.</p>
        </section>
        <aside class="cu-resultado" aria-labelledby="cu-titulo-resultado">
            <h2 id="cu-titulo-resultado">Su UPS</h2>
            <fieldset class="cu-respaldo">
                <legend>Cuando se va la luz, quiero…</legend>
                ${Object.entries(RESPALDO)
                    .map(([clave, r]) => `<label><input type="radio" name="cu-respaldo" value="${clave}"${clave === respaldo ? " checked" : ""}> ${r.texto}</label>`)
                    .join("")}
            </fieldset>
            <div class="cu-cifras" aria-live="polite"></div>
            <a class="btn btn-wa cu-wa" target="_blank" rel="noopener" href="#">Enviar mi lista por WhatsApp</a>
        </aside>
    </div>
    <section class="cu-modelos" aria-labelledby="cu-titulo-modelos">
        <h2 id="cu-titulo-modelos">UPS que le sirven</h2>
        <div class="cu-modelos-lista"></div>
    </section>`;
}

function pintarResultado() {
    const { consumo, wMinimo, vaMinimo } = calcular();
    for (const e of EQUIPOS) contenedor.querySelector(`[data-cantidad="${e.id}"]`).textContent = cantidades[e.id];
    contenedor.querySelector('[data-cantidad="otro"]').textContent = otro.cantidad;

    // Resumen fijo en el celular, donde el panel queda debajo de la lista
    const mini = contenedor.querySelector(".cu-mini");
    mini.hidden = !consumo;
    if (consumo) mini.innerHTML = `<span>${consumo.toLocaleString("es-EC")} W en total</span><strong>UPS de ${vaMinimo.toLocaleString("es-EC")} VA o más</strong><span class="cu-mini-ver">Ver modelos</span>`;

    const cifras = contenedor.querySelector(".cu-cifras");
    const modelos = contenedor.querySelector(".cu-modelos-lista");
    const wa = contenedor.querySelector(".cu-wa");
    wa.href = urlWhatsApp(mensaje());

    if (!consumo) {
        cifras.innerHTML = `<p class="cu-vacio">Agregue sus equipos con el botón + y aquí verá la capacidad que necesita.</p>`;
        modelos.innerHTML = `<p class="cu-vacio">Cuando agregue equipos, aquí aparecen los UPS de la tienda que le sirven.</p>`;
        return;
    }

    const maximo = upsCatalogo?.length ? upsCatalogo[upsCatalogo.length - 1].cap.w : 0;
    // Medidor: consumo frente a la capacidad mínima recomendada
    const carga = Math.min(100, Math.round((consumo / wMinimo) * 100));
    cifras.innerHTML = `
        <dl>
            <div><dt>Consumo de sus equipos</dt><dd>${consumo.toLocaleString("es-EC")} W</dd></div>
            <div class="cu-minimo"><dt>UPS de al menos</dt><dd>${vaMinimo.toLocaleString("es-EC")} VA <span>/ ${wMinimo.toLocaleString("es-EC")} W</span></dd></div>
        </dl>
        <div class="cu-medidor" role="img" aria-label="Sus equipos usarían el ${carga} % del UPS recomendado">
            <span style="inline-size:${carga}%"></span>
        </div>
        <p class="cu-medidor-texto">Sus equipos usarían el ${carga} % del UPS. El resto es el margen para que dure y no se sobrecargue.</p>`;

    if (!upsCatalogo) {
        modelos.innerHTML = `<p class="cu-vacio">Buscando los UPS de la tienda…</p>`;
        return;
    }
    const recs = recomendados(wMinimo);
    if (!recs.length) {
        modelos.innerHTML = `<p class="cu-vacio">${
            maximo && wMinimo > maximo
                ? "Para esta carga necesita un UPS más grande que los que tenemos en la web, o repartir los equipos en dos UPS."
                : "Ahora no tenemos en la web un UPS para esta carga."
        } Envíenos su lista por WhatsApp y le conseguimos el equipo adecuado.</p>`;
        return;
    }
    modelos.innerHTML = `<div class="galeriaCelulares">${recs.map((u, i) => renderTarjeta(u.p, i, "Calculadora de UPS")).join("")}</div>`;
}

function mensaje() {
    const { lista, consumo, vaMinimo, wMinimo } = calcular();
    if (!lista.length) return "Hola Skynet Smart, necesito ayuda para elegir un UPS";
    const equipos = lista.map((l) => `- ${l.cantidad} x ${l.nombre}`).join("\n");
    return `Hola Skynet Smart, quiero un UPS para estos equipos:\n${equipos}\n\nConsumo aproximado: ${consumo} W\nCalculadora: UPS de al menos ${vaMinimo} VA / ${wMinimo} W (${RESPALDO[respaldo].texto.toLowerCase()})`;
}

function cambiar(id, delta) {
    if (id === "otro") otro.cantidad = Math.max(0, Math.min(MAX_CANTIDAD, otro.cantidad + delta));
    else cantidades[id] = Math.max(0, Math.min(MAX_CANTIDAD, cantidades[id] + delta));
    pintarResultado();
}

function iniciar() {
    if (!contenedor) return;
    pintarBase();
    pintarResultado();

    contenedor.addEventListener("click", (e) => {
        const sumar = e.target.closest("[data-sumar]");
        const restar = e.target.closest("[data-restar]");
        if (sumar) cambiar(sumar.dataset.sumar, 1);
        if (restar) cambiar(restar.dataset.restar, -1);
        if (e.target.closest(".cu-wa")) {
            evento("generate_lead", { lead_source: "calculadora_ups" });
        }
    });
    contenedor.addEventListener("change", (e) => {
        if (e.target.name === "cu-respaldo") {
            respaldo = e.target.value;
            pintarResultado();
        }
    });
    contenedor.addEventListener("input", (e) => {
        if (e.target.id === "cu-otro-nombre") otro.nombre = e.target.value;
        if (e.target.id === "cu-otro-w") {
            otro.w = Math.max(0, Math.min(3000, Number(e.target.value) || 0));
            // Escribir los watts ya cuenta el equipo una vez
            if (otro.w > 0 && otro.cantidad === 0) otro.cantidad = 1;
        }
        pintarResultado();
    });

    cargarUps();
}

iniciar();
