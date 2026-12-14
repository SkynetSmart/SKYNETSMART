// Marcas que vende la tienda. Sirve para:
//   - sugerir la marca en admin (Subir y Editar producto),
//   - completar la marca en los archivos de productos para Google y Meta
//     (scripts/generar-catalogo.mjs) cuando el producto no tiene el campo "marca".
// Si el producto tiene "marca" en Firestore, esa manda.
//
// Para agregar una marca: escríbala aquí como se escribe oficialmente.

export const MARCAS = [
    "3nStar", "Acer", "ADATA", "Alcatroz", "Amazon", "AMD", "Anera", "Anker", "APC", "Apple", "Argom", "ASRock", "ASUS",
    "Baseus", "Bixolon", "Bless", "Brother", "Canon", "Cantonape", "CDP", "Cooler Master", "Corsair", "Crucial",
    "D-Link", "Dahua", "Deepcool", "Dell", "Elegrp", "Epson", "ESET", "EVL", "Ezviz", "Forza", "Gazal", "Genius",
    "Gigabyte", "Golden", "Grandstream", "Havit", "Hiksemi", "Hikvision", "Honor", "HP", "Huawei", "Imou", "Indilinx",
    "Infinix", "Infinytek", "Intel", "JBL", "Kaspersky", "Kingston", "Klip Xtreme", "Kyocera", "LDNIO", "Legrand",
    "Lenovo", "Lexmark", "LG", "Logitech", "Longi", "Meetion", "Mercusys", "Microsoft", "MikroTik", "Motorola", "MSI",
    "Manhattan", "Mikuso", "Nexxt", "Nitron", "Nvidia", "Onn", "Panasonic", "Panduit", "PowerAm", "RVGuard",
    "Schneider", "Skynet Smart", "Unno Tekno", "Heltech", "Luxebel", "Ancool", "Aoweixun", "Apiele", "Pantum", "Powest", "Pulsar", "Q-One", "Redragon", "Ricoh", "Samsung", "SanDisk", "Seagate",
    "Sony", "Targus", "Tenda", "Teros", "Terrax", "Thermaltake", "Toshiba", "TP-Link", "Ubiquiti", "Ugreen", "WD",
    "Xerox", "Xiaomi", "Xprinter", "Xtech", "Xtratech", "Yesido", "ZKTeco", "Zebra",
];

// Nombres de producto que delatan la marca.
const ALIAS = {
    iphone: "Apple", ipad: "Apple", macbook: "Apple", airpods: "Apple", airtag: "Apple",
    redmi: "Xiaomi", "western digital": "WD", "bless power": "Bless", tplink: "TP-Link", klip: "Klip Xtreme",
    "square d": "Schneider",
};

// Fabricantes de equipos. Después de "para" indican con qué equipo es compatible el producto,
// no quién lo fabrica: "Cargador para Laptop HP" suele ser un repuesto, no un original HP.
const EQUIPOS = new Set([
    "3nStar", "Acer", "Amazon", "Apple", "ASUS", "Bixolon", "Brother", "Canon", "Dell", "Epson", "Honor", "HP", "Huawei",
    "Infinix", "Kyocera", "Lenovo", "Lexmark", "LG", "Motorola", "MSI", "Pantum", "Ricoh", "Samsung", "Sony", "Toshiba",
    "Xerox", "Xiaomi", "Xprinter", "Zebra",
]);

const sinTildes = (t) => String(t ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const escapar = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// "TP-Link" también encuentra "tplink" y "tp link"; "Klip Xtreme", "klip  xtreme".
const PATRONES = [...MARCAS.map((m) => [sinTildes(m), m]), ...Object.entries(ALIAS)].map(([clave, marca]) => ({
    marca,
    re: new RegExp(`(^|[^a-z0-9])${escapar(clave).replace(/-|\s+/g, "[-\\s]*")}(?![a-z0-9])`),
}));

// Marca a partir del nombre del producto, o "" si no se puede saber.
//   "Cable LDNIO LS842 para iPhone" → LDNIO · "Batería para UPS Bless Power 12V" → Bless
//   "Cargador para Laptop HP 19.5V" → "" (marca de equipo después de "para": compatible)
//   "Memoria RAM para Laptop Kingston 8GB" → Kingston (en memorias, la marca va después)
export function marcaDe(titulo) {
    const t = sinTildes(titulo);
    if (/\b(compatible|generico|generica|alternativ[oa]|alterna|replica)\b/.test(t)) return "";
    const corte = /\bpara\b/.exec(t)?.index ?? Infinity;
    const memoria = /^memoria ram para (laptop|pc)\b/.test(t);
    const hallazgos = PATRONES.map(({ marca, re }) => {
        const m = re.exec(t);
        return m && { marca, indice: m.index };
    })
        .filter(Boolean)
        .sort((a, b) => a.indice - b.indice);
    const elegida = hallazgos.find((h) => h.indice < corte || memoria || !EQUIPOS.has(h.marca));
    return elegida ? elegida.marca : "";
}
