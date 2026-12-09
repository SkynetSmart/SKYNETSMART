# Plan para hacernos conocer: que la gente nos encuentre y venga a comprar

Fecha: 8 de diciembre de 2026. Tienda: Skynet Smart (skynetsmart.com.ec), Manuel Vega 7-32, Cuenca.

La meta es concreta: más personas que buscan tecnología en Cuenca y Ecuador encuentran Skynet Smart (en Google, en Maps, en ChatGPT y similares, y en redes), entran a la web y terminan escribiendo por WhatsApp o visitando la tienda.

El plan tiene un orden a propósito: primero que la tienda aguante visitas, después que los buscadores puedan leerla, luego aparecer en Cuenca (Maps), y recién entonces producir contenido y campañas. Invertir en atraer gente a una web que no se puede leer o que se cae es tirar el esfuerzo.

---

## 0. Que la tienda aguante visitas (resuelto el 9 de diciembre)

**El riesgo:** Firestore en plan gratuito permite 50.000 lecturas al día, y cada visita al inicio leía el catálogo completo (521 productos = 521 lecturas). Con unas 96 visitas al día se agotaba la cuota y la web dejaba de mostrar productos hasta el día siguiente. Cualquier campaña que funcionara la habría tumbado.

**Corrección:** el 8 de diciembre escribí que la tienda estaba caída. No era así: la web seguía mostrando productos. Lo que respondía `429 Quota exceeded` era la API REST de Firestore que usaban mis pruebas. El riesgo de fondo sí era real.

**El plan Blaze queda descartado por ahora.** En su lugar, la solución es un catálogo en caché:

- Un generador en GitHub Actions lee Firestore **una vez** y publica `catalogo.json`, una página por producto y el `sitemap.xml`.
- Corre al subir cambios, cada 2 horas de 8:00 a 18:00 (hora de Ecuador) y cuando se lo pide a mano desde la pestaña Actions (por ejemplo, después de cambiar precios en admin).
- La web lee `catalogo.json` (GitHub lo guarda en caché 10 minutos) y no toca Firestore. Si el archivo faltara, vuelve a Firestore como antes.
- La ficha de producto hace **una** lectura en vivo para confirmar precio y stock.

| | Antes | Ahora |
|---|---|---|
| Visita al inicio | 521 lecturas | 0 |
| Ficha de producto | hasta 25 lecturas | 1 |
| Generador | — | ~521 por corrida, ~7 corridas al día ≈ 3.600 |
| Visitas al día antes de agotar la cuota | ~96 | ~45.000 fichas vistas |

Pendiente: el panel de administración (`admin.html`) todavía lee el catálogo completo en 3 lugares. Con uso normal de una o dos personas no es problema, pero conviene no dejarlo abierto recargando.
---

## 1. Que los buscadores y las IA puedan leer la tienda (semanas 1–2)

### Lo que ven hoy Google, Bing, ChatGPT y WhatsApp

| Hallazgo | Impacto | Evidencia |
|---|---|---|
| Las categorías usan rutas con `#` (`#/c/redes`). Google ignora lo que va después del `#`, así que **ninguna categoría existe para Google**. | Alto | Router en `JS/catalogo.js` |
| La ficha de producto llega vacía: título "Producto - Skynet Smart" y canonical `producto.html` sin id. El nombre, precio y descripción solo aparecen después de que corre JavaScript y consulta Firestore. Bing (fuente de ChatGPT y Copilot), Brave (Claude), Perplexity y la mayoría de rastreadores de IA **no ejecutan JavaScript**: ven cientos de páginas idénticas y vacías. | Alto | `producto.html` líneas 8–14 |
| **Al compartir un producto por WhatsApp o Facebook, la vista previa muestra "Producto - Skynet Smart" con el logo**, no la foto ni el precio del producto. Las vistas previas también se leen sin JavaScript. Para una tienda que vende por WhatsApp, esto pesa. | Alto | Mismo motivo |
| El sitemap solo tiene la página de inicio. | Alto | `sitemap.xml` |
| El título del inicio es solo "Skynet Smart": no dice qué vendemos ni dónde. | Medio | `index.html` línea 8 |
| El buscador que pude consultar no devolvió ninguna página de skynetsmart.com.ec con `site:`. No es Google, así que hay que confirmarlo en Search Console, pero apunta a que el sitio está casi sin indexar. | A confirmar | Búsqueda `site:skynetsmart.com.ec` |
| Lo que está bien: HTTPS, dominio propio, `robots.txt` permite a todos los buscadores y a los bots de IA, datos estructurados `ComputerStore` con dirección, teléfono y redes, GA4 con eventos de venta. | — | — |

### 1.1 Catálogo publicado como páginas reales

**Estado (9 de diciembre):** hecho `catalogo.json`, las 521 páginas de producto, el sitemap y las redirecciones. Faltan las páginas de categoría, `llms.txt` y el feed de productos.

Un generador (script que corre solo en GitHub, varias veces al día y también a mano desde la pestaña Actions) lee Firestore una vez y publica:

- **`/catalogo.json`**: lo que lee la web en lugar de Firestore (resuelve el punto 0).
- **Una página real por producto**, con dirección legible: `/p/1024-switch-tp-link-tl-sg1016d-16-puertos-gigabit.html` (el número es el código del producto; si cambia el nombre, la dirección vieja redirige sola).
  - Título, descripción, foto, precio con IVA y disponibilidad escritos en el HTML.
  - Vista previa correcta en WhatsApp y Facebook (foto, nombre y precio).
  - Datos estructurados `Product` con precio y disponibilidad (Google puede mostrar precio y "En stock" en los resultados).
  - Migas de pan: Inicio › Computadoras › Laptops.
  - Por encima, la misma interactividad de hoy (carrito, señal, galería).
- **Una página real por categoría y subcategoría**: `/c/computadoras/`, `/c/componentes/ram/`, con la lista de productos como enlaces en HTML y un párrafo propio (qué hay, para quién, rangos de precio).
- **`sitemap.xml` completo** con fecha de última modificación real.
- **`llms.txt`**: resumen de la tienda para asistentes de IA (qué vendemos, dónde, envíos, pagos, enlaces a categorías y a la página de preguntas frecuentes).
- **Feed de productos** para Google Merchant Center y para el catálogo de Meta (Facebook, Instagram y WhatsApp Business). Un solo archivo sirve para los tres.

Las direcciones viejas con `#/c/...` siguen funcionando: redirigen a la nueva. La ficha `producto.html?id=` también redirige a la página nueva del producto.

### 1.2 Arreglos rápidos de página
- Título del inicio: "Skynet Smart | Laptops, impresoras y tecnología en Cuenca, Ecuador" (hecho).
- Descripciones únicas por categoría y producto (no la misma frase en todas).
- Datos estructurados del negocio: horario (lunes a viernes 9:00–18:00, sábados 9:00–13:00; hecho), medios de pago (efectivo, transferencia y tarjeta), coordenadas, enlace a Maps y `areaServed: Ecuador`.
- Páginas que hoy faltan y que Google y las IA usan para decidir si confían en una tienda:
  - **Sobre nosotros**: historia, local en Cuenca, fotos reales. Razón social y RUC solo si el dueño lo aprueba (es un RUC de persona natural e incluye su cédula).
  - **Preguntas frecuentes**: envíos (a todo Ecuador; costo y tiempo según el destino, se cotiza por WhatsApp), pagos (efectivo, transferencia y tarjeta), retiro en local, factura, garantía, devoluciones.
  - **Garantía y devoluciones**: también lo pide la ley de defensa del consumidor.

### 1.3 Registrar el sitio en los índices
- **Google Search Console**: verificar el dominio y enviar el sitemap.
- **Bing Webmaster Tools**: importar desde Search Console en 2 minutos. Bing es el índice del que tiran ChatGPT y Copilot.
- **Brave Search**: enviar la URL (la usa Claude).

**Listo cuando:** Search Console muestra las páginas de producto y categoría como indexadas, y una prueba de resultados enriquecidos de una ficha muestra el precio.

---

## 2. Aparecer en Cuenca: Google Maps y reseñas (semanas 1–4, en paralelo)

Para una tienda física, esto suele traer más compradores que todo lo demás junto: quien busca "tienda de computadoras cerca de mí" o "UPS Cuenca" ve primero el mapa.

- **Perfil de Empresa de Google** (Google Business Profile): ya existe y lo administra el dueño. Revisar con él:
  - Que esté verificado.
  - Categoría principal "Tienda de informática"; secundarias: "Servicio de reparación de computadoras", "Tienda de impresoras", "Proveedor de equipos de redes" (las que apliquen).
  - Horario lunes a viernes 9:00–18:00 y sábados 9:00–13:00, fotos del local por dentro y por fuera, del mostrador y del equipo.
  - Cargar los productos estrella y los servicios con precio.
  - Una publicación por semana (la oferta o el producto de la semana).
- **Reseñas, el factor que más pesa en el mapa:**
  - Después de cada venta, enviar por WhatsApp el enlace directo para reseñar (se saca del perfil).
  - Responder todas las reseñas, también las malas.
  - Meta: 30 reseñas reales en 3 meses.
  - Nunca comprar reseñas ni ofrecer descuentos a cambio de 5 estrellas: Google las borra y puede suspender el perfil.
- **Mismos datos en todas partes:** mismo nombre, dirección y teléfono en la web, Google, Facebook, Instagram, TikTok, Apple Maps, Bing Places y directorios locales. Las diferencias confunden a Google y a las IA.

**Listo cuando:** el perfil está verificado, con horario, 20+ fotos, productos cargados y las primeras 10 reseñas.

---

## 3. Que las IA nos recomienden (meses 1–3)

Cuando alguien le pregunta a ChatGPT o a Gemini "¿dónde compro una laptop en Cuenca?", la respuesta sale de lo que esos sistemas pueden leer: páginas indexadas, perfiles de Google, reseñas y menciones en otros sitios. Hoy no pueden leer nuestra web (punto 1), así que primero va eso.

Después:
- **Respuestas que se puedan citar tal cual:** la página de preguntas frecuentes y las guías empiezan cada sección con la respuesta directa, con datos concretos ("Enviamos a todo Ecuador; el costo y el tiempo dependen del destino y se confirman por WhatsApp antes de pagar") y fecha de actualización.
- **La misma descripción en todos lados:** "Skynet Smart, tienda de tecnología en Cuenca (Manuel Vega 7-32) con envíos a todo Ecuador. Laptops, componentes, impresoras, redes, protección eléctrica y servicio técnico." Igual en la web, Google, redes y directorios.
- **Menciones en otros sitios:** directorios de negocios de Cuenca, la Cámara de Comercio, notas en medios locales, colaboraciones con creadores de Cuenca. Las IA recomiendan a quien varias fuentes independientes nombran.
- **Revisión mensual:** las mismas 10 preguntas en ChatGPT, Gemini y Perplexity, 3 veces cada una. Anotar si aparecemos y quién aparece en nuestro lugar:
  1. ¿Dónde comprar una laptop en Cuenca, Ecuador?
  2. Tienda de computadoras confiable en Cuenca
  3. ¿Dónde comprar un UPS en Cuenca?
  4. Mantenimiento de laptop en Cuenca, precio
  5. ¿Qué laptop comprar para la universidad en Ecuador?
  6. Tintas y suministros de impresora en Cuenca
  7. Access point o router para oficina en Cuenca
  8. Tienda de componentes de PC en Cuenca
  9. ¿Skynet Smart es confiable?
  10. Comprar tecnología en Cuenca con envío a todo Ecuador

---

## 4. Contenido: qué publicar para atraer compradores (desde el mes 1)

Cada pieza tiene que hacer una de dos cosas: responder algo que la gente ya busca en Google (**buscable**) o hacerse compartir en redes (**compartible**). Lo ideal es que haga ambas. La ventaja que nadie más tiene: **catálogo real con precios y stock de hoy en Cuenca**, más la experiencia del servicio técnico (qué se daña, qué conviene).

### Cinco pilares (salen del catálogo y de los servicios)

| Pilar | Por qué | Piezas iniciales |
|---|---|---|
| **Elegir laptop o PC** | Es lo de mayor ticket y lo más consultado. | Qué laptop comprar para la universidad en Ecuador (con modelos y precios reales del catálogo, actualizada cada mes). Laptop para oficina vs. para diseño. i5 vs. i7: cuándo vale la pena. |
| **Protección eléctrica** | Ecuador vivió cortes largos en 2024 y la gente recuerda equipos dañados. Pocas tiendas lo explican bien. | **Calculadora "¿qué UPS necesito?"** (herramienta interactiva en la web: eliges tus equipos y te dice la potencia y el modelo del catálogo). UPS vs. regulador: qué protege cada uno. |
| **Impresión** | Compra repetida (tintas) y consultas constantes. | **Calculadora de costo por página**: cartucho vs. sistema continuo vs. tanque. Qué impresora conviene para un negocio pequeño. |
| **Redes y seguridad** | "El WiFi no llega" es un problema universal; ticket medio. | WiFi que no llega a toda la casa: repetidor, mesh o access point. Cámaras de seguridad: qué microSD usar y cuántos días graba. |
| **Servicio técnico** | Trae gente al local y genera confianza para comprar después. | Mantenimiento de laptop: qué incluye y cuánto cuesta (con precios publicados). Cambiar a SSD: cuánto mejora una laptop vieja. |

**Las calculadoras** son las piezas con más potencial: se buscan, se comparten, otros sitios las enlazan y terminan recomendando productos del catálogo con precio. Son una herramienta propia, no un artículo más.

### Prioridad (puntuación: impacto en clientes 40 %, relación con lo que vendemos 30 %, búsquedas 20 %, esfuerzo 10 %)

| Pieza | Tipo | Puntaje |
|---|---|---|
| Página de preguntas frecuentes (envíos, pagos, garantía) | Buscable, confianza | 8,9 |
| Calculadora "¿qué UPS necesito?" | Buscable y compartible | 8,6 |
| Qué laptop comprar para la universidad en Ecuador | Buscable | 8,4 |
| Mantenimiento de laptop en Cuenca: qué incluye y precio | Buscable, local | 8,2 |
| Calculadora de costo por página de impresión | Buscable y compartible | 7,6 |
| WiFi que no llega: repetidor, mesh o access point | Buscable | 7,1 |

### Ritmo y distribución
- **Una pieza principal cada dos semanas** en la web (en `/guias/`).
- Mezcla aproximada: 60 % buscable, 30 % compartible, 10 % pruebas de formatos nuevos.
- **Crear una vez, distribuir varias:** cada guía se convierte en 3–5 videos cortos para TikTok, Instagram y estados de WhatsApp (por ejemplo: "¿Esta laptop sirve para la U?", "Qué pasa si conectas la PC sin UPS"), con el enlace a la guía. Las redes son prestadas; la web y la lista de contactos de WhatsApp son nuestras, y todo debe llevar a ellas.
- **Calendario de temporadas:**
  - Agosto–septiembre: vuelta a clases en la Sierra (guía de laptops).
  - Marzo y septiembre: semestres universitarios.
  - Noviembre: CyberDay y Black Friday.
  - Diciembre: Navidad (regalos tecnológicos por rango de precio).

---

## 5. Precios y ofertas que atraen sin regalar margen

Aquí no aplica la lógica de planes por suscripción. En una tienda, el precio trabaja de otra forma: hay que mostrarlo claro, comparar bien y dar razones para comprar aquí en vez de en una cadena o en Mercado Libre.

- **Precio único, final y visible:**
  - Seguir mostrando el precio con IVA incluido en texto, en todas las páginas, feeds y en Google.
  - Un precio que una IA o Google no pueden leer no compite.
  - No cobrar recargos según el medio de pago: la resolución JPRFM-2026-048-T lo prohíbe.
  - En la web y en los anuncios solo se dice "aceptamos tarjeta", sin mencionar recargos.
- **Servicios con tres niveles y precios publicados** (bueno, mejor, completo). Por ejemplo, para mantenimiento de laptop:
  - **Básico:** limpieza, pasta térmica y revisión.
  - **Completo:** básico más sistema optimizado y respaldo.
  - **Completo + SSD:** con el disco incluido.

  El nivel del medio se destaca como recomendado. Publicar precios de servicios casi nadie lo hace en Cuenca, y es justo lo que la gente busca.
- **Kits en lugar de descuentos:**
  - "Kit universitario" (laptop + mouse + funda + configuración).
  - "Kit home office".
  - "Kit protección" (UPS + regulador).

  Suben el valor de cada venta, se comparan menos con otras tiendas y sirven de contenido y de oferta en redes.
- **Valor agregado antes que rebaja:**
  - Configuración inicial gratis.
  - Entrega gratis dentro de Cuenca sobre un monto.
  - Garantía explicada por escrito.

  Una rebaja permanente acostumbra al cliente a esperar descuentos; un servicio incluido no.
- **Revisar los precios de la competencia una vez al mes**, en los 20 productos más vistos (los da GA4), frente a Mercado Libre y las cadenas. No es para igualar siempre: es para saber dónde estamos caros sin razón y dónde ya somos la mejor opción (eso se comunica).
- **Ofertas con fecha** (CyberDay, Black Friday, vuelta a clases), no permanentes.
- **Recomienda a un amigo:** quien trae un cliente recibe un mantenimiento gratis. Se lleva por WhatsApp, sin sistema nuevo.

---

## 6. Canales para llegar a la gente

| Canal | Para qué | Costo |
|---|---|---|
| Google (búsqueda + Maps) | Gente que ya quiere comprar | Gratis (puntos 1 y 2) |
| WhatsApp Business: catálogo + estados | Clientes actuales y sus contactos | Gratis (con el feed del punto 1.1) |
| Facebook Marketplace e Instagram Shopping | Muy usado en Ecuador para tecnología | Gratis (mismo feed) |
| TikTok e Instagram Reels | Darse a conocer en Cuenca | Tiempo (sale del contenido del punto 4) |
| Convenios con universidades e institutos de Cuenca | Kit universitario, descuento estudiantil con fecha | Bajo |
| Empresas y oficinas pequeñas | Contrato mensual de mantenimiento + compra de equipos | Bajo (visitas y WhatsApp) |
| Anuncios pagados (Google o Meta, local) | Acelerar cuando todo lo anterior funcione | Desde $5 al día, **solo después** de que la web aguante visitas y mida conversiones |

---

## 7. Cómo medimos

Un número por mes, en una hoja simple:
- Visitas desde Google (Search Console) y páginas indexadas.
- Clics a WhatsApp desde la web (evento `generate_lead` en GA4) y pedidos enviados desde el carrito (`begin_checkout`).
- Llamadas, solicitudes de ruta y visitas al perfil en Google Maps.
- Número de reseñas y calificación promedio.
- Cuántas de las 10 preguntas del punto 3 nos mencionan (sobre 3 intentos cada una).
- Ventas que dicen "los vi en Google / TikTok / me recomendaron": preguntarlo en cada venta por WhatsApp y anotarlo.

---

## 8. Hoja de ruta

| Cuándo | Qué | Quién |
|---|---|---|
| **Hecho** | Catálogo en caché (`catalogo.json`), 521 páginas de producto, sitemap, redirecciones, título del inicio | Yo |
| **Ahora** | Activar GitHub Pages con "GitHub Actions" y subir los cambios | Tú |
| **Semana 1** | Páginas de categoría | Yo |
| **Semana 1** | Search Console, Bing Webmaster y perfil de Google Maps | Tú (te guío paso a paso) |
| **Semana 2** | Preguntas frecuentes, Sobre nosotros, Garantía y devoluciones, `llms.txt`, feed de productos | Yo, con tus datos |
| **Semana 2** | Pedir reseñas después de cada venta (mensaje listo para copiar) | Tú |
| **Semanas 3–4** | Calculadora de UPS + primera guía (laptops para la universidad) + página de servicios con precios | Yo, con tus precios |
| **Mes 2** | Catálogo en WhatsApp Business, Facebook e Instagram; kits; primeros videos | Ambos |
| **Mes 3** | Calculadora de impresión, guía de WiFi, revisión de resultados y decidir anuncios pagados | Ambos |

## 9. Lo que necesito de ti

1. Que el dueño decida si se publican razón social y RUC en "Sobre nosotros".
2. Precios de los servicios técnicos (para la página de servicios y los tres niveles).
3. Crear la cuenta de Google Search Console (pasos en el mensaje del 9 de diciembre).
