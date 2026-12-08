# Plan de estilo e interactividad: "Traza Viva"

Skynet Smart · skynetsmart.com.ec · diciembre 2026

Lámina visual: [identidad/lamina-identidad.png](identidad/lamina-identidad.png) · Filosofía visual: [identidad/filosofia-visual.md](identidad/filosofia-visual.md)

---

## 1. La idea en una frase

**La tienda es una placa de circuito, y cada compra es una señal que la recorre.**

La identidad visual ya contiene este concepto, solo que hoy no se aprovecha. El logo de Skynet tiene trazos monolínea con esquinas redondeadas, y la palabra "SMART" está unida por un conector con terminaciones circulares (`o—SMART—o`), igual que una pista de una placa impresa. Ese conector se convierte en el **motivo gráfico de toda la web**:

- **Traza:** líneas rectas que solo giran en ángulos de 45°.
- **Pad:** círculo con borde, que marca un punto importante.
- **Vía:** punto pequeño, que indica un estado o un cruce.
- **Señal:** un punto verde que brilla y se mueve, y representa una acción del cliente.

El negro y el verde #00CC66 se mantienen. Lo que cambia es **cómo se usan**:
- El verde deja de ser decoración y pasa a significar algo activo, encendido o disponible.
- Donde no hay nada activo, la placa queda oscura y en silencio.

---

## 2. Qué dicen las tendencias y qué tomamos

| Tendencia 2026 | Qué tomamos | Qué dejamos |
|---|---|---|
| Diseño pensado primero para el celular, con tarjetas legibles y botones grandes ([Tiendanube](https://www.tiendanube.com/blog/tendencias-de-diseno-web/), [Global Media Insight](https://www.globalmediainsight.com/blog/ecommerce-web-design-trends/)) | En celular, 2 columnas con precio grande y botones de al menos 44 px de alto. | — |
| Interactividad y micro-interacciones que **responden a lo que hace el cliente** ([OptiMonk](https://www.optimonk.com/ecommerce-ux-trends)) | Una sola interacción característica: la señal que viaja al carrito (sección 5). | Animaciones de entrada en cada sección y efectos de "parallax". Son ruido y hacen lenta la página. |
| WhatsApp como canal de cierre en Latinoamérica: el 92 % de los usuarios de internet lo usa ([Blip](https://www.blip.ai/blog/wp-content/uploads/2026/05/blip-ebook-pt-br-panorama-ejecutivo-retail-2026.pdf)) | WhatsApp sigue siendo el botón final del carrito, y se agrega "Avísame cuando llegue" para los agotados. | — |
| Filtros claros y visibles en celular. Es donde más fallan las tiendas: el 40 % usa etiquetas de filtro poco claras en móvil ([Baymard](https://baymard.com/blog/ecommerce-filter-ui), [Baymard estado de filtros](https://baymard.com/blog/current-state-product-list-and-filtering)) | Filtros por marca y rango de precio, con "chips" que muestran los filtros aplicados y se pueden quitar con un toque. | Menús de filtros enormes que no aportan con nuestro catálogo actual. |
| View Transitions y animaciones ligadas al scroll, ya soportadas en los navegadores principales ([Chrome](https://developer.chrome.com/blog/view-transitions-in-2025), [InfoQ Firefox 159](https://infoq.com/news/2026/12/firefox-159-scroll-animations), [Interop 2026](https://webkit.org/blog/17818/announcing-interop-2026)) | Transición suave entre categorías y de la tarjeta a la ficha del producto. Cabecera que se compacta al bajar. Si el navegador no lo soporta, simplemente no se anima. | — |
| 3D, realidad aumentada y "maximalismo" ([Fiverr](https://www.fiverr.com/resources/guides/business/ecommerce-design-trends), [GemPages](https://gempages.net/de/blogs/shopify/ecommerce-design-trends)) | — | No encaja con fotos de proveedor ni con un sitio estático, y pesa mucho en celulares con datos móviles. |

> Nota: casi todas las fuentes de tendencias son blogs de plataformas que venden tiendas. Por eso aquí se toman como dirección y no como datos. Lo que se pueda medir se medirá con GA4 (sección 8).

---

## 3. Sistema visual

### 3.1 Color

Cada color tiene **un solo trabajo**.

| Nombre | Hex | Uso | No usar para |
|---|---|---|---|
| Negro placa | `#000000` | Cabecera, pie, fondo del inicio. Coincide con el fondo del logo. | Texto largo sobre blanco (usar Texto). |
| Verde Skynet | `#00CC66` | Botón principal ("Agregar"), estado "Disponible", la señal, el pad activo del menú. | **Texto sobre fondo claro**: su contraste con el blanco es de 2,2:1 y no se lee. |
| Verde texto | `#007A3D` | Enlaces, precios tachados y textos verdes sobre fondo claro (contraste 5,3:1). | Fondos grandes. |
| Cobre | `#C2571A` | **Solo precios**: es el "metal expuesto" del pad. Reemplaza al naranja actual `#d35400`. | Botones o alertas. |
| Estaño | `#B7C1BB` | Bordes, separadores, trazas en reposo sobre fondo claro. | Texto. |
| Superficie | `#EEF2EF` | Fondo del catálogo y de la ficha: un gris mineral frío, no crema. | — |
| Ámbar (funcional) | `#F5A623` | "Última unidad" y "Stock por confirmar". | Decoración. |
| Traza tenue | `#102E1E` | Trazas de fondo sobre negro (casi invisibles). | Cualquier cosa interactiva. |

Las tarjetas de producto siguen siendo **blancas puras**, porque las fotos de los proveedores tienen fondo blanco.

### 3.2 Tipografía

| Familia | Rol | Por qué |
|---|---|---|
| **Tektur** (Google Fonts, variable: ancho 75–125, peso 400–900) | Títulos, menú de categorías, **precios**, números del carrito. | Tiene la misma construcción que el logo: esquinas redondeadas, letras cuadradas y astas de grosor uniforme. Al usar su versión estrecha (ancho 85) reemplaza a Oswald sin perder espacio. |
| **Instrument Sans** (Google Fonts) | Nombres de productos, descripciones, botones, formularios. | Es neutra y muy legible en tamaños pequeños, y contrasta claramente con Tektur. |

- **Se eliminan:** Oswald, ABeeZee y Orbitron. Orbitron hoy ni siquiera se carga: [1practica.css:529](../CSS/1practica.css#L529) la pide, pero no está en el `<link>` de Google Fonts.
- **Escala tipográfica** (proporción 1,25): 13 · 15 (texto) · 19 · 24 · 30 · 38 · 48. Precio en la tarjeta: 24 px Tektur 600. Precio en la ficha: 38 px.
- **Precios con números de ancho fijo** (`font-variant-numeric: tabular-nums`), para que las cifras queden alineadas en el carrito.
- **Mayúsculas y minúsculas normales**, nunca todo en mayúsculas. Esto incluye "SOLUCIONES TECNOLÓGICAS PROFESIONALES" ([index.html:315](../index.html#L315)) y los badges, que hoy usan `text-transform: uppercase` en [tienda.css:482](../CSS/tienda.css#L482).
- **Sin emojis en los títulos de sección** (📱 🧩 ⌚️ en [index.html:174-408](../index.html#L174)). El ícono de la categoría ya está en el menú.
- **Sin el resplandor verde** en los títulos de sección ([1practica.css:178](../CSS/1practica.css#L178)).

### 3.3 Reglas del motivo "traza"

1. Las trazas **solo se dibujan con SVG o bordes de CSS**, nunca con imágenes, para que sean ligeras y nítidas.
2. **Únicamente ángulos de 0°, 45° y 90°.**
3. **Toda traza termina en un pad o una vía.** Nunca hay una línea suelta.
4. **Brillo verde solo cuando algo está activo:** la categoría actual, la señal o el foco del teclado. En reposo, las trazas usan el color tenue.
5. **Dónde aparece:** separadores de sección, el menú de categorías (sección 4.1), el indicador de disponibilidad (pad), la señal hacia el carrito y el fondo del pie de página. En ningún otro lugar.

### 3.4 Componentes

- **Tarjeta de producto:**
  - Fondo blanco, borde de 1 px color estaño, radio de 14 px y **sombra suave**.
  - Al pasar el mouse, la tarjeta se eleva, la sombra crece y el borde se enciende en verde texto. *(Decisión de diciembre 2026: se probó sin sombra y se volvió a la sombra porque la tienda se veía mejor.)*
  - La disponibilidad se muestra con un **pad pequeño y texto** ("● Disponible", "● Última unidad", "● Agotado"), en lugar de las pastillas de color actuales. Es más sobrio y fiel al motivo.
- **Botones:**
  - Principal: verde Skynet con texto casi negro (`#04170D`), radio de 12 px.
  - Secundario: contorno de 1,5 px.
  - WhatsApp: verde WhatsApp `#25D366`.
  - Los radios varían según la jerarquía: 12 px en botones, 14 px en tarjetas, 20 px en paneles y círculo completo en el carrito. No todo usa el mismo radio.
- **Chips de subcategoría y filtros:**
  - Inactivos: contorno estaño.
  - Activos: fondo negro con un pad verde a la izquierda.
  - Filtros aplicados: llevan una ✕ para quitarlos.
- **Foco del teclado:** anillo verde de 3 px con un desplazamiento de 2 px, igual en todo el sitio.

---

## 4. Distribución de las páginas

### 4.1 Cabecera y menú: el "bus" de categorías

```
ESCRITORIO
┌──────────────────────────────────────────────────────────────────────┐
│ [skynet SMART]      [ 🔍 Buscar laptops, tintas, cámaras…  ]   f ig ◎ 🛒│  negro
├──────────────────────────────────────────────────────────────────────┤
│ o────●────────o────────o────────o────────o────────o────────o──────── │  ← traza del bus
│  Computadoras  Celulares  Componentes  Accesorios  Periféricos  …    │  Tektur ancho 85
└──────────────────────────────────────────────────────────────────────┘
   El pad de la categoría actual se enciende (●). Los demás quedan en reposo (o).
   Al bajar la página, la cabecera se compacta: el logo se reduce y el bus se oculta.
```

- Los íconos de las categorías se mantienen, pero dentro del pad, sin las cajas grises actuales.
- En celular, el bus se desplaza horizontalmente y el pad activo queda siempre visible.

### 4.2 Inicio

Hoy el inicio abre con un afiche en JPG, que repite el logo y tiene el texto incrustado en la imagen, más un video y una cuadrícula de marcas. La propuesta es abrir con **lo más propio de la tienda: productos reales con precio y la promesa de envío**.

```
ESCRITORIO
┌───────────────────────────────┬──────────────────────────────────────┐
│ Tecnología en Cuenca,         │  ┌──────┐ ┌──────┐ ┌──────┐          │
│ con envío a todo Ecuador.     │  │ foto │ │ foto │ │ foto │  ← 3 productos
│                               │  │$595  │ │$117  │ │$89   │    destacados en
│ [ Ver catálogo ] [ WhatsApp ] │  └──┬───┘ └──┬───┘ └──┬───┘    vivo desde Firestore
│                               │     o────────o────────o  ← unidos por traza
│ ● Envío Servientrega          │                                      │
│ ● Efectivo, transf. o tarjeta │                                      │
│ ● Tienda física en Cuenca     │                                      │
└───────────────────────────────┴──────────────────────────────────────┘
│ Visto recientemente  (fila horizontal, solo si hay historial)          │
│ Categorías (cuadrícula de 12 con fotos reales)                         │
│ Servicios técnicos (4 bloques)                                         │
│ Marcas (enlaces reales, en escala de grises → color al pasar el mouse) │
│ Pie negro con trazas tenues + datos de contacto                        │
```

```
CELULAR
┌─────────────────────┐
│      [skynet]   🛒  │
│ [🔍 Buscar…        ]│
│ o──●──o──o──o──o──  │  bus desplazable
├─────────────────────┤
│ Tecnología en       │
│ Cuenca, con envío   │
│ a todo Ecuador.     │
│ [ Ver catálogo    ] │
│ ◄ [prod][prod][pr ► │  carrusel deslizable de destacados
│ Visto recientemente │
│ Categorías 2×6      │
└─────────────────────┘
│ Inicio Cat Buscar 🛒 WA │  barra inferior (ya existe)
```

- **Productos destacados:** se marcan con un campo `destacado: true` en el admin, o se toman de los más vendidos si se registran.
- **Afiche actual:** puede quedar como banner de campaña (CyberDay, Black Friday) debajo de los destacados, no como primera pantalla.

### 4.3 Categoría

```
┌──────────────────────────────────────────────────────────────────────┐
│ Inicio › Componentes                                     83 productos │
│ Componentes                                                (Tektur 38)│
│ [Todo][● RAM][Discos][Fuentes][Case]…  ← chips de subcategoría fijos   │
│ Marca ▾   Precio ▾   ☐ Solo disponibles          Ordenar: Recomendado ▾│
│ Filtros: [Kingston ✕] [$20–$80 ✕]   Limpiar                           │
├──────────────────────────────────────────────────────────────────────┤
│ [tarjeta] [tarjeta] [tarjeta] [tarjeta] [tarjeta]                     │
└──────────────────────────────────────────────────────────────────────┘
```

- Los filtros se guardan en la URL, por ejemplo `#/c/componentes/ram?marca=kingston&max=80`, para poder compartirlos por WhatsApp.
- En celular, "Marca" y "Precio" abren un panel inferior.

### 4.4 Ficha de producto

```
┌──────────────────────────────┬──────────────────────────────┐
│                              │ Inicio › Computadoras         │
│        [ foto grande ]       │ Laptop ASUS Vivobook 15       │
│   ← deslizar →  zoom al tocar│ ● Disponible · Cód. 6305      │
│  [mini][mini][mini]          │ $595,00   IVA incluido        │
│                              │ [ Agregar al carrito ]        │
│                              │ [ Comprar por WhatsApp ]      │
│                              │ ─o Envío Servientrega         │
│                              │ ─o Pago: efectivo/transf/tarj │
│                              │ ─o Retiro en Cuenca           │
├──────────────────────────────┴──────────────────────────────┤
│ Ficha técnica (tabla tipo hoja de datos: Procesador | i5-1335U)│
│ También te podría interesar                                    │
└────────────────────────────────────────────────────────────────┘
```

- **Columna de compra fija en escritorio:** al bajar a la ficha técnica, la columna derecha sigue a la vista.
- **Ficha técnica:** se arma separando la descripción actual por líneas "Clave: valor". Si la descripción no tiene ese formato, se muestra como texto normal.

---

## 5. Interactividad

### 5.1 La interacción característica: la señal

Al tocar **"Agregar"**:

1. El botón se presiona: escala a 0,97 durante 100 ms.
2. Desde el botón sale un punto verde brillante que viaja **por una traza en ángulos de 45° hasta el ícono del carrito**, en unos 450 ms.
3. Al llegar, el pad del carrito se enciende y el contador cambia de número con un pulso.
4. Si el pedido supera el stock, la señal llega en **ámbar** y aparece el aviso de "Stock por confirmar", que ya existe.

Detalles técnicos:
- Se hace con un solo elemento SVG temporal que se anima con `transform` y la Web Animations API. No necesita librerías y pesa menos de 1 KB.
- Con `prefers-reduced-motion` no hay recorrido: solo se enciende el carrito.

**Es lo único "llamativo" del sitio.** Todo lo demás es sobrio.

### 5.1 b. Monitor de stock en la ficha (hecho en la fase 1)

Reemplaza la alerta "¡Apresúrate!":
- El pad de disponibilidad emite 4 pulsos cuando quedan pocas unidades y luego se queda quieto.
- El selector de cantidad enciende un "LED" por unidad: verde si es una unidad en tienda que el cliente está pidiendo, ámbar si está en tienda pero sin pedir, y punteado si queda por confirmar.
- Un texto en vivo dice cuántas hay y cuántas se confirman.
- El botón cambia a "Agregar 2 al carrito" y el mensaje de WhatsApp incluye la cantidad.

### 5.2 Respuestas a las acciones (funcionales, no decorativas)

| Acción | Respuesta |
|---|---|
| Cambiar de categoría o subcategoría | View Transition: la cuadrícula se funde y el pad del bus se desplaza a la nueva categoría (~200 ms). |
| Tocar una tarjeta | La foto "crece" hasta convertirse en la foto de la ficha (View Transition entre páginas, con `view-transition-name`). |
| Bajar la página | La cabecera se compacta usando una animación ligada al scroll en CSS. Si el navegador no la soporta, queda fija como hoy. |
| Enfocar el buscador sin texto | Panel con "Búsquedas recientes" (guardadas en el navegador) y las 6 categorías más visitadas. |
| Buscar algo sin resultados | Mensaje con sugerencias de categorías y el botón "Pregúntanos por WhatsApp" con la búsqueda ya escrita. |
| Producto agotado | El botón cambia a **"Avísame cuando llegue"**, que abre WhatsApp con el texto "Avísenme cuando llegue: [producto] (Cód. …)". |
| Galería de la ficha | Deslizar en celular, flechas y teclado en escritorio, zoom al tocar. |

### 5.3 Reglas de movimiento

- Solo se animan `transform` y `opacity`. Nunca `transition: all`.
- Duraciones: 100 ms al presionar, 200 ms en cambios de vista y 450 ms en la señal.
- Nada se mueve solo, excepto:
  - el carrusel de destacados, que se pausa al pasar el mouse, al tocarlo o al enfocarlo, y se detiene con `prefers-reduced-motion`;
  - el video, que tendrá botón de pausa.
- **Se eliminan los "latidos" infinitos** del botón del chat ([1practica.css:728](../CSS/1practica.css#L728) y [1practica.css:1284](../CSS/1practica.css#L1284)). Compiten con la señal.

---

## 6. Correcciones de la auditoría (Web Interface Guidelines)

Revisé index.html, producto.html, los CSS y los JS de la tienda contra las reglas de la guía:

**index.html**
- [index.html:473-563](../index.html#L473): las 30 marcas son `<div onclick>`. No funcionan con teclado ni se pueden abrir con clic central. Deben ser `<a href="#/marca/hp">`.
- Falta un `<h1>` en el inicio, lo que afecta al SEO y a la accesibilidad. Debe ser el titular del hero.
- Falta el enlace "Saltar al contenido" para quienes navegan con teclado.
- [index.html:459](../index.html#L459): el video se reproduce solo y no tiene control de pausa.
- Faltan `<meta name="theme-color" content="#000000">` y `color-scheme`.
- Falta `translate="no"` en el logo y en los nombres de marca, para que el traductor de Chrome no los cambie.

**JS/1practica.js**
- [1practica.js:54](../JS/1practica.js#L54): el carrusel avanza cada 3 s sin pausa y sigue moviéndose aunque el usuario pida menos movimiento.

**CSS/1practica.css**
- `transition: all` en [:579](../CSS/1practica.css#L579), [:976](../CSS/1practica.css#L976) y [:1137](../CSS/1practica.css#L1137). Se deben listar las propiedades.
- [:529](../CSS/1practica.css#L529) y [:576](../CSS/1practica.css#L576): se pide la fuente Orbitron, pero nunca se carga.
- [:931](../CSS/1practica.css#L931): `text-transform: uppercase`.

**CSS/tienda.css**
- `.carrito-lista` necesita `overscroll-behavior: contain`, para que al llegar al final de la lista no se desplace la página de fondo.
- Falta `touch-action: manipulation` en botones y enlaces (evita el retraso por doble toque).
- El `<select>` de "Ordenar" no tiene `background-color` ni `color` explícitos, lo que causa problemas en Windows con modo oscuro.
- Los títulos (`h1`, `h2`) necesitan `text-wrap: balance` para no dejar una palabra sola en la última línea.

**Lo que ya cumple:**
- Foco visible.
- `aria-label` en los botones con ícono.
- `aria-live` en el aviso.
- `Intl.NumberFormat` para los precios.
- Imágenes con `width`/`height` y `loading="lazy"`.
- Navegación por URL (router).
- `prefers-reduced-motion` en CSS.
- El buscador con su `<label>`.

---

## 7. Fases

Cada fase se puede publicar por separado. Las estimaciones son de trabajo efectivo.

**Fase 0: correcciones de la auditoría (½ día)**
- Todo lo de la sección 6.
- *Listo cuando:* las marcas se pueden recorrer con Tab y abrir con Enter, el carrusel se pausa, y Lighthouse Accesibilidad da ≥ 95.

**Fase 1: sistema visual (2 días)**
- Tokens nuevos en `tienda.css`: colores, Tektur + Instrument Sans, escala tipográfica y radios por jerarquía.
- Nueva tarjeta con disponibilidad como pad y precio en cobre.
- Botones, chips y foco.
- Quitar emojis, mayúsculas y resplandores de los títulos. Quitar Oswald, ABeeZee y Orbitron.
- *Listo cuando:* todo el sitio usa solo los 6 colores y las 2 familias, y el contraste de todo texto es ≥ 4,5:1.

**Fase 2: cabecera, bus e inicio nuevo (2–3 días)**
- Bus de categorías con trazas en SVG y cabecera compacta al bajar.
- Hero con productos destacados en vivo. Requiere el campo `destacado` en admin.html.
- "Visto recientemente", categorías con fotos, marcas como enlaces y pie con trazas.
- *Listo cuando:* el LCP del inicio en celular es < 2,5 s y el hero muestra precios reales.

**Fase 3: interacciones (2 días)**
- La señal al carrito.
- View Transitions entre categorías y entre la tarjeta y la ficha.
- Buscador con recientes y estado sin resultados.
- "Avísame cuando llegue".
- *Listo cuando:* todo funciona en Chrome, Safari y Firefox, y sin animación con movimiento reducido.
- *Hecho:*
  - **Señal** ([JS/senal.js](../JS/senal.js)): sale del botón tocado y llega al carrito que esté a la vista (el de la cabecera o el de la barra inferior en el celular). Viaja en ámbar si se pide más que el stock. El contador cambia de número al llegar.
  - **Transición entre categorías:** el pad encendido del menú se desliza. Para eso, el pad es un `<span class="enlace-pad">` que inserta `catalogo.js`.
  - **Transición de la tarjeta a la ficha:** la foto crece hasta la de la ficha. La ficha recibe la foto por `sessionStorage` para mostrarla desde el primer cuadro.
  - **Buscador:** si está vacío, muestra las búsquedas recientes (`skynet_busquedas`) y las 6 categorías más visitadas (`skynet_categorias_vistas`). Si no hay resultados, sugiere categorías y ofrece WhatsApp con la búsqueda ya escrita. El evento `search` de GA4 ahora lleva el parámetro `resultados`.
  - **"Avísame cuando llegue"** en la tarjeta y en la ficha (`lead_source: avisame`). En la ficha, el segundo botón pasa a "Preguntar por alternativas".
  - Firefox no tiene View Transitions entre páginas: ahí la navegación es normal.

**Fase H: el cerebro en el inicio (hecha)**
- *Problema:* el hero se veía plano (negro liso, trazas casi invisibles, tres cajas blancas como lo más llamativo) y el cerebro, lo más propio de la marca, solo aparecía en el botón del chat.
- **H1 · El cerebro de fondo:** `IMAGENES/imagenes logos/cerebro-fondo.webp` (55 KB, silueta blanca sobre negro, hecha a partir de `logo skynet cerebro.png`).
  - Se colorea con CSS: la silueta se multiplica por el color y se funde con `screen`, así el negro desaparece. El tono se cambia con `--cerebro-tono` y la intensidad con `--cerebro-op` (0,4 en escritorio, 0,22 en una columna).
  - En escritorio, la mitad orgánica asoma entre el texto y la vitrina, y los circuitos corren detrás de las tarjetas. En celular y tablet va centrado detrás del titular.
  - Un velo negro semitransparente (casi opaco detrás del texto, cada vez más claro hacia el cerebro) con grano fino, y un halo verde suave.
- **H2 · Luz y jerarquía:** las tarjetas de la vitrina tienen la foto en blanco y el cuerpo oscuro translúcido con desenfoque, para que el cerebro se vea a través. El titular es más grande (hasta 54 px) y «Destacados de hoy» va en blanco con un pad encendido.
- **H3 · Un solo momento de movimiento:**
  - Al cargar, un frente de luz cruza el cerebro de izquierda a derecha y lo deja encendido (1,6 s, solo CSS).
  - Cuando llegan los destacados, una señal sale del pad de origen (en el hueco junto al cerebro), recorre la traza de la vitrina y enciende cada tarjeta al pasar ([JS/hero.js](../JS/hero.js)). Ocurre una vez por carga, solo en escritorio y solo si el inicio está a la vista.
  - Al pasar el mouse (o el foco del teclado) por una tarjeta, se enciende el tramo de traza desde el cerebro hasta ella y el cerebro brilla un poco más.
  - Con movimiento reducido, el cerebro aparece ya encendido y no hay señal.
- **H4 · Celular:** el cerebro va centrado y tenue; las trazas sueltas del hero se ocultan (escaladas quedaban enormes) y la vitrina se desliza en horizontal.
- **H5 · Cuidados:** el peor contraste medido detrás de los textos del hero es 7,9:1. El cerebro es decorativo (`aria-hidden`) y se precarga para que la animación lo encuentre listo.

**Fase 4: catálogo y ficha (2–3 días)**
- Filtros por marca y precio con chips, guardados en la URL.
- Galería con deslizamiento y zoom.
- Ficha técnica en tabla y columna de compra fija.
- *Listo cuando:* un filtro aplicado se puede compartir por WhatsApp y abre igual.

---

## 8. Cómo vamos a saber si funcionó

Los eventos de GA4 ya están instalados desde la etapa 1. Hay que comparar **4 semanas antes y 4 semanas después** de cada fase:

| Métrica (GA4) | Qué mide |
|---|---|
| `add_to_cart` / `view_item` | Si la ficha y la tarjeta convencen. |
| `begin_checkout` / sesiones con `add_to_cart` | Si el carrito se usa hasta el final. |
| `generate_lead` (WhatsApp) | Pedidos reales iniciados. Es el número que más importa. |
| `search` con 0 resultados (agregar el parámetro) | Qué buscan los clientes que no encuentran. |
| Lighthouse móvil (Rendimiento / Accesibilidad) | Que el diseño nuevo no haga más lenta la web. Objetivo: ≥ 85 / ≥ 95. |

---

## 9. Revisión: qué descarté por genérico

Antes de cerrar el plan lo revisé buscando decisiones que se verían igual en cualquier tienda:

- **"Fondo negro con un solo verde brillante"** es la fórmula más repetida en diseños de tecnología. La mantuve porque es **tu marca**, pero le agregué tres cosas propias: el motivo de traza que sale de tu logo, el cobre como color exclusivo del precio y el gris mineral en lugar de un gris o crema genérico.
- **Descarté** un hero con "número gigante + estadísticas" (del tipo "12 años · 5000 clientes") porque es una plantilla. En su lugar, el hero muestra productos reales con precio.
- Las tarjetas mantienen su sombra suave porque así se veían mejor. Lo propio de la marca está en el borde que se enciende en verde y en la disponibilidad como pad, no en quitar la sombra.
- **Descarté** animaciones de entrada en cada sección. Toda la energía de movimiento se concentra en la señal al carrito.
- **Descarté** Orbitron y fuentes "futuristas" genéricas. Tektur se eligió porque **coincide con la construcción de las letras del logo**, no solo porque se vea tecnológica.
