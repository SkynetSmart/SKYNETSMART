// Textos de cada categoría: título, texto de entrada y preguntas frecuentes.
//
// Se usan en dos lugares, siempre con el mismo texto:
//   - Las páginas /c/<categoría>/ que genera scripts/generar-catalogo.mjs. Ahí van escritos en el
//     HTML para que Google los lea y nos muestre en búsquedas como "laptops en Cuenca".
//   - La tienda (JS/catalogo.js), cuando el cliente abre una categoría desde el menú del inicio.
//
// Se pueden editar libremente. Reglas del negocio para los textos:
//   - Envíos: "a todo Ecuador; costo y tiempo según destino". No publicar tarifas ni plazos.
//   - Pagos: "efectivo, transferencia y tarjeta". No mencionar recargos.
//   - No prometer garantías ni plazos que el jefe no haya aprobado.
//
// Campos:
//   titulo       → <title> (hasta unos 60 caracteres)
//   descripcion  → texto bajo el título en Google (entre 120 y 160 caracteres)
//   h1           → título visible de la página
//   intro        → párrafo visible bajo el título
//   galeria      → id del contenedor de productos en index.html (no cambiar)
//   preguntas    → preguntas frecuentes propias de la categoría (se suman las comunes)

export const PREGUNTAS_COMUNES = [
    {
        p: "¿Puedo retirar en la tienda?",
        r: "Sí. Estamos en la Manuel Vega 7-32, entre Presidente Córdova y Sucre, en Cuenca. Atendemos de lunes a viernes de 9:00 a 18:00 y los sábados de 9:00 a 13:00.",
    },
    {
        p: "¿Hacen envíos fuera de Cuenca?",
        r: "Sí, enviamos a todo Ecuador. El costo y el tiempo dependen del destino; se los confirmamos por WhatsApp antes de que pague.",
    },
    {
        p: "¿Cómo puedo pagar?",
        r: "Aceptamos efectivo, transferencia bancaria y tarjeta de crédito o débito. Los precios de la web incluyen IVA.",
    },
];

export const CATEGORIAS_SEO = {
    computadoras: {
        titulo: "Laptops y computadoras en Cuenca | Skynet Smart",
        descripcion: "Laptops Lenovo, ASUS y más en Cuenca, con precio final con IVA. Le ayudamos a elegir según su uso. Retiro en tienda o envío a todo Ecuador.",
        h1: "Laptops y computadoras en Cuenca",
        intro: "Laptops y computadoras para estudio, oficina y trabajo exigente. Si no sabe cuál le conviene, cuéntenos para qué la va a usar y le recomendamos por WhatsApp. Si el modelo que busca no está en la lista, lo conseguimos bajo pedido.",
        galeria: "galeriacomputadoras",
        preguntas: [
            {
                p: "¿Qué laptop me conviene para estudiar o para la oficina?",
                r: "Para documentos, navegador y videollamadas basta un procesador Intel Core i5 o Core 5, 8 GB de RAM y disco SSD. Si trabaja con muchos programas abiertos u hojas de cálculo grandes, elija 16 GB de RAM.",
            },
            {
                p: "¿Pueden mejorar mi laptop en vez de comprar una nueva?",
                r: "Sí. Repotenciamos equipos: ampliamos la memoria RAM, cambiamos el disco por uno SSD y hacemos mantenimiento. Escríbanos el modelo de su laptop y le decimos qué conviene.",
            },
        ],
    },
    celulares: {
        titulo: "Celulares y tablets en Cuenca | Skynet Smart",
        descripcion: "Celulares Xiaomi, Infinix y tablets en Cuenca, con precio final con IVA. Retiro en tienda o envío a todo Ecuador. Pagos con tarjeta.",
        h1: "Celulares y tablets en Cuenca",
        intro: "Celulares y tablets para el día a día. Si busca un modelo que no aparece aquí, pregúntenos por WhatsApp: lo podemos conseguir bajo pedido.",
        galeria: "galeriaCelulares",
        preguntas: [],
    },
    componentes: {
        titulo: "Componentes de PC en Cuenca: RAM, SSD y más | Skynet Smart",
        descripcion: "Memorias RAM, discos SSD, procesadores Intel, mainboards, fuentes y cases en Cuenca. Le ayudamos con la compatibilidad. Envíos a todo Ecuador.",
        h1: "Componentes de PC en Cuenca",
        intro: "Memorias RAM para PC y laptop, discos SSD, procesadores, mainboards, fuentes de poder, cases y refrigeración. Antes de comprar, envíenos el modelo de su equipo y le confirmamos que el componente sea compatible.",
        galeria: "galeriaComponentes",
        preguntas: [
            {
                p: "¿Cómo sé qué memoria RAM le sirve a mi equipo?",
                r: "Depende del tipo (DDR4 o DDR5), del formato (SODIMM para laptop, DIMM para PC de escritorio) y de la velocidad que acepta la placa. Envíenos el modelo de su equipo por WhatsApp y le decimos cuál le sirve.",
            },
            {
                p: "¿Pueden instalar el componente?",
                r: "Sí. En nuestro servicio técnico instalamos memorias, discos y otros componentes, y revisamos que el equipo quede funcionando.",
            },
        ],
    },
    accesorios: {
        titulo: "Cargadores, cables y accesorios en Cuenca | Skynet Smart",
        descripcion: "Cargadores y baterías para laptop, cables, adaptadores, hubs USB-C, fundas y mochilas en Cuenca. Retiro en tienda o envío a todo Ecuador.",
        h1: "Accesorios de tecnología en Cuenca",
        intro: "Cargadores y baterías para laptop, cables y adaptadores, hubs USB-C, fundas y mochilas. Si necesita un repuesto para un equipo en particular, envíenos la marca y el modelo y le confirmamos cuál le sirve.",
        galeria: "galeriaAccesorios",
        preguntas: [
            {
                p: "¿Tienen cargadores para mi laptop?",
                r: "Tenemos cargadores y baterías para varias marcas. Envíenos por WhatsApp la marca y el modelo de su laptop, o una foto de la etiqueta del cargador, y le confirmamos cuál le sirve.",
            },
        ],
    },
    perifericos: {
        titulo: "Monitores, teclados, mouse y audio en Cuenca | Skynet Smart",
        descripcion: "Monitores, teclados, mouse, combos inalámbricos, audífonos, cámaras web y memorias USB en Cuenca. Precio con IVA. Envíos a todo Ecuador.",
        h1: "Monitores, teclados, mouse y más en Cuenca",
        intro: "Monitores para trabajo y juegos, teclados, mouse, combos inalámbricos, audífonos, cámaras web y memorias USB. Todo con el precio final a la vista y atención por WhatsApp para resolver sus dudas antes de comprar.",
        galeria: "galeriaPerifericos",
        preguntas: [
            {
                p: "¿Qué monitor me conviene?",
                r: "Para oficina basta un monitor Full HD de 22 a 24 pulgadas. Para juegos conviene uno de 144 Hz o más. Si lo va a conectar a una laptop, revise que tenga la misma entrada (HDMI o DisplayPort); le ayudamos a confirmarlo.",
            },
        ],
    },
    impresoras: {
        titulo: "Impresoras térmicas y de etiquetas en Cuenca | Skynet Smart",
        descripcion: "Impresoras térmicas de recibos, rotuladoras y equipos para punto de venta en Cuenca. Tintas y rollos térmicos. Retiro en tienda o envío a todo Ecuador.",
        h1: "Impresoras en Cuenca",
        intro: "Impresoras térmicas para recibos, rotuladoras de etiquetas y equipos para punto de venta. También tenemos tintas, tóner y rollos térmicos en Suministros. Si busca un modelo que no aparece aquí, lo conseguimos bajo pedido.",
        galeria: "galeriaImpresoras",
        preguntas: [
            {
                p: "¿Qué impresora necesito para mi negocio?",
                r: "Para facturas o recibos en caja, una impresora térmica: no usa tinta y es rápida. Para documentos en hoja A4, una de tinta continua. Cuéntenos qué va a imprimir y cuánto, y le recomendamos el modelo.",
            },
        ],
    },
    suministros: {
        titulo: "Tintas, tóner y rollos térmicos en Cuenca | Skynet Smart",
        descripcion: "Botellas de tinta Epson, cartuchos HP, tóner, cintas matriciales y rollos térmicos en Cuenca. Precio con IVA. Retiro en tienda o envío a todo Ecuador.",
        h1: "Tintas, tóner y rollos térmicos en Cuenca",
        intro: "Botellas de tinta, cartuchos, tóner, cintas para impresoras matriciales y rollos de papel térmico. Use los filtros para ver solo tinta, láser, térmico o matricial. Si no encuentra el código de su impresora, pregúntenos.",
        galeria: "galeriaSuministros",
        preguntas: [
            {
                p: "¿Las tintas son originales?",
                r: "Tenemos productos originales y también alternativos; el nombre de cada producto indica cuál es. Si tiene dudas sobre cuál le sirve a su impresora, envíenos el modelo.",
            },
        ],
    },
    redes: {
        titulo: "Routers, switches y WiFi en Cuenca | Skynet Smart",
        descripcion: "Routers, switches, adaptadores WiFi, cables y conectores de red en Cuenca. Instalamos redes y WiFi para hogares y empresas. Envíos a todo Ecuador.",
        h1: "Equipos de redes y WiFi en Cuenca",
        intro: "Routers, switches, access points, adaptadores WiFi, cables, conectores, cámaras de seguridad y telefonía IP para hogares, oficinas y negocios. Además de vender los equipos, instalamos redes y WiFi: escríbanos y coordinamos una visita.",
        galeria: "galeriaRedes",
        preguntas: [
            {
                p: "El WiFi no llega a toda la casa u oficina, ¿qué hago?",
                r: "Depende del tamaño y de las paredes. A veces basta un mejor router; en espacios grandes conviene un repetidor, un sistema mesh o un access point conectado por cable. Cuéntenos el espacio y le recomendamos la opción más económica que funcione.",
            },
            {
                p: "¿Instalan redes y cámaras?",
                r: "Sí. Instalamos redes cableadas, WiFi y cámaras de seguridad para hogares y empresas.",
            },
        ],
    },
    proteccion: {
        titulo: "UPS, reguladores, inversores y energía solar en Cuenca | Skynet Smart",
        descripcion: "UPS, reguladores de voltaje, baterías, inversores, paneles solares, generadores y material eléctrico en Cuenca. Le ayudamos a elegir la capacidad. Envíos a todo Ecuador.",
        h1: "Energía y UPS en Cuenca",
        intro: "UPS para computadoras y servidores, reguladores de voltaje y multitomas, baterías de reemplazo, inversores, paneles solares, generadores y material eléctrico industrial. Si no sabe qué capacidad necesita, envíenos la lista de equipos que quiere proteger y le recomendamos el modelo.",
        galeria: "galeriaProteccion",
        // "enlace" (opcional): enlace bajo el texto de la categoría, p. ej.
        // enlace: { href: "/calculadora-ups/", texto: "Calcule qué UPS necesita" },
        // (la calculadora está oculta hasta que el jefe la apruebe; ver JS/paginas.js)
        preguntas: [
            {
                p: "¿Qué UPS necesito para mi computadora?",
                r: "Sume el consumo de los equipos que va a conectar y elija un UPS con al menos un 30 % más de capacidad. Para una PC de oficina con su monitor suele bastar uno de 750 a 1000 VA. Envíenos la lista de equipos y se lo confirmamos.",
            },
            {
                p: "¿Tienen baterías de reemplazo para UPS?",
                r: "Sí, por ejemplo de 12 V y 9 Ah, que es la más común. Si no sabe cuál lleva su UPS, envíenos una foto de la batería o de la etiqueta del equipo.",
            },
        ],
    },
    software: {
        titulo: "Licencias de Windows y antivirus en Cuenca | Skynet Smart",
        descripcion: "Licencias de Microsoft Windows 11 Pro, antivirus Kaspersky y software de control de asistencia en Cuenca. Atención y asesoría por WhatsApp.",
        h1: "Licencias de software en Cuenca",
        intro: "Licencias de Windows, antivirus y software para empresas. Escríbanos por WhatsApp y le explicamos cómo se entrega y se activa cada licencia.",
        galeria: "galeriaSoftware",
        preguntas: [],
    },
    varios: {
        titulo: "Punto de venta, soportes y más en Cuenca | Skynet Smart",
        descripcion: "Lectores de código de barras, etiquetas, soportes, kits de limpieza, parlantes y más en Cuenca. Retiro en tienda o envío a todo Ecuador.",
        h1: "Punto de venta, soportes y más",
        intro: "Lectores de código de barras, etiquetas, soportes, kits de limpieza, parlantes y otros productos que no entran en las demás categorías.",
        galeria: "galeriaVarios",
        preguntas: [],
    },
    servicios: {
        titulo: "Servicio técnico, redes y cámaras en Cuenca | Skynet Smart",
        descripcion: "Mantenimiento y reparación de computadoras, repotenciación, instalación de redes, WiFi y cámaras, y asesoría IT para empresas en Cuenca.",
        h1: "Servicio técnico y soluciones para empresas en Cuenca",
        intro: "Más de 12 años dando soporte a empresas y hogares en Cuenca: mantenimiento y reparación de computadoras, repotenciación, instalación de redes, WiFi y cámaras de seguridad, protección eléctrica y asesoría IT. Escríbanos por WhatsApp para una cotización.",
        galeria: null,
        preguntas: [
            {
                p: "¿Cada cuánto conviene dar mantenimiento a una computadora?",
                r: "Una vez al año para uso normal, y cada seis meses si el equipo trabaja todo el día o está en un lugar con polvo. El mantenimiento evita recalentamiento, lentitud y daños más caros.",
            },
            {
                p: "¿Atienden a empresas?",
                r: "Sí. Damos asesoría IT, instalamos servidores, redes y cámaras, y ofrecemos planes de mantenimiento preventivo. Escríbanos para coordinar una visita.",
            },
        ],
    },
};
