# Plan de acción: que nos encuentren y nos compren

Skynet Smart · Manuel Vega 7-32, Cuenca · skynetsmart.com.ec
Preparado el 9 de diciembre de 2026. Cubre de diciembre de 2026 a marzo de 2027.

Este documento es la lista de tareas. El porqué de cada una está en [plan-crecimiento.md](plan-crecimiento.md).

---

## Dónde estamos

**Ya hecho**
- La web aguanta visitas: el catálogo se publica como archivo y las visitas ya no gastan lecturas de Firebase.
- 521 páginas de producto que Google, Bing y WhatsApp pueden leer: título, foto y precio en cada una.
- Mapa del sitio con todos los productos.
- Datos de la tienda para Google: dirección, teléfono, horario y medios de pago.
- Search Console y Bing Webmaster creados.
- Google Analytics guarda los datos 14 meses.
- La web mide los pedidos que salen por WhatsApp.

**Lo que falta para que funcione**
1. Que la publicación automática termine bien (arreglo listo; falta subirlo).
2. Que Google nos muestre en el mapa con buena información y reseñas.
3. Que haya páginas que respondan lo que la gente busca: categorías, guías y preguntas frecuentes.
4. Que los productos aparezcan donde la gente ya mira: Google, WhatsApp, Instagram, Facebook y TikTok.
5. Darle a la gente una razón para comprar ahora: ofertas por temporada y kits.

---

## Las tres ideas que guían el plan

- **Cuenca primero, Ecuador después.** La mayoría de compradores de una tienda física llega por Google Maps y por recomendación. El mapa y las reseñas pesan más que cualquier otra cosa.
- **Cada camino termina en WhatsApp.** Anuncio, publicación, guía o ficha de producto: todo lleva al botón de WhatsApp con el pedido ya escrito.
- **Medir antes de pagar publicidad.** Primero confirmamos de dónde llegan los pedidos. Después ponemos dinero en lo que funciona.

---

## Semana 1 (9 al 13 de diciembre): dejar todo listo

| Tarea | Quién | Cómo saber que está hecho |
|---|---|---|
| Subir el arreglo de la publicación automática (commit y push) | Claude hizo el commit, tú haces el push | En la pestaña Actions, "Publicar sitio" termina en verde y `skynetsmart.com.ec/catalogo.json` abre |
| Enviar el sitemap en Search Console y en Bing | Tú | Search Console muestra "Correcto" y unas 522 URL descubiertas |
| Google Analytics: excluir el tráfico de la tienda (`generate_lead` ya está como evento clave) | Tú | El filtro "Internal Traffic" está "Activo" |
| Revisar el perfil de Google Maps con el jefe (lista de abajo) | Jefe | Todos los puntos de la lista marcados |
| Empezar a pedir reseñas después de cada venta (mensaje de abajo) | Quien atiende | Primeras 3 reseñas nuevas |
| Preguntar "¿Cómo nos encontró?" en cada chat de WhatsApp y anotarlo | Quien atiende | Una hoja simple con fecha, producto y respuesta |

### Lista para el perfil de Google Maps (para el jefe)
- [ ] Perfil verificado y sin duplicados (buscar "Skynet Smart Cuenca" en Maps).
- [ ] Categoría principal: "Tienda de informática". Secundarias, solo las reales: "Servicio de reparación de computadoras", "Tienda de impresoras" y "Proveedor de equipos de redes".
- [ ] Horario: lunes a viernes de 9:00 a 18:00 y sábados de 9:00 a 13:00. Marcar los feriados en "Horario especial" cuando la tienda cierre.
- [ ] Enlace a la web con seguimiento: `https://skynetsmart.com.ec/?utm_source=google&utm_medium=organic&utm_campaign=perfil_maps` (así Analytics separa las visitas que vienen del mapa).
- [ ] Teléfono de WhatsApp igual al de la web: +593 98 802 4097.
- [ ] 20 fotos reales o más: fachada (para que la reconozcan al llegar), interior, mostrador, equipo de trabajo y productos en la vitrina.
- [ ] Productos: los 10 más vendidos, con foto, precio y enlace a su página en la web.
- [ ] Servicios: los que la tienda realmente ofrece (mantenimiento, reparación, redes…), con precio si se puede.
- [ ] Una publicación por semana: oferta o producto de la semana, con foto y enlace.
- [ ] Responder todas las reseñas, también las malas, en menos de 48 horas.

### Mensaje para pedir reseñas (enviar después de entregar)
> ¡Gracias por comprar en Skynet Smart! Si quiere contarnos cómo le fue, puede dejar su opinión aquí: [enlace de reseñas del perfil]. Su comentario sincero nos ayuda mucho.

Enviarlo a todos los clientes, no solo a los contentos. No ofrecer descuentos ni regalos a cambio de una reseña: Google borra esas reseñas y puede suspender el perfil.

---

## Semanas 2 y 3 (14 al 24 de diciembre): páginas que responden y ritmo en redes

No hacemos campaña de Navidad ni de fin de año. Estas semanas se usan para dejar la web lista para que Google la muestre.

| Tarea | Quién | Detalle |
|---|---|---|
| Página de preguntas frecuentes | Claude | Envíos (a todo Ecuador; costo y tiempo según destino), pagos (efectivo, transferencia y tarjeta), retiro en tienda, factura, garantía y devoluciones |
| Páginas de categoría (laptops, impresoras, UPS, redes, componentes…) | Claude | Que Google pueda mostrar "laptops en Cuenca" con nuestra página de laptops |
| Publicar 3 veces por semana en Instagram, Facebook y TikTok | Tú | Un producto por publicación: video corto de 15 a 30 segundos mostrándolo en la mano, con precio y "Escríbenos por WhatsApp" |
| Estados de WhatsApp con los mismos productos | Quien atiende | Los clientes que ya tienen el número los ven sin costo |
| Primera publicación semanal en el perfil de Google Maps | Tú, con la cuenta del jefe | Producto de la semana con foto y enlace a su página |

Nota sobre precios: en la web y en las redes solo se dice "aceptamos tarjeta", sin recargos. Los costos de envío no se publican; se cotizan por WhatsApp.

---

## Semanas 4 y 5 (26 de diciembre al 9 de enero): aparecer donde la gente busca productos

| Tarea | Quién | Para qué |
|---|---|---|
| Feed de productos (un archivo con los 521 productos que se actualiza solo) | Claude | Lo usan Google Merchant Center y el catálogo de Meta |
| Google Merchant Center | Tú, con guía | Que los productos salgan gratis en la pestaña Shopping de Google. Antes hay que confirmar que Ecuador ya tiene habilitadas las fichas gratuitas |
| Catálogo de Meta y catálogo de WhatsApp Business | Tú, con guía | Que los clientes vean productos y precios dentro de WhatsApp, Instagram y Facebook |
| `llms.txt` y página "Sobre nosotros" | Claude (RUC solo si el jefe aprueba) | Que ChatGPT, Gemini y Copilot sepan quiénes somos y qué vendemos |
| Enlaces con seguimiento en todas las biografías | Tú | Instagram: `?utm_source=instagram&utm_medium=bio` · TikTok: `?utm_source=tiktok&utm_medium=bio` · Facebook: `?utm_source=facebook&utm_medium=bio` |

---

## Enero: contenido que trae compradores todo el año

Contenido que responde lo que la gente busca antes de comprar. Cada pieza termina con los productos de la tienda que sirven para eso.

| Pieza | Qué busca la gente | Prioridad |
|---|---|---|
| ¿Qué UPS necesito? Calculadora: elige tus equipos y te dice cuántos VA | "qué UPS comprar", "UPS para PC" | 1 |
| Guía: laptop para estudiar, para trabajar o para diseño, con precios en Ecuador | "mejor laptop calidad precio Ecuador" | 1 |
| Tinta continua o cartuchos: cuánto cuesta imprimir cada hoja | "impresora tinta continua Epson precio" | 2 |
| WiFi que no llega: repetidor, mesh o access point | "mejorar WiFi casa" | 2 |
| Mantenimiento de laptop: cuándo hacerlo y cuánto cuesta | "mantenimiento laptop Cuenca" | 2 |

En redes, cada guía se convierte en 3 a 5 videos cortos. Ejemplo: "¿Qué UPS necesito para mi PC gamer?" en 30 segundos, con el enlace a la calculadora.

### Ventas a empresas en Cuenca
Oficinas, consultorios, colegios y negocios compran UPS, impresoras, redes, cámaras y mantenimiento, y repiten.
- Hacer una lista de 20 negocios cercanos por semana.
- Visitarlos o escribirles con una oferta concreta: "Revisión gratis de su red y sus UPS" o "Plan de mantenimiento trimestral".
- Una página "Para empresas" en la web con formulario de cotización por WhatsApp (Claude la hace).

---

## Febrero y marzo: medir y poner dinero donde funciona

Con 6 a 8 semanas de datos en Analytics, en Search Console y en la hoja de "¿Cómo nos encontró?":

- **Si Maps trae más clientes:** más fotos, más publicaciones y más reseñas.
- **Si las búsquedas de Google traen visitas pero pocos pedidos:** mejorar esas páginas (precio, fotos, botón de WhatsApp).
- **Prueba de publicidad pagada pequeña ($5 diarios durante 2 semanas, uno a la vez):**
  - Meta, anuncios "Enviar mensaje por WhatsApp" con los 5 productos más vendidos, solo en Cuenca.
  - Google, búsqueda de "laptops Cuenca", "impresoras Cuenca" y "UPS Cuenca".
  - Se sigue solo con el que traiga pedidos a menor costo.
- **Regreso a clases en la Costa (abril):** como enviamos a todo Ecuador, preparar en marzo una campaña de laptops y útiles tecnológicos para Guayaquil, Manabí y El Oro.

---

## Qué medimos cada lunes (10 minutos)

| Número | Dónde se ve | Meta a marzo |
|---|---|---|
| Pedidos enviados por WhatsApp desde la web | Analytics → Eventos clave → `generate_lead` | Que suba mes a mes |
| Llamadas, "Cómo llegar" y clics a la web desde Maps | Perfil de Google → Rendimiento | Que suba mes a mes |
| Reseñas nuevas | Perfil de Google | 30 reseñas nuevas en 3 meses |
| Clics desde Google y páginas indexadas | Search Console → Rendimiento y Páginas | 400 o más páginas indexadas |
| Respuestas a "¿Cómo nos encontró?" | Hoja de WhatsApp | Saber qué canal trae más ventas |

---

## Lo que necesito para avanzar

1. Fotos reales del local y del equipo (para el perfil de Maps y la página "Sobre nosotros").
2. Precios de los servicios técnicos.
3. Los 10 productos más vendidos (para el perfil de Maps y las publicaciones).
4. La decisión del jefe sobre publicar razón social y RUC.
