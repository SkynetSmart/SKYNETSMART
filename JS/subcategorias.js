// Subcategorías de cada categoría: una sola lista para admin.html (Subir y Editar), la web
// (orden de los productos) y los archivos para Google y Meta (g:product_type).
//
// "valor" es lo que se guarda en Firestore (campo subcategoria) y lo que usan los botones de
// filtro de index.html (PILDORAS en JS/catalogo.js). No cambiar un valor sin pasar antes los
// productos al nuevo. "texto" es solo el nombre que se muestra: se puede cambiar libremente.

export const SUBCATEGORIAS = {
    computadoras: [
        { valor: "laptops", texto: "Laptops" },
        { valor: "escritorio", texto: "Computadoras de escritorio" },
        { valor: "todo-en-uno", texto: "Todo en uno" },
        { valor: "mini-pc", texto: "Mini PC" },
    ],
    celulares: [
        { valor: "Celulares", texto: "Celulares" },
        { valor: "Tablets", texto: "Tablets" },
    ],
    perifericos: [
        { valor: "monitores", texto: "Monitores" },
        { valor: "teclados", texto: "Teclados" },
        { valor: "mouses", texto: "Mouses" },
        { valor: "camaras", texto: "Cámaras" },
        { valor: "audio-domotica", texto: "Audio" },
        { valor: "almacenamiento-extra", texto: "Almacenamiento Extra (Flash/MicroSD)" },
        { valor: "accesorios-varios", texto: "Accesorios Varios" },
    ],
    componentes: [
        { valor: "mainboard", texto: "Mainboard" },
        { valor: "almacenamiento", texto: "Almacenamiento (HDD/SSD/M.2)" },
        { valor: "procesador", texto: "Procesador" },
        { valor: "tarjetavideo", texto: "Tarjeta de Video" },
        { valor: "ram", texto: "Memoria RAM" },
        { valor: "case", texto: "Case / Gabinete" },
        { valor: "fuente", texto: "Fuente de Poder" },
        { valor: "refrigeracion", texto: "Refrigeración / Coolers" },
    ],
    impresoras: [
        { valor: "Tinta", texto: "De tinta" },
        { valor: "Laser", texto: "Láser" },
        { valor: "Termica", texto: "Térmicas y de tickets" },
        { valor: "Matricial", texto: "Matriciales" },
        { valor: "Escaner", texto: "Escáneres" },
    ],
    suministros: [
        { valor: "Tinta", texto: "Tinta" },
        { valor: "Laser", texto: "Láser (Tóner)" },
        { valor: "Termico", texto: "Térmico (Rollos/Etiquetas)" },
        { valor: "Matricial", texto: "Matricial (Cintas/Ribbons)" },
    ],
    // Energía y UPS (slug "proteccion": la dirección /c/proteccion/ no cambia). En este orden se
    // muestran los productos en la web.
    proteccion: [
        { valor: "UPS", texto: "UPS" },
        { valor: "Reguladores", texto: "Reguladores y multitomas" },
        { valor: "Baterías", texto: "Baterías y cargadores" },
        { valor: "Inversores", texto: "Inversores" },
        { valor: "Solar", texto: "Energía solar" },
        { valor: "Generadores", texto: "Generadores" },
        { valor: "Eléctrico", texto: "Material eléctrico" },
    ],
    // Redes: en este orden se muestran en la web. "Repetidores" se unió a "Access Point".
    redes: [
        { valor: "Routers", texto: "Routers y WiFi mesh" },
        { valor: "Switches", texto: "Switches" },
        { valor: "Access Point", texto: "Access point y repetidores" },
        { valor: "Adaptadores", texto: "Adaptadores de red" },
        { valor: "Cableado", texto: "Cableado y conectores" },
        { valor: "Seguridad", texto: "Cámaras de seguridad" },
        { valor: "Telefonia IP", texto: "Telefonía" },
    ],
    accesorios: [
        { valor: "cargadores-cables", texto: "Cargadores y Cables de Carga" },
        { valor: "cables-adaptadores", texto: "Cables y Adaptadores (Video/Datos)" },
        { valor: "hubs-multipuertos", texto: "Hubs y Multipuertos" },
        { valor: "fundas-mochilas", texto: "Fundas, Mochilas y Estuches" },
        { valor: "almacenamiento-externo", texto: "Almacenamiento Externo" },
        { valor: "repuestos-laptop", texto: "Repuestos para Laptop" },
        { valor: "otros-accesorios", texto: "Otros Accesorios" },
    ],
    varios: [
        { valor: "biometricos-seguridad", texto: "Biométricos y Seguridad" },
        { valor: "punto-venta", texto: "Punto de Venta" },
        { valor: "video-streaming", texto: "Video, Foto y Streaming" },
        { valor: "telefonia", texto: "Telefonía IP" },
        { valor: "soportes", texto: "Soportes y Ergonomía" },
        { valor: "limpieza-repuestos", texto: "Limpieza y Repuestos" },
        { valor: "wearables", texto: "Wearables" },
        { valor: "otros-varios", texto: "Otros" },
    ],
};

// Nombre visible de una subcategoría ("" si no está en la lista)
export function nombreSubcategoria(categoria, valor) {
    return SUBCATEGORIAS[categoria]?.find((s) => s.valor === valor)?.texto || "";
}

export const esSubcategoriaValida = (categoria, valor) => Boolean(nombreSubcategoria(categoria, valor));

// Subcategoría sugerida por el nombre del producto (admin → "Ordenar subcategorías").
// Reglas en orden: gana la primera que coincide ("Batería para UPS" es batería, no UPS).
// Se comparan en minúsculas y sin tildes. Para sugerir en otra categoría, agregar sus reglas aquí.
const REGLAS = {
    proteccion: [
        [/\bbater|cargador de bater/, "Baterías"],
        [/\bsolar|panel(es)? solar|controlador de carga/, "Solar"],
        [/\bups\b|back-?ups/, "UPS"],
        [/regulador|multitoma|supresor|estabilizador|protector de voltaje/, "Reguladores"],
        [/inversor/, "Inversores"],
        [/generador/, "Generadores"],
        [/enchufe|toma|receptaculo|breaker|disyuntor|interruptor|switch|selector|caja de paso|nema|conector|cable electrico|tablero/, "Eléctrico"],
    ],
    redes: [
        [/telefono|telefonia/, "Telefonia IP"],
        [/camara|\bnvr\b|\bdvr\b|balun|micro ?sd|videovigilancia/, "Seguridad"],
        [/\bswitch/, "Switches"],
        [/access point|repetidor|extensor|\beap\d/, "Access Point"],
        [/adaptador|tarjeta (de red|pci)|bluetooth|antena wifi/, "Adaptadores"],
        [/router|mesh|\bdeco\b/, "Routers"],
        [/cable|patch|conector|jack|rj45|bota|keystone|ponchadora|canaleta|face ?plate/, "Cableado"],
    ],
};

const minusculasSinTildes = (t) => String(t ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function sugerirSubcategoria(categoria, titulo) {
    const t = minusculasSinTildes(titulo);
    return REGLAS[categoria]?.find(([regla]) => regla.test(t))?.[1] || "";
}

export const CATEGORIAS_CON_SUGERENCIAS = Object.keys(REGLAS);
