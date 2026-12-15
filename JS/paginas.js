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
};

// Las que se publican (scripts/generar-catalogo.mjs: páginas, sitemap y llms.txt)
export const PAGINAS_PUBLICADAS = Object.fromEntries(Object.entries(PAGINAS).filter(([, p]) => !p.oculta));
