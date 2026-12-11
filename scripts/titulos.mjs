// Nombres de producto escritos todo en MAYÚSCULAS → formato normal, al publicar
// (Firestore no se toca). Ej.: "MEMORIA RAM PARA LAPTOP KINGSTON 8GB DDR4 3200MHZ"
// → "Memoria RAM para Laptop Kingston 8GB DDR4 3200MHz".
// Los nombres que ya tienen minúsculas se dejan como están.

// Siglas que se quedan en mayúsculas
const SIGLAS = new Set(
    `USB RAM ROM HDMI UPS AVR PC HP MSI VGA DVI PCI SSD HDD NAS SD HD FHD UHD QHD LED LCD IPS OLED AMOLED
    RGB ARGB ATX AMD CPU GPU NUC ASUS ADATA XPG AOC JBL LG WD POE OTG DVR NVR IP IR AC DC LTE SATA GSM
    POS PTZ CCTV IOT TV UV BT LAN WAN DB GB TB MB HDTV RCA LGA IPC EAP AX AE AGI INS ARG EVS EVL FVP HDC
    TMU NCP AST STV THQP PHX MDZ TM SP DT RG RK WC KPM PZ TX MT AD FN OVI CE CSM KB IAP TL NT HS TF SN MAG`
        .split(/\s+/)
        .filter(Boolean)
);

// Escritura propia de la marca o de la palabra
const ESPECIALES = {
    NVME: "NVMe", PCIE: "PCIe", WIFI: "WiFi", ZKTECO: "ZKTeco", TPLINK: "TP-Link", MAH: "mAh",
    IPHONE: "iPhone", IPAD: "iPad", MACBOOK: "MacBook", AIRPODS: "AirPods", AIRTAG: "AirTag",
    MAGSAFE: "MagSafe", "3NSTAR": "3nStar", COOLERPAD: "CoolerPad", POWERAM: "PowerAm",
};

// Palabras que en mayúsculas suelen venir sin tilde
const TILDES = {
    BATERIA: "Batería", BATERIAS: "Baterías", CAMARA: "Cámara", CAMARAS: "Cámaras", TERMICA: "Térmica",
    TERMICO: "Térmico", TERMICAS: "Térmicas", ERGONOMICO: "Ergonómico", ERGONOMICA: "Ergonómica",
    SOLIDO: "Sólido", RAPIDA: "Rápida", RAPIDO: "Rápido", MAGNETICA: "Magnética", MAGNETICO: "Magnético",
    OPTICO: "Óptico", OPTICA: "Óptica", LIQUIDO: "Líquido", PURPURA: "Púrpura", EXTENSION: "Extensión",
    MULTIFUNCION: "Multifunción", BIFASICO: "Bifásico", TERMOPLASTICA: "Termoplástica",
    ELECTRICO: "Eléctrico", ELECTRICA: "Eléctrica", INALAMBRICO: "Inalámbrico", INALAMBRICA: "Inalámbrica",
    PROTECCION: "Protección", CONEXION: "Conexión", ALIMENTACION: "Alimentación", GRAFICA: "Gráfica",
    ESTANDAR: "Estándar", LAPIZ: "Lápiz", TACTIL: "Táctil", PLASTICO: "Plástico", METALICO: "Metálico",
    AUDIFONOS: "Audífonos", AUDIFONO: "Audífono", MICROFONO: "Micrófono", TELEFONO: "Teléfono",
    RATON: "Ratón", UNION: "Unión",
};

// Con números: unidades (3200MHZ → 3200MHz, 9AH → 9Ah, 5000MAH → 5000mAh), procesadores (I7 → i7)
// y generaciones (13VA → 13va; solo 1 o 2 cifras, para no tocar potencias como 1000VA)
const UNIDADES = [
    [/^I([3579])$/, "i$1"],
    [/^(1\d|[1-9])(RA|DA|TA|MA|VA|NA)$/, (_, n, s) => n + s.toLowerCase()],
    [/(\d)GHZ$/, "$1GHz"],
    [/(\d)MHZ$/, "$1MHz"],
    [/(\d)HZ$/, "$1Hz"],
    [/(\d)MAH$/, "$1mAh"],
    [/(\d)AH$/, "$1Ah"],
    [/^(\d+)(MM|CM)$/, (_, n, u) => n + u.toLowerCase()],
    [/^(\d+)([MG])BPS$/, "$1$2bps"],
];

// En minúscula salvo al inicio del nombre
const MENORES = new Set(["de", "del", "la", "las", "el", "los", "para", "con", "sin", "en", "por", "y", "o", "e", "a", "al", "un", "una"]);

const VOCAL = /[AEIOUÁÉÍÓÚ]/;

export function enMayusculas(titulo) {
    const letras = String(titulo).match(/\p{L}/gu) || [];
    const mayus = String(titulo).match(/\p{Lu}/gu) || [];
    return letras.length >= 6 && mayus.length / letras.length > 0.85;
}

function palabra(p, primera, suelta) {
    const P = p.toUpperCase();
    if (ESPECIALES[P]) return ESPECIALES[P];
    if (/\d/.test(P)) return UNIDADES.reduce((t, [re, nuevo]) => t.replace(re, nuevo), P);
    if (TILDES[P]) return TILDES[P];
    if (SIGLAS.has(P)) return P;
    const min = P.toLowerCase();
    if (!primera && suelta && MENORES.has(min)) return min; // "a" sola, no la de "Type-A"
    if (!VOCAL.test(P)) return P; // sin vocales: sigla (TP, WD, C, X…)
    return P.charAt(0) + min.slice(1);
}

export function tituloNormal(titulo) {
    if (!enMayusculas(titulo)) return titulo;
    let primera = true;
    return String(titulo).replace(/[\p{L}\p{N}]+/gu, (p, i, texto) => {
        const r = palabra(p, primera, i === 0 || /\s/.test(texto[i - 1]));
        primera = false;
        return r;
    });
}
