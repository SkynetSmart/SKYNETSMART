# Plan de acción: que nos encuentren y nos compren

Skynet Smart · Manuel Vega 7-32, Cuenca · skynetsmart.com.ec
Actualizado el 14 de diciembre de 2026. Cubre de diciembre de 2026 a mayo de 2027 (6 meses).

El porqué de cada idea está en [plan-crecimiento.md](plan-crecimiento.md). Este documento dice qué hacer, quién lo hace, cómo y cuántas horas toma.

### Avance
- **11 de diciembre:** fotos de ImgBB copiadas al propio dominio (en curso: ImgBB es lento y se completan por partes).
- **11 de diciembre:** páginas de categoría listas (`/c/computadoras/`, `/c/impresoras/`, `/c/proteccion/`…, 12 en total), con título, texto, productos y preguntas frecuentes. Falta que la tienda revise los textos en `JS/categorias.js`.
- **11 de diciembre:** Search Console tiene datos desde el 8 de diciembre: 5 clics, 29 impresiones, posición media 8. Es el punto de partida de las metas.
- **11 de diciembre:** "Bajo pedido" listo. En admin, la sección **Productos sin stock** permite marcar cada agotado como Agotado, Bajo pedido o Descontinuado. Falta que la tienda los revise (etapa 0).
- **11 de diciembre:** los 190 nombres en MAYÚSCULAS se publican en formato normal ("Memoria RAM para Laptop Kingston 8GB"). Firestore no cambia y las direcciones de las fichas tampoco. Falta que la tienda revise la lista `Documentos\Skynet - Nombres de productos (revisar).txt`.
- **11 de diciembre:** el inicio tiene un bloque nuevo de unas 290 palabras: qué vendemos (con enlaces a las categorías), servicio técnico, cómo comprar y pagos, envíos y horario. Además, `skynetsmart.com.ec/llms.txt` resume la tienda para ChatGPT, Claude y otros asistentes; se genera solo en cada publicación.
- **11 de diciembre:** en admin, "Subir nuevo producto" pide el stock en unidades y no deja guardar sin él. Con 0 unidades hay que elegir Agotado o Bajo pedido, así ningún producto nuevo nace agotado por error.
- **14 de diciembre (tienda):** casi todos los agotados están revisados y se borraron los que sobraban. Los productos del perfil de Google están casi subidos, los servicios ya están puestos y las 20 fotos están en curso.
- **14 de diciembre:** admin renovado (detalle en la sección 9). El Excel de CAOS se sube una sola vez y muestra qué precios cambiaron, qué se agotó y qué volvió. La nueva sección **Editar productos** filtra borradores, productos sin foto, sin marca, con descripción corta o con código repetido. Los borradores ya no salen en la web hasta publicarlos.
- **14 de diciembre:** página `/preguntas-frecuentes/` publicada, con 11 preguntas sobre compras, pagos, envíos y servicio técnico, y enlazada desde el pie de página. Factura, garantía y devoluciones se agregan cuando el jefe las apruebe.
- **14 de diciembre:** archivos de productos listos para Google (`/productos-google.xml`, 276 productos) y Meta (`/productos-meta.xml`, 261 productos). Se generan solos en cada publicación, solo con productos disponibles, con precio y con foto. La marca se detecta del nombre en 192 de 276 productos.
- **14 de diciembre:** hoja "¿Cómo nos encontró?" creada en Claude, con una pestaña **Registro** para anotar cada chat y una pestaña **Resumen** que cuenta consultas, compras y ventas por origen.
- **14 de diciembre:** productos genéricos (código CAOS 2000). Pueden repetir el código, la web los identifica por su ID web y el Excel de CAOS ya no cambia su precio ni su stock: se manejan a mano en **Editar productos** → **Genéricos**. Antes, los dos genéricos recibían el precio y el stock de la fila genérica de CAOS ($16 y 655 unidades).
- **14 de diciembre:** fotos completas. Las 302 fotos principales y las 290 segundas fotos de ImgBB ya se sirven desde el propio dominio.
- **14 de diciembre:** la publicación automática no corre 6 veces al día como estaba programada. GitHub la ejecuta más o menos una vez al día, a cualquier hora. Para ver un cambio enseguida, usar "Publicar ahora" en admin. Hay dos arreglos posibles (sección 8).
- **14 de diciembre:** publicación automática con cron-job.org a las 8, 10, 12, 14, 16 y 18 h, y reglas de Firestore confirmadas: solo las 2 cuentas encargadas escriben en `productos` y el registro de cuentas está desactivado.
- **14 de diciembre:** Google Merchant Center configurado con el archivo `/productos-google.xml`. Los productos salen en **Fichas gratuitas** para Ecuador. Envíos y devoluciones quedan sin llenar: el costo de envío depende del destino. Falta revisar el diagnóstico.
- **15 de diciembre:** se quitan los rótulos "Descripción Comercial:" del inicio de las descripciones al publicar.
- **15 de diciembre (tienda):** códigos CAOS repetidos corregidos. Queda un solo genérico (código 2000), con precio y stock corregidos a mano.
- **15 de diciembre:** la calculadora "¿Qué UPS necesito?" estuvo publicada un día y se ocultó hasta que el jefe la apruebe. El código queda listo (`JS/calculadora-ups.js`; se activa en `JS/paginas.js`).
- **15 de diciembre:** "Protección eléctrica" pasa a llamarse **Energía y UPS** (la dirección `/c/proteccion/` no cambia), con botones de filtro: UPS, reguladores y multitomas, baterías, inversores, energía solar, generadores y material eléctrico. En admin, la herramienta **Ordenar subcategorías** propone la subcategoría de cada producto por su nombre. Los archivos para Google y Meta llevan la subcategoría. Textos de Laptops y Celulares corregidos.
- **16 de diciembre:** catálogo de Meta listo (282 productos, sin problemas, se actualiza cada día a las 19:00) y conectado a WhatsApp Business. Redes con botones de filtro: routers y WiFi mesh, switches, access point y repetidores, adaptadores de red, cableado y conectores, cámaras de seguridad y telefonía. "Ordenar subcategorías" ya propone las de Redes.

---

## 1. Objetivo

**Que en mayo de 2027 Skynet Smart reciba el doble de pedidos por WhatsApp que en diciembre de 2026, llegando desde Google, Google Maps y redes, en Cuenca y en el resto del país.**

Tres ideas guían todo el plan:
- **Cuenca primero, Ecuador después.** La mayoría de compradores de una tienda física llega por Google Maps y por recomendación. El perfil de Google y las reseñas pesan más que cualquier otra cosa.
- **Cada camino termina en WhatsApp.** Perfil de Google, publicación, guía o ficha de producto: todo lleva al botón de WhatsApp con el pedido ya escrito.
- **Medir antes de pagar publicidad.** Primero sabemos de dónde llegan los pedidos. Después ponemos dinero solo en lo que funciona.

---

## 2. Metas (al 31 de mayo de 2027)

| Meta | Hoy (diciembre 2026) | Meta a mayo 2027 | Dónde se mide |
|---|---|---|---|
| Pedidos por WhatsApp desde la web | Se mide en diciembre (evento `generate_lead`) | El doble que en diciembre | Analytics → Eventos clave |
| Reseñas en Google | 17 reseñas, 4,6 estrellas | 60 reseñas, 4,6 estrellas o más | Perfil de Google |
| Acciones en el perfil de Google (llamadas, "Cómo llegar", clics a la web) | 351 interacciones | 50 % más que el mismo período anterior | Perfil → Rendimiento |
| Páginas de la web que Google muestra | Por confirmar en Search Console | 450 o más | Search Console → Páginas |
| Clics desde Google a la web | Se mide en diciembre | El triple que en diciembre | Search Console → Rendimiento |
| Empresas clientes nuevas | — | 10 empresas, 3 con plan de mantenimiento | Hoja de clientes |
| Saber de dónde llega cada venta | No se anota | "¿Cómo nos encontró?" en todos los chats | Hoja de WhatsApp |

---

## 3. Auditoría SEO de la web (11 de diciembre de 2026)

### Lo que está bien
- `robots.txt` deja entrar a Google y apunta al mapa del sitio. El mapa del sitio tiene 522 páginas.
- Cada producto tiene su propia página con título, precio, foto y datos para Google (producto y ruta de navegación). Abren en 0,35 segundos.
- El inicio tiene título y descripción buenos, una sola etiqueta H1 y los datos de la tienda (dirección, horario, pagos).
- La web redirige `http` a `https`, y todas las imágenes del inicio tienen texto alternativo.

### Lo que hay que arreglar

| # | Problema | Impacto | Cómo lo vimos | Arreglo | Prioridad |
|---|---|---|---|---|---|
| 1 | **Las fotos tardan en cargar.** 303 productos tienen la foto en ImgBB, que a veces tarda 31 segundos o da error. | Alto: la gente se va antes de ver el producto, y Google mide la velocidad. | Medición directa: ImgBB tardó 31 s y respondió error 503; la web propia, 0,4 s. | **Hecho, falta publicarlo:** cada publicación copia las fotos a la web propia. Se completa en 1 o 2 días. | 1 |
| 2 | **Las categorías no existen para Google.** Las direcciones como `skynetsmart.com.ec/#/c/laptops` se ven como la misma página de inicio. | Alto: nunca saldremos en "laptops en Cuenca" o "UPS Cuenca". | Google ignora todo lo que va después de `#`. | Crear páginas reales: `/laptops/`, `/impresoras/`, `/ups/`, etc., con texto útil y sus productos. | 1 |
| 3 | **235 de 521 productos (45 %) dicen "Agotado".** Varios tienen foto nueva (Lenovo V15 i7, monitor HP 324PH, access point EAP620). | Alto: el cliente ve "agotado" y se va. Google Shopping no muestra productos agotados. | Revisión del catálogo publicado. | Revisar el stock en admin. Si se puede pedir al proveedor, mostrar "Bajo pedido" en vez de "Agotado" (lo hace Claude). | 1 |
| 4 | **Faltan páginas de confianza:** preguntas frecuentes, sobre nosotros, garantía y devoluciones, privacidad. | Medio: Google y los clientes premian a las tiendas que muestran quiénes son. | No existen (error 404). | Crear las 4 páginas. | 2 |
| 5 | **El inicio tiene poco texto** (unas 390 palabras), y casi todo son nombres de productos. | Medio: Google no tiene de qué agarrarse para búsquedas como "tienda de computadoras Cuenca". | Conteo de palabras del inicio. | Agregar secciones: servicios con detalle, por qué comprarnos, zonas de envío, preguntas cortas. | 2 |
| 6 | **184 productos tienen el nombre en MAYÚSCULAS.** | Bajo: en Google se ven como gritos y reciben menos clics. | Revisión del catálogo. | La publicación los escribe en formato normal, respetando siglas como HP, USB o RAM. | 3 |
| 7 | **No hay texto para las IA** (ChatGPT, Gemini, Copilot). | Bajo hoy, en aumento. | No existe `llms.txt`. | Crear `llms.txt` y la página "Sobre nosotros". | 3 |

**Falta revisar con sus datos:** en Search Console, cuántas páginas están indexadas, los informes de velocidad (Métricas web principales) y qué búsquedas ya nos traen visitas. Mándeme capturas de **Páginas** y **Rendimiento** a fin de diciembre.

---

## 4. Plan por etapas

**Quién:** "Tienda" es usted, el jefe o quien atiende. "Claude" es trabajo en sesiones como esta: usted revisa, hace el push y aprueba.

### Etapa 0: terminar lo empezado (11 al 13 de diciembre)

| Paso | Quién | Cómo | Horas |
|---|---|---|---|
| Publicar el arreglo de las fotos | Claude hace el commit; tienda hace el push | Push y revisar en Actions que "Publicar sitio" quede en verde | Tienda 0,25 · Claude 0,5 |
| Subir los 9 productos al perfil de Google | Tienda | Carpeta `Documentos\Skynet - Fotos para Google (productos)`, con fotos y fichas listas | Tienda 1,5 |
| Servicios en el perfil de Google | Tienda | "Editar servicios": mantenimiento y reparación, repotenciación, cámaras y redes, asesoría IT para empresas | Tienda 0,5 |
| Jefe como propietario y borrar la copia sin verificar | Tienda y jefe | ⋮ → Configuración → Personas y acceso. Antes de borrar la copia, mandar captura a Claude | Tienda 0,5 |
| Revisar los 235 productos agotados | Tienda | En admin, sección **Productos sin stock**: marcar cada uno como agotado, bajo pedido o descontinuado. Si en realidad hay stock, corregirlo en CAOS y sincronizar | Tienda 3 |
| Hoja "¿Cómo nos encontró?" | Tienda | Hoja simple con fecha, producto y respuesta. Se pregunta en cada chat | Tienda 0,5 |

### Etapa 1: una web que Google entiende (14 de diciembre al 9 de enero)

No hacemos campaña de Navidad ni de fin de año. Estas semanas se usan para dejar la web lista.

| Paso | Quién | Cómo | Horas |
|---|---|---|---|
| Páginas de categoría (`/laptops/`, `/impresoras/`, `/ups/`, `/redes/`, `/componentes/`…) | Claude; tienda revisa textos | Se generan solas en cada publicación: título "Laptops en Cuenca", texto corto útil, productos disponibles primero y preguntas frecuentes de la categoría. Se agregan al mapa del sitio y al menú | Claude 8 · Tienda 1,5 |
| "Bajo pedido" en lugar de "Agotado" | Claude | Nueva marca en admin y en la web, con botón "Consultar por WhatsApp" | Claude 2 |
| Nombres en mayúsculas a formato normal | Claude; tienda revisa una muestra | Al publicar, sin tocar Firestore | Claude 2 · Tienda 0,5 |
| Página de preguntas frecuentes | Claude; el jefe aprueba | Envíos (a todo Ecuador; costo y tiempo según destino), pagos (efectivo, transferencia y tarjeta), retiro en tienda, factura, garantía y devoluciones | Claude 3 · Tienda 1 |
| Página "Sobre nosotros" | Claude; tienda pone fotos y eslogan | Historia de más de 12 años, misión y visión elegidas por el jefe, fotos del local y del equipo. RUC solo si el jefe lo aprueba | Claude 2 · Tienda 2 |
| Más texto útil en el inicio y `llms.txt` | Claude | Servicios con detalle, por qué comprarnos, zonas de envío | Claude 2 |
| 20 fotos reales para el perfil de Google | Tienda | Fachada de día, interior, mostrador, equipo trabajando, vitrina. Con buena luz y sin filtros | Tienda 2 |
| Enlaces con seguimiento en las biografías de redes | Tienda | Instagram: `?utm_source=instagram&utm_medium=bio` · TikTok: `?utm_source=tiktok&utm_medium=bio` · Facebook: `?utm_source=facebook&utm_medium=bio` | Tienda 0,5 |

### Etapa 2: aparecer donde la gente busca productos (enero)

| Paso | Quién | Cómo | Horas |
|---|---|---|---|
| Archivo de productos para Google y Meta (feed) | Claude | Se genera solo en cada publicación, con los productos disponibles | Claude 3 |
| Google Merchant Center | Tienda, con guía de Claude | Que los productos salgan gratis en la pestaña Shopping de Google. Primero confirmamos que Ecuador ya tiene las fichas gratuitas | Tienda 2 · Claude 1 |
| Catálogo de Meta y de WhatsApp Business | Tienda, con guía | Que los clientes vean productos y precios dentro de WhatsApp, Instagram y Facebook | Tienda 2 |
| Calculadora "¿Qué UPS necesito?" (hecha y oculta; espera aprobación del jefe) | Claude | El cliente elige sus equipos y la página le dice cuántos VA necesita y qué UPS de la tienda le sirve | Claude 6 · Tienda 1 |
| Guía "Qué laptop comprar: estudio, oficina o diseño" | Claude; tienda revisa precios | Con los modelos de la tienda y sus precios | Claude 4 · Tienda 1 |
| Página "Para empresas" | Claude; el jefe define los servicios | Asesoría IT, redes, cámaras, UPS y planes de mantenimiento, con botón de cotización por WhatsApp | Claude 3 · Tienda 1 |
| Propuesta de mantenimiento para empresas | Claude; el jefe pone precios | Un documento de 1 página para llevar en las visitas | Claude 2 · Tienda 1 |

### Etapa 3: contenido y ventas a empresas (febrero)

| Paso | Quién | Cómo | Horas |
|---|---|---|---|
| Guía "Tinta continua o cartuchos: cuánto cuesta cada hoja" | Claude; tienda revisa | Con impresoras y tintas de la tienda | Claude 3 · Tienda 0,5 |
| Guía "WiFi que no llega: repetidor, mesh o access point" | Claude; tienda revisa | Con equipos de redes de la tienda | Claude 3 · Tienda 0,5 |
| Página "Mantenimiento de laptop en Cuenca" | Claude; tienda pone precios | Cuándo hacerlo, qué incluye y cuánto cuesta | Claude 2 · Tienda 0,5 |
| Visitas a empresas | Tienda | 20 negocios por semana (oficinas, consultorios, colegios, locales cercanos), con una oferta concreta: "Revisión gratis de su red y sus UPS" | En la rutina semanal |

Cada guía se convierte en 3 a 5 videos cortos para redes. Por ejemplo: "¿Qué UPS necesito para mi PC?" en 30 segundos, con el enlace a la calculadora.

### Etapa 4: publicidad de prueba y la Costa (marzo a mayo)

| Paso | Quién | Cómo | Horas |
|---|---|---|---|
| Prueba en Meta: $5 al día por 14 días ($70) | Tienda; Claude escribe los anuncios | Anuncios "Enviar mensaje por WhatsApp" con los 5 productos más vendidos, solo en Cuenca | Tienda 2 + 15 min al día · Claude 1 |
| Prueba en Google: $5 al día por 14 días ($70) | Tienda; Claude arma las palabras | Búsquedas "laptops Cuenca", "impresoras Cuenca" y "UPS Cuenca", llevando a las páginas de categoría | Tienda 2 + 15 min al día · Claude 1 |
| Decidir dónde seguir | Tienda y jefe, con Claude | Se sigue solo con el canal que traiga pedidos a menor costo | Tienda 1 |
| Regreso a clases en la Costa (abril) | Claude hace la página; tienda, el contenido | Laptops y accesorios para estudiantes de Guayaquil, Manabí y El Oro, con envío a todo Ecuador | Claude 3 · Tienda 3 |
| Revisión final y plan del segundo semestre | Tienda, jefe y Claude | Comparar con las metas de la sección 2 | Tienda 1 · Claude 1 |

---

## 5. Rutina semanal (tienda)

| Tarea | Cuándo | Tiempo por semana |
|---|---|---|
| Pedir reseña a cada cliente después de entregar (mensaje de abajo) | En cada venta | 15 min |
| Responder reseñas nuevas, también las malas, en menos de 48 horas | Cuando llegan | 15 min |
| Publicación en el perfil de Google: producto de la semana con foto y enlace | Lunes | 20 min |
| 3 videos cortos en Instagram, Facebook y TikTok: producto en la mano, precio y "Escríbanos por WhatsApp" | Lunes, miércoles y viernes | 1,5 h |
| Estados de WhatsApp con los mismos productos | Todos los días | 1 h |
| Anotar "¿Cómo nos encontró?" | En cada chat | 15 min |
| Revisar los números (sección 6) | Lunes | 30 min |
| Visitas o mensajes a 20 empresas (desde enero) | Martes y jueves | 4 h |

Total: unas **4 horas por semana en diciembre** y unas **8 horas por semana desde enero**.

### Mensaje para pedir reseñas
> ¡Gracias por comprar en Skynet Smart! Si quiere contarnos cómo le fue, puede dejar su opinión aquí: [enlace de "Solicita opiniones" del perfil]. Su comentario sincero nos ayuda mucho.

Enviarlo a todos los clientes, no solo a los contentos. No ofrecer descuentos ni regalos a cambio de una reseña: Google borra esas reseñas y puede suspender el perfil.

---

## 6. Qué medimos cada lunes (30 minutos)

| Número | Dónde se ve |
|---|---|
| Pedidos enviados por WhatsApp desde la web | Analytics → Eventos clave → `generate_lead` |
| Llamadas, "Cómo llegar" y clics a la web desde el perfil | Perfil de Google → Rendimiento |
| Reseñas nuevas y calificación | Perfil de Google |
| Clics desde Google y páginas indexadas | Search Console → Rendimiento y Páginas |
| De dónde llegaron las ventas | Hoja "¿Cómo nos encontró?" |

El último lunes de cada mes, comparar con las metas de la sección 2 y ajustar el plan (1 hora).

---

## 7. Resumen de horas y costos

| Etapa | Fechas | Tienda (tareas únicas) | Claude |
|---|---|---|---|
| 0. Terminar lo empezado | 11 al 13 de diciembre | 6,25 h | 0,5 h |
| 1. Web que Google entiende | 14 de diciembre al 9 de enero | 7,5 h | 19 h |
| 2. Aparecer donde se busca | Enero | 8 h | 19 h |
| 3. Contenido y empresas | Febrero | 1,5 h | 8 h |
| 4. Publicidad de prueba y Costa | Marzo a mayo | 16 h | 6 h |
| **Total tareas únicas** | | **unas 39 h** | **unas 52 h** |
| Rutina semanal | Diciembre a mayo | unas 180 h (4 h por semana en diciembre, 8 h por semana desde enero) | — |

**Dinero:** $140 para las dos pruebas de publicidad de marzo. Todo lo demás es gratis.

---

## 8. Lo que necesito para avanzar

1. Revisión de los textos de categoría (`JS/categorias.js`) y de la lista de nombres de productos.
2. ~~Códigos CAOS repetidos y genéricos~~ Hecho el 15 de diciembre.
3. Capturas de Search Console (**Páginas** y **Rendimiento**) a fin de diciembre.
4. Fotos reales del local y del equipo.
5. Precios de los servicios técnicos y del plan de mantenimiento para empresas.
6. La misión y la visión que elija el jefe, y el eslogan.
7. La decisión del jefe sobre publicar razón social y RUC.
8. ~~Reglas de Firestore y registro de cuentas~~ Hecho el 14 de diciembre: solo las 2 cuentas encargadas escriben en `productos` y el registro está desactivado.
9. ~~Publicación automática~~ Hecho el 14 de diciembre: cron-job.org publica a las 8, 10, 12, 14, 16 y 18 h. Renovar el token de GitHub antes de que caduque.
10. Merchant Center: envíos sin llenar por ahora (costo según destino). Revisar el diagnóstico; si rechaza productos por falta de envío, el jefe decide qué costo publicar.
11. Para la etapa 2: qué textos de garantía, factura y devoluciones aprueba el jefe; qué servicios y precios van en "Para empresas" y en la propuesta de mantenimiento.

---

## 9. Mejoras del admin (14 de diciembre)

### Hecho
| # | Mejora | Para qué sirve |
|---|---|---|
| 1 | Los borradores no salen en la web | Un producto a medio cargar ya no aparece en la tienda ni en Google |
| 2 | Excel de CAOS una sola vez, con reporte | Un archivo para todo. El reporte muestra precios que cambiaron (marca los cambios de más del 30 %), productos que se agotaron, los que volvieron y los que están en la web pero no en el Excel |
| 3 | Sección **Editar productos** | Buscar y corregir nombre, precio, stock, categoría, descripción, fotos y destacado sin entrar a Firebase. Publicar un borrador exige foto, descripción y categoría |
| 4 | Filtros de calidad | Borradores, agotados, sin foto, sin segunda foto, sin marca, descripción corta, sin código, código repetido, destacados |
| 5 | Campo **Marca** con detección automática | Google la pide en la ficha y en el archivo de productos |
| 6 | Avisos de duplicados | No deja guardar un ID web o un código CAOS que ya existe |
| 7 | Subcategorías nuevas | Laptops, escritorio, todo en uno, mini PC, tablets, escáneres, inversores, solar, access point, cámaras y otras |
| 8 | ID web automático | Se arma solo desde el nombre del producto |
| 9 | Eliminar producto | Pide escribir ELIMINAR para confirmar |
| 10 | Se quitó el Vinculador | Ya no hace falta: los códigos se corrigen en Editar productos |
| 11 | Funciona en el celular y el inicio de sesión acepta Enter | Cargar productos desde la tienda |
| 12 | Productos genéricos (código 2000) | Se pueden subir varios con el mismo código, el Excel no los toca y tienen su filtro **Genéricos**. La lista de códigos genéricos está en `JS/config.js` |
| 13 | Ordenar subcategorías | Propone la subcategoría de cada producto según su nombre; se revisa y se guarda todo junto. Hoy tiene reglas para Energía y UPS y Redes; se agregan otras categorías en `JS/subcategorias.js` |

### Pendiente
| # | Tarea | Quién |
|---|---|---|
| 1 | ~~Confirmar las reglas de Firestore~~ Hecho | Tienda |
| 2 | ~~Publicación cada 2 horas con cron-job.org~~ Hecho | Tienda |
| 3 | ~~Corregir los 7 códigos repetidos y el precio y stock de los 2 genéricos~~ Hecho | Tienda |
| 4 | Pasar productos a las subcategorías nuevas; después, Claude agrega los botones en la web. Energía y UPS: hecho. Redes: falta guardar la propuesta en **Ordenar subcategorías**. Las demás categorías, más adelante | Tienda, luego Claude |
| 5 | Comprimir las fotos antes de subirlas a ImgBB (opcional) | Claude |
