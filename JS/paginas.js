// Páginas de texto de la tienda: se publican en /<slug>/ (scripts/generar-catalogo.mjs las arma
// con la plantilla de index.html, así tienen el mismo menú, buscador y carrito).
//
// Mismas reglas que JS/categorias.js y el texto del inicio: envíos "a todo Ecuador; costo y tiempo
// según destino", pagos "efectivo, transferencia y tarjeta". Los plazos de garantía y la
// política de devoluciones se dicen solo en /garantia-y-devoluciones/.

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

    // Garantía y devoluciones. Mientras está publicada, el pie de página, la casilla del carrito, la línea
    // de garantía de las fichas y el asistente la enlazan solos (JS/config.js → paginaPublicada).
    // Cada sección va en un solo párrafo, con letra más grande ("politica": CSS .pagina-politica).
    // Los plazos también están en JS/config.js (textoGarantia): si cambia uno, cambie el otro.
    // Además de "texto" (uno o varios párrafos) y "preguntas", un grupo puede tener intro, tabla,
    // pasos (lista numerada) y lista. Lo escrito entre [[ ]] sale resaltado: está por confirmar.
    // El repositorio es público: los borradores van en borradores/paginas.mjs, que no se sube.
    "garantia-y-devoluciones": {
        politica: true,
        titulo: "Garantía y devoluciones | Skynet Smart, tecnología en Cuenca",
        descripcion: "Plazos de garantía por tipo de producto, proceso de garantía, qué no cubre y política de devoluciones de Skynet Smart, tienda de tecnología en Cuenca.",
        h1: "Garantía y devoluciones",
        intro: "Todos nuestros productos son nuevos y tienen garantía contra defectos de fábrica, que cubre la reparación del mismo equipo sin costo para usted. Aquí le explicamos cuánto dura, qué condiciones tiene, cómo es el proceso y qué debe revisar al recibir su compra.",
        grupos: [
            {
                titulo: "Plazos de garantía",
                texto: "Las laptops, computadoras, monitores e impresoras de marca tienen 12 meses de garantía, o lo que indique la marca. El mismo plazo tienen los componentes (procesadores, memorias, discos, tarjetas madre y tarjetas de video), los UPS, los reguladores y los equipos de red, como routers, switches y access points. Los periféricos, como mouse, teclados, parlantes, audífonos y cámaras web, y otros accesorios tienen 3 meses. Las tintas, los tóners, los cables, el software y las baterías de reemplazo tienen garantía de funcionamiento. El plazo empieza a contar desde la fecha de su factura y no se reinicia si reparamos el equipo por garantía. A las empresas les entregamos además un certificado de garantía con los números de serie de cada equipo.",
            },
            {
                titulo: "Condiciones de la garantía",
                texto: "Para usar la garantía necesitamos su factura de compra o el número de factura. El producto debe haberse usado de forma adecuada, según las instrucciones del fabricante, y en un ambiente adecuado. Las computadoras, impresoras y demás equipos que se conectan a la corriente deben haber estado protegidos por un UPS o un regulador de voltaje. Los sellos de garantía y el número de serie deben estar intactos.",
            },
            {
                titulo: "Proceso de garantía",
                texto: "Escríbanos por WhatsApp o traiga el producto a nuestra tienda en Cuenca con su factura (o el número de factura), sus accesorios y una descripción corta de la falla. Le entregamos una orden de trabajo con un número, con el que puede preguntarnos en qué estado está su equipo, y le damos el diagnóstico en un máximo de 48 horas hábiles. Si la falla es de fábrica, reparamos el mismo equipo sin costo para usted. En las marcas que tienen centro de servicio autorizado (CAST), como HP, Lenovo o Epson, primero se verifica que la falla sea de fábrica y después se envía el equipo a la marca; este trámite toma de 2 a 3 semanas como mínimo. Si la falla no es de fábrica, le explicamos el motivo y le cotizamos la reparación. Solo se cobra la revisión y los repuestos si usted lo autoriza. La garantía es la reparación del mismo equipo: Skynet Smart no se compromete a cambiarlo por un producto nuevo. Mientras su equipo está en garantía no entregamos un equipo de reemplazo, salvo que su empresa tenga con nosotros un contrato de alquiler o de soporte 24/7. Si compró desde otra ciudad y allí hay un centro de servicio autorizado de la marca, no necesita traernos ni enviarnos el equipo: le asesoramos sin costo para que lo lleve directamente a ese centro con su factura de compra. Si nos lo envía desde otra ciudad, el envío de ida y de regreso lo paga usted, también cuando la falla es de fábrica.",
            },
            {
                titulo: "Si su equipo no se puede reparar",
                texto: "Si su equipo está en garantía y la falla es de fábrica, lo enviamos a la marca, que se encarga de darle solución. Si el plazo de garantía ya terminó o la falla no es de fábrica, lo revisamos y lo reparamos en nuestro servicio técnico, con una cotización que usted aprueba antes. Y si después de intentarlo el equipo ya no tiene arreglo, se lo explicamos con claridad y le ayudamos a elegir otro que se ajuste a lo que necesita.",
            },
            {
                titulo: "Lo que la garantía no cubre",
                texto: "La garantía no cubre golpes, caídas, pantallas rotas, mal uso, mala manipulación o descuido, ni daños por humedad, líquidos, polvo excesivo o insectos. Tampoco cubre daños por variaciones de voltaje o instalaciones eléctricas en mal estado, ni los equipos que se conectaron a la corriente sin la protección de un UPS o un regulador. Quedan fuera los equipos abiertos o reparados por personas ajenas a Skynet Smart o al servicio técnico de la marca; los que tienen los sellos de garantía o el número de serie rotos, retirados, cambiados o sobre etiquetados; y las impresoras con tintas o tóners recargados o genéricos, o con sistema de tinta continua adaptado. No cubre virus, programas, sistemas operativos, configuraciones ni daños causados por manipular el software, ni el desgaste normal por el uso, como rayones o baterías que duran menos con el tiempo. La garantía cubre el equipo, no la información guardada en él: respalde sus archivos antes de entregarnos un equipo para revisión.",
            },
            {
                titulo: "Política de devoluciones",
                texto: "No aceptamos devoluciones. Una vez entregado el producto, no devolvemos el dinero ni lo cambiamos por otro. Por eso, antes de comprar, pregúntenos todo lo que necesite por WhatsApp o en la tienda: le ayudamos a elegir el producto correcto para que compre con seguridad. Si el producto tiene un defecto de fábrica, lo cubre la garantía que se explica en esta página.",
            },
            {
                titulo: "Revise su compra al recibirla",
                texto: "Revise el producto en el momento en que lo recibe: que sea el que pidió y que venga completo, con sus cables, cartuchos, drivers, manuales y demás accesorios. Después de la entrega no reponemos piezas ni accesorios faltantes.",
            },
            {
                titulo: "Dónde atendemos su garantía",
                texto: `En nuestra tienda de ${TIENDA.direccion}, de ${TIENDA.horario}. También puede llamarnos al ${TIENDA.telefonos}.`,
            },
        ],
        cierre: "¿Necesita usar su garantía o tiene una duda antes de comprar?",
        mensajeWhatsApp: "Hola Skynet Smart, necesito ayuda con una garantía",
    },
};

// Las que se publican (scripts/generar-catalogo.mjs: páginas, sitemap y llms.txt)
export const PAGINAS_PUBLICADAS = Object.fromEntries(Object.entries(PAGINAS).filter(([, p]) => !p.oculta));
