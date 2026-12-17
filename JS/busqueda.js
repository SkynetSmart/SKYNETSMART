// Búsqueda de productos. La usan el buscador de la tienda (catalogo.js) y el asistente (asistente.js),
// así "Ver los N en la tienda" del asistente lleva a la misma lista.
//
// Además de las palabras tal cual, entiende:
// - Relleno: "hola, busco una laptop para la oficina" busca "laptop oficina"
// - Plurales: "impresoras" encuentra "Impresora"
// - Sinónimos: "portátil" encuentra laptops; "audífonos", auriculares y headsets
// - Precio: "hasta $600", "menos de 300", "entre 200 y 400", "desde 500"; "$600" o "600 dólares" = hasta $660

import { normalizar } from "./config.js";

// Palabras que no sirven para encontrar un producto
const RELLENO = new Set(
    (
        "a al algo alguna alguno algun barata baratas barato baratos buen buena buenas bueno buenos busco buscando " +
        "comprar compra con cotizar cotizacion cual cuales cuanto cuesta cuestan de del dias economica economicas " +
        "economico economicos el en es esta este estos favor gracias hay hola la las le lo los marca mas me mejor mi " +
        "mis modelo necesito noches o para por porfa precio precios que quiero quisiera saludos se su sus tardes " +
        "tiene tienen tipo tu un una uno unos unas vende venden venta y ya"
    ).split(" ")
);

// Cualquiera de las palabras del grupo sirve: "parlante" también encuentra "bocina" y "speaker"
const GRUPOS = [
    ["laptop", "portatil", "notebook"],
    ["celular", "smartphone"],
    ["parlante", "bocina", "altavoz", "speaker"],
    ["audifono", "auricular", "headset", "diadema"],
    ["mouse", "raton"],
    ["flash", "pendrive"],
    ["regulador", "estabilizador"],
    ["gamer", "gaming"],
    ["televisor", "television", "tv"],
    ["escaner", "scanner"],
    ["funda", "forro"],
];

// Palabras que se buscan como otras (no al revés: "monitor" no busca "pantalla")
const EQUIVALE = {
    cel: ["celular", "smartphone"],
    celu: ["celular", "smartphone"],
    compu: ["computador"],
    disco: ["disco", "ssd", "hdd", "nvme"],
    pantalla: ["pantalla", "monitor"],
    pila: ["pila", "bateria"],
    repetidor: ["repetidor", "extensor"],
    wifi: ["wifi", "wi-fi", "inalambric", "router", "mesh", "access point"],
};

const ALTERNATIVAS = new Map(Object.entries(EQUIVALE));
for (const grupo of GRUPOS) for (const palabra of grupo) ALTERNATIVAS.set(palabra, grupo);

// Frases de varias palabras que se buscan como una
const FRASES = [
    [/\bno ?break\b/g, "ups"],
    [/\bmemorias? usb\b/g, "flash"],
    [/\bwi-fi\b/g, "wifi"],
];

const BARATO = /\b(barat[oa]s?|economic[oa]s?)\b/;
const NUM = String.raw`\$?\s*(\d{2,5})(?:[.,]\d{1,2})?\s*(?:\$|dolares|dolar|usd)?`;
const RE_ENTRE = new RegExp(String.raw`\bentre\s+${NUM}\s+(?:y|a)\s+${NUM}`);
const RE_HASTA = new RegExp(String.raw`\b(?:hasta|menos de|maximo|max|no mas de|presupuesto de|presupuesto)\s+${NUM}`);
const RE_DESDE = new RegExp(String.raw`\b(?:desde|mas de|minimo|arriba de|sobre)\s+${NUM}`);
const RE_MONTO = /\$\s*(\d{2,5})|\b(\d{2,5})\s*(?:dolares|dolar|usd)\b/;

// Plural a singular. Solo se quita el final, así lo que antes coincidía sigue coincidiendo.
function raiz(palabra) {
    if (ALTERNATIVAS.has(palabra)) return palabra;
    if (palabra.length >= 5 && palabra.endsWith("s") && !palabra.endsWith("ss")) {
        const sinS = palabra.slice(0, -1);
        if (ALTERNATIVAS.has(sinS) || !palabra.endsWith("es") || palabra.length < 7) return sinS;
        return palabra.slice(0, -2);
    }
    return palabra;
}

// Texto del buscador → { terminos: [{ palabra, raiz, alternativas }], min, max, barato }
export function interpretarConsulta(q) {
    let texto = ` ${normalizar(String(q || ""))} `;
    for (const [frase, cambio] of FRASES) texto = texto.replace(frase, cambio);
    const barato = BARATO.test(texto);
    let min = null;
    let max = null;
    texto = texto.replace(RE_ENTRE, (_, a, b) => {
        min = Math.min(+a, +b);
        max = Math.max(+a, +b);
        return " ";
    });
    texto = texto.replace(RE_HASTA, (_, a) => ((max = +a), " "));
    texto = texto.replace(RE_DESDE, (_, a) => ((min = +a), " "));
    if (min === null && max === null) texto = texto.replace(RE_MONTO, (_, a, b) => ((max = Math.round(Number(a || b) * 1.1)), " "));

    const terminos = [];
    for (const bruta of texto.split(/\s+/)) {
        const palabra = bruta.replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, "");
        if (!palabra || RELLENO.has(palabra)) continue;
        const r = raiz(palabra);
        if (terminos.some((t) => t.raiz === r)) continue;
        terminos.push({ palabra, raiz: r, alternativas: ALTERNATIVAS.get(r) || [r] });
    }
    return { terminos, min, max, barato };
}

// Texto para buscar, ya normalizado (una vez por producto)
export function prepararParaBuscar(p) {
    p._titulo = normalizar(p.titulo);
    p._busqueda = normalizar([p.titulo, p.marca, p.categoria, p.subcategoria, p.id].join(" "));
    return p;
}

const coincide = (texto, t) => t.alternativas.some((a) => texto.includes(a));
const enPrecio = (p, c) => (c.min === null || p.precio >= c.min) && (c.max === null || (p.precio > 0 && p.precio <= c.max));

// Productos con todas las palabras (y dentro del precio), los más parecidos al título primero.
// Cada producto queda con su puntaje en p._puntaje (el asistente lo usa para ordenar).
export function buscarProductos(lista, consulta) {
    const c = typeof consulta === "string" ? interpretarConsulta(consulta) : consulta;
    if (!lista || !c.terminos.length) return [];
    const frase = c.terminos.map((t) => t.raiz).join(" ");
    return lista
        .filter((p) => c.terminos.every((t) => coincide(p._busqueda, t)) && enPrecio(p, c))
        .map((p) => {
            p._puntaje =
                (p._titulo.startsWith(frase) ? 3 : 0) +
                (p._titulo.includes(frase) ? 2 : 0) +
                c.terminos.filter((t) => coincide(p._titulo, t)).length;
            return p;
        })
        .sort((a, b) => b._puntaje - a._puntaje);
}

// Palabras de la consulta que aparecen en algún producto (para reintentar sin las demás)
export function terminosConocidos(lista, c) {
    return c.terminos.filter((t) => lista.some((p) => coincide(p._busqueda, t)));
}

// La consulta como texto, para el enlace a la búsqueda de la tienda (#/buscar/...)
export function textoDeConsulta(c) {
    const partes = c.terminos.map((t) => t.palabra);
    if (c.min !== null && c.max !== null) partes.push(`entre ${c.min} y ${c.max}`);
    else if (c.max !== null) partes.push(`hasta ${c.max}`);
    else if (c.min !== null) partes.push(`desde ${c.min}`);
    return partes.join(" ");
}
