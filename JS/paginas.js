// Páginas de texto de la tienda: se publican en /<slug>/ (scripts/generar-catalogo.mjs las arma
// con la plantilla de index.html, así tienen el mismo menú, buscador y carrito).
//
// Mismas reglas que JS/categorias.js y el texto del inicio: envíos "a todo Ecuador; costo y tiempo
// según destino", pagos "efectivo, transferencia y tarjeta". Sin garantías, plazos, factura ni
// devoluciones hasta que el jefe los apruebe.

import { TIENDA } from "./config.js";

// Páginas con "oculta: true" no se publican (ver PAGINAS_PUBLICADAS).
export const PAGINAS = {
    "preguntas-frecuentes": {
        titulo: "Preguntas frecuentes | Skynet Smart, tecnología en Cuenca",
        descripcion: "Cómo comprar en Skynet Smart: pedidos por WhatsApp, precios con IVA, formas de pago, envíos a todo Ecuador, retiro en Cuenca, productos bajo pedido y servicio técnico.",
        h1: "Preguntas frecuentes",
        intro: "Respuestas rápidas sobre cómo comprar, pagar y recibir su pedido en Skynet Smart. Si su duda no está aquí, escríbanos por WhatsApp y le respondemos.",
        grupos: [
            {
                titulo: "Compras y pedidos",
                preguntas: [
                    {
                        p: "¿Cómo compro en Skynet Smart?",
                        r: "Agregue los productos al carrito y envíe el pedido por WhatsApp desde el mismo carrito. Le confirmamos la disponibilidad, el total, la forma de pago y la entrega. También puede escribirnos directamente o visitarnos en el local.",
                    },
                    {
                        p: "¿Los precios incluyen IVA?",
                        r: "Sí. Todos los precios de la web están en dólares (USD) y ya incluyen el IVA.",
                    },
                    {
                        p: "¿Qué significa \"Bajo pedido\"?",
                        r: "Que no lo tenemos ahora en la tienda, pero lo podemos pedir para usted. Escríbanos y le confirmamos el tiempo de entrega antes de que pague.",
                    },
                    {
                        p: "Un producto dice \"Agotado\". ¿Qué puedo hacer?",
                        r: "Pulse \"Avísame cuando llegue\" en la ficha del producto y le escribimos por WhatsApp cuando vuelva a estar disponible. También podemos recomendarle una alternativa que sí tengamos.",
                    },
                    {
                        p: "¿Pueden conseguir un producto que no está en la web?",
                        r: "Muchas veces sí. Escríbanos la marca y el modelo que busca y le confirmamos si lo podemos conseguir bajo pedido.",
                    },
                ],
            },
            {
                titulo: "Pagos",
                preguntas: [
                    {
                        p: "¿Cómo puedo pagar?",
                        r: "Aceptamos efectivo, transferencia bancaria y tarjeta de crédito o débito.",
                    },
                ],
            },
            {
                titulo: "Envíos y retiro en tienda",
                preguntas: [
                    {
                        p: "¿Hacen envíos fuera de Cuenca?",
                        r: "Sí, enviamos a todo Ecuador. El costo y el tiempo dependen del destino; se los confirmamos por WhatsApp antes de que pague.",
                    },
                    {
                        p: "¿Puedo retirar en la tienda?",
                        r: `Sí. Estamos en la Manuel Vega 7-32, entre Presidente Córdova y Sucre, en Cuenca. Atendemos de ${TIENDA.horario}.`,
                    },
                ],
            },
            {
                titulo: "Servicio técnico y empresas",
                preguntas: [
                    {
                        p: "¿Hacen mantenimiento y reparación de equipos?",
                        r: "Sí. Damos mantenimiento y reparación a laptops, computadoras e impresoras: limpieza, cambio de pasta térmica y diagnóstico de fallas. Escríbanos la marca y el modelo de su equipo.",
                    },
                    {
                        p: "¿Pueden mejorar mi laptop en vez de comprar una nueva?",
                        r: "Sí. Repotenciamos equipos: ampliamos la memoria RAM y cambiamos el disco por uno SSD para que funcionen más rápido. Escríbanos el modelo y le decimos qué conviene.",
                    },
                    {
                        p: "¿Atienden a empresas?",
                        r: "Sí. Instalamos cámaras, redes WiFi y cableado estructurado, y damos asesoría IT: servidores, control de asistencia y planes de mantenimiento preventivo. Pídanos una cotización por WhatsApp.",
                    },
                ],
            },
        ],
        cierre: "¿Tiene otra pregunta?",
        mensajeWhatsApp: "Hola Skynet Smart, tengo una pregunta",
    },

    // Calculadora: la arma JS/calculadora-ups.js dentro de <div data-herramienta>. Los UPS que
    // recomienda salen del catálogo (título con "UPS" y la capacidad en VA; los watts del título o,
    // si no están, la mitad de los VA).
    // Oculta hasta que el jefe la apruebe (15 de diciembre). Para publicarla: quitar "oculta" y
    // volver a poner el enlace en el pie de index.html y producto.html y "enlace" en
    // JS/categorias.js (proteccion).
    "calculadora-ups": {
        oculta: true,
        titulo: "¿Qué UPS necesito? Calculadora de UPS | Skynet Smart, Cuenca",
        descripcion: "Elija los equipos que quiere proteger y le decimos cuántos watts y VA necesita su UPS, con los modelos que tenemos en Cuenca. Envíos a todo Ecuador.",
        h1: "¿Qué UPS necesito?",
        intro: "Marque los equipos que va a conectar al UPS. La calculadora suma su consumo, le dice la capacidad mínima y le muestra los modelos de la tienda que le sirven. Los consumos son aproximados; si tiene dudas, envíenos la lista por WhatsApp y se lo confirmamos.",
        herramienta: "calculadora-ups",
        grupos: [
            {
                titulo: "Preguntas sobre UPS",
                preguntas: [
                    {
                        p: "¿Qué es un UPS y para qué sirve?",
                        r: "Es un equipo con batería que mantiene encendidos sus aparatos cuando se va la luz y los protege de bajones y picos de voltaje. Le da tiempo para guardar su trabajo y apagar la computadora sin perder información ni dañar el disco.",
                    },
                    {
                        p: "¿Qué diferencia hay entre VA y watts?",
                        r: "Los watts (W) son la potencia real que el UPS puede entregar; los VA son la potencia aparente. Un UPS de 1000 VA suele entregar entre 500 y 600 W. Para elegir, lo importante es que los watts del UPS superen el consumo de sus equipos.",
                    },
                    {
                        p: "¿Cuánto tiempo dura un UPS cuando se va la luz?",
                        r: "Depende de la carga. Un UPS de oficina con una computadora y su monitor suele dar entre 5 y 15 minutos, suficiente para guardar y apagar. Si necesita más tiempo, elija un UPS más grande para que trabaje a la mitad de su capacidad, o pregúntenos por inversores con baterías.",
                    },
                    {
                        p: "¿Puedo conectar una impresora láser al UPS?",
                        r: "No. Las impresoras láser consumen mucha energía al calentar y pueden sobrecargar el UPS. Conéctelas a un regulador de voltaje. Las impresoras de tinta sí se pueden conectar.",
                    },
                    {
                        p: "¿Cada cuánto se cambia la batería del UPS?",
                        r: "Por lo general cada 2 a 3 años, según el uso y la cantidad de cortes de luz. Si su UPS ya no aguanta como antes, tenemos baterías de reemplazo.",
                    },
                ],
            },
        ],
        cierre: "¿Prefiere que le recomendemos nosotros?",
        mensajeWhatsApp: "Hola Skynet Smart, necesito ayuda para elegir un UPS",
    },

    // Garantía y devoluciones: BORRADOR para que el jefe lo revise (21 de diciembre). No se publica
    // ("oculta"); se ve en esta computadora con: node scripts/generar-catalogo.mjs --vista-previa.
    // Lo que va entre [[ ]] sale resaltado en amarillo: está por confirmar. Al aprobarse: quitar los
    // [[ ]], "borrador" y "oculta", y poner el enlace en el pie de index.html y producto.html.
    // Además de "preguntas", cada grupo puede tener intro, tabla, pasos (lista numerada), lista y texto.
    "garantia-y-devoluciones": {
        oculta: true,
        borrador: true,
        titulo: "Garantía y devoluciones | Skynet Smart, tecnología en Cuenca",
        descripcion: "Plazos de garantía por tipo de producto, cómo hacer válida su garantía, qué no cubre y cómo devolver una compra hecha por la web o WhatsApp en Skynet Smart, Cuenca.",
        h1: "Garantía y devoluciones",
        intro: "Todos nuestros productos son nuevos y tienen garantía contra defectos de fábrica, siempre que se usen de forma normal y según las instrucciones del fabricante. Aquí le explicamos cuánto dura, cómo usarla y cómo devolver una compra.",
        grupos: [
            {
                titulo: "Plazos de garantía",
                tabla: {
                    columnas: ["Productos", "Garantía"],
                    filas: [
                        ["Laptops, computadoras, monitores e impresoras de marca", "[[Según la marca: de 1 a 3 años]]"],
                        ["Componentes: procesadores, memorias, discos, tarjetas madre y tarjetas de video", "[[12 meses]]"],
                        ["UPS, reguladores y equipos de red (routers, switches, access points)", "[[12 meses]]"],
                        ["Mouse, teclados, parlantes, audífonos, cámaras web y otros accesorios", "[[3 meses]]"],
                        ["Tintas, tóners, cables, software y baterías de reemplazo", "[[Sin garantía por uso. Si llegan defectuosos, se cambian]]"],
                    ],
                },
                texto: "El plazo exacto de cada producto consta en su factura y empieza a contar desde la fecha de compra.",
            },
            {
                titulo: "Cómo hacer válida su garantía",
                pasos: [
                    "Escríbanos por WhatsApp o traiga el producto a nuestra tienda en Cuenca con su factura (o el número de factura), sus accesorios y una descripción corta de la falla.",
                    "Le entregamos una orden de trabajo con un número. Con ese número puede preguntarnos en qué estado está su equipo.",
                    "Revisamos el equipo y le damos el diagnóstico en un máximo de [[48 horas hábiles]].",
                    "Si la falla es de fábrica, lo reparamos o lo cambiamos sin costo. Si la reparación depende del fabricante, le informamos el plazo que él nos da.",
                    "Si la falla no es de fábrica, le explicamos el motivo y le cotizamos la reparación. Solo se cobra la revisión de [[$__]] y los repuestos si usted lo autoriza.",
                ],
                texto: "Si envía el producto desde otra ciudad, el envío lo paga [[el cliente / Skynet Smart]]. Si la falla es de fábrica, el envío de regreso lo pagamos nosotros.",
            },
            {
                titulo: "Lo que la garantía no cubre",
                lista: [
                    "Golpes, caídas, pantallas rotas o daños por mal uso.",
                    "Humedad, líquidos, polvo excesivo o insectos.",
                    "Daños por variaciones de voltaje o instalaciones eléctricas en mal estado. Le recomendamos usar un UPS o un regulador.",
                    "Equipos abiertos o reparados por personas ajenas a Skynet Smart o al servicio técnico de la marca.",
                    "Sellos de garantía o número de serie retirados o alterados.",
                    "Impresoras con tintas o tóners recargados o genéricos, o con sistema de tinta continua adaptado.",
                    "Virus, programas, sistemas operativos y configuraciones.",
                    "La información guardada en el equipo. Antes de entregarnos un equipo para revisión, respalde sus archivos.",
                    "El desgaste normal por el uso, como rayones o baterías que duran menos con el tiempo.",
                ],
            },
            {
                titulo: "Devoluciones de compras por la web o WhatsApp",
                intro: "Si compró a distancia y no quedó conforme, puede devolver el producto aunque no tenga fallas.",
                lista: [
                    "Plazo: [[15 días]] desde que recibe el producto.",
                    "El producto debe estar en el mismo estado en que lo recibió: sin uso, con su empaque original, accesorios, manuales y la factura.",
                    "Le devolvemos el dinero por el mismo medio con que pagó, en un máximo de [[5 días hábiles]] desde que recibimos y revisamos el producto. Si usted lo prefiere, puede elegir un cambio por otro producto o una nota de crédito.",
                    "Puede traer el producto a la tienda o enviarlo por Servientrega. El envío de regreso lo paga [[el cliente / Skynet Smart]].",
                ],
                preguntas: [
                    {
                        p: "¿Qué productos no se pueden devolver si ya se abrieron?",
                        r: "Software y licencias ya activadas o con la clave descubierta; tintas, tóners y otros consumibles con el sello abierto; [[productos conseguidos bajo pedido especialmente para usted y equipos que configuramos a su pedido]]. Si cualquiera de ellos llega con fallas, sí tiene garantía.",
                    },
                    {
                        p: "¿Puedo devolver una compra hecha en la tienda?",
                        r: "[[Por definir: si se aceptan cambios por arrepentimiento en compras hechas en la tienda y en qué plazo.]] La garantía por defectos de fábrica aplica igual que en las compras a distancia.",
                    },
                ],
            },
            {
                titulo: "Si su pedido llega dañado o incompleto",
                lista: [
                    "Revise el producto apenas lo reciba.",
                    "Si llega golpeado, incompleto o no es el que pidió, avísenos por WhatsApp dentro de las [[48 horas]] siguientes, con fotos del producto y del empaque.",
                    "En esos casos lo cambiamos sin costo para usted, incluido el envío.",
                ],
            },
            {
                titulo: "Otras preguntas",
                preguntas: [
                    {
                        p: "¿Qué pasa si el producto que hay que cambiar ya no se fabrica?",
                        r: "Le entregamos uno de características iguales o mejores. Si no hay uno equivalente, [[le devolvemos el valor pagado / le damos una nota de crédito por el valor pagado, si usted la acepta]].",
                    },
                    {
                        p: "¿La marca también atiende la garantía?",
                        r: "Algunas marcas atienden la garantía en sus propios centros de servicio (por ejemplo [[HP, Lenovo, Dell y Epson]]). En esos casos le damos el contacto del centro autorizado y le ayudamos con el trámite.",
                    },
                    {
                        p: "¿Dónde y cuándo puedo llevar mi equipo?",
                        r: `En nuestra tienda de ${TIENDA.direccion}, de ${TIENDA.horario}. También puede llamarnos al ${TIENDA.telefonos}.`,
                    },
                ],
            },
        ],
        cierre: "¿Necesita usar su garantía o hacer una devolución?",
        mensajeWhatsApp: "Hola Skynet Smart, necesito ayuda con una garantía",
    },
};

// Las que se publican (scripts/generar-catalogo.mjs: páginas, sitemap y llms.txt)
export const PAGINAS_PUBLICADAS = Object.fromEntries(Object.entries(PAGINAS).filter(([, p]) => !p.oculta));
