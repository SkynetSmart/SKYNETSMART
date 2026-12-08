# Graph Report - SKYNETSMART1  (2026-12-07)

## Corpus Check
- 7 files · ~16,107 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 69 nodes · 63 edges · 21 communities (8 shown, 13 thin omitted)
- Extraction: 84% EXTRACTED · 16% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.82)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Inventory & CAOS Sync
- Storefront UI Controls
- Product Catalog Module
- Product CRUD & Categories
- Product Detail Page
- Carousel Navigation
- Chat & Messaging
- WhatsApp Integration
- Firebase Authentication
- Section Navigation
- Firebase App Init
- Firestore Database
- Brand Grid Display
- Catalog JS Import
- Google Analytics
- Main JS Import
- Search Bar
- Detail JS Import
- Lightbox Modal
- Related Products

## God Nodes (most connected - your core abstractions)
1. `Sync Inventory from CAOS Excel` - 7 edges
2. `Firebase 'productos' Collection` - 5 edges
3. `Save New Product to Firebase` - 4 edges
4. `CAOS Smart Matcher / Vinculador` - 4 edges
5. `Inventory Audit (Missing Products Report)` - 4 edges
6. `moverCarrusel()` - 3 edges
7. `siguiente()` - 3 edges
8. `volverAlMenuPrincipal()` - 3 edges
9. `cargarProductos()` - 3 edges
10. `Dynamic Subcategory Map` - 3 edges

## Surprising Connections (you probably didn't know these)
- `Low Stock Alert UI Element` --conceptually_related_to--> `Sync Inventory from CAOS Excel`  [INFERRED]
  producto.html → admin.html
- `Category Navigation Carousel` --semantically_similar_to--> `Dynamic Subcategory Map`  [INFERRED] [semantically similar]
  index.html → admin.html
- `Subcategory Filter Buttons (Pill UI)` --semantically_similar_to--> `Dynamic Subcategory Map`  [INFERRED] [semantically similar]
  index.html → admin.html
- `WhatsApp Purchase Button` --semantically_similar_to--> `Skynet Chatbot Assistant Widget`  [INFERRED] [semantically similar]
  producto.html → index.html
- `Product Detail Page (producto.html)` --shares_data_with--> `Firebase 'productos' Collection`  [INFERRED]
  producto.html → admin.html

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **CAOS Excel Integration Flow** — admin_sincronizar_inventario, admin_vinculador_caos, admin_auditoria_inventario, caos_erp_system, sheetjs_xlsx_library [EXTRACTED 1.00]
- **Product Data Pipeline (Admin to Storefront)** — admin_guardar_producto, firebase_productos_collection, index_product_catalog_ui, producto_detail_page [INFERRED 0.95]
- **Category and Subcategory Classification System** — admin_mapasubcategorias, index_category_navigation, index_subcategory_filters [INFERRED 0.85]

## Communities (21 total, 13 thin omitted)

### Community 0 - "Inventory & CAOS Sync"
Cohesion: 0.23
Nodes (10): Inventory Audit (Missing Products Report), calcularSimilitud String Matching Algorithm, Sync Inventory from CAOS Excel, CAOS Smart Matcher / Vinculador, CAOS ERP/Inventory System (External), Firebase 'productos' Collection, Product Catalog UI (index.html), Product Detail Page (producto.html) (+2 more)

### Community 1 - "Storefront UI Controls"
Cohesion: 0.17
Nodes (5): carrusel, carruselPrincipal, flujosServicio, inputBuscar, primeraClonada

### Community 2 - "Product Catalog Module"
Cohesion: 0.25
Nodes (4): app, cargarProductos(), db, firebaseConfig

### Community 3 - "Product CRUD & Categories"
Cohesion: 0.33
Nodes (6): Save New Product to Firebase, Dynamic Subcategory Map, subirAImgBB Image Upload Function, ImgBB Image Hosting API, Category Navigation Carousel, Subcategory Filter Buttons (Pill UI)

### Community 4 - "Product Detail Page"
Cohesion: 0.33
Nodes (3): app, db, firebaseConfig

### Community 5 - "Carousel Navigation"
Cohesion: 0.50
Nodes (4): anterior(), iniciarTemporizador(), moverCarrusel(), siguiente()

### Community 6 - "Chat & Messaging"
Cohesion: 0.67
Nodes (3): Skynet Chatbot Assistant Widget, Professional Services Section, WhatsApp Purchase Button

### Community 7 - "WhatsApp Integration"
Cohesion: 0.67
Nodes (3): enviarWhatsAppGeneral(), enviarWhatsAppServicio(), volverAlMenuPrincipal()

## Knowledge Gaps
- **22 isolated node(s):** `Firebase App Initialization (Admin)`, `Firestore Database Instance (Admin)`, `Firebase Auth Instance (Admin)`, `Admin Login Authentication Flow`, `subirAImgBB Image Upload Function` (+17 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 46 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Firebase 'productos' Collection` connect `Inventory & CAOS Sync` to `Product CRUD & Categories`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `Sync Inventory from CAOS Excel` (e.g. with `Inventory Audit (Missing Products Report)` and `CAOS Smart Matcher / Vinculador`) actually correct?**
  _`Sync Inventory from CAOS Excel` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Firebase App Initialization (Admin)`, `Firestore Database Instance (Admin)`, `Firebase Auth Instance (Admin)` to the rest of the system?**
  _22 weakly-connected nodes found - possible missing edges._
- **Why does `Save New Product to Firebase` connect `Product CRUD & Categories` to `Inventory & CAOS Sync`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._