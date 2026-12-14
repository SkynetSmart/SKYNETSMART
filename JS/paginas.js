// Páginas de texto de la tienda: se publican en /<slug>/ (scripts/generar-catalogo.mjs las arma
// con la plantilla de index.html, así tienen el mismo menú, buscador y carrito).
//
// Mismas reglas que JS/categorias.js y el texto del inicio: envíos "a todo Ecuador; costo y tiempo
// según destino", pagos "efectivo, transferencia y tarjeta". Sin garantías, plazos, factura ni
// devoluciones hasta que el jefe los apruebe.

import { TIENDA } from "./config.js";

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
};
