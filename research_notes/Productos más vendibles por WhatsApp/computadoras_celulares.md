# Computadoras y Celulares: what sells in Ecuador (2025-2026) and which Skynet Smart products to put in the WhatsApp catalog

Research date: 2026-12-18. Store catalog downloaded the same day from https://skynetsmart.com.ec/catalogo.json (`generado: 2026-12-18T14:23:52.676Z`, source Firestore). Notation: **[Evidence]** = backed by a cited source; **[Judgment]** = my own reasoning.

**Critical technical finding (read first):** the store's Meta/WhatsApp feed generator drops every product with `agotado: true`, including products marked `bajo_pedido`. Line `if (d.agotado || precio <= 0 || !esFotoProducto(d.imagen)) continue;` in `scripts/generar-catalogo.mjs`, and the header of `scripts/catalogo-whatsapp.txt` says: "Los productos agotados no entran aunque estén en la lista; vuelven solos cuando hay stock." So any out-of-stock product recommended below **will not appear in the WhatsApp collection until it has stock** (or until the feed code is changed). Also, no product in either category is currently marked `estado_web: "bajo_pedido"` (only 2 products in the whole catalog are: a Ricoh toner and a TV box). — [Local file](C:\Users\Dell\Documents\GitHub\SKYNETSMART1\scripts\generar-catalogo.mjs); [Local file](C:\Users\Dell\Documents\GitHub\SKYNETSMART1\scripts\catalogo-whatsapp.txt); [Catálogo JSON](https://skynetsmart.com.ec/catalogo.json)

## Which laptop/desktop brands, price ranges and specs sell most in Ecuador in 2025-2026, and when are the seasonal peaks?

### Takeaway
No public sales ranking of laptops exists for Ecuador; the evidence is retail shelf presence and price listings, which point to Lenovo, HP, ASUS and Dell, with mainstream configurations of Core i5/Ryzen 5, 8-16 GB RAM and 512 GB SSD, priced from roughly US$680-1,000 at mainstream retailers. Demand peaks to target are the Sierra back-to-school window (mid-August to early September, with the CyberDay of mid-August), Black Friday (late November) and Christmas.

### Cited Findings
- No official ranking of best-selling laptops in Ecuador for 2025 was found; the available material is price comparators and store catalogs. — [PriceHunterEC](https://pricehunterec.com/guias/cuanto-cuesta-una-laptop-en-ecuador); [IDC Mayoristas](https://www.idcmayoristas.com/c/tecnologia/computadoras/laptops/)
- Ecuadorian retailers' laptop catalogs are dominated by HP, ASUS, Lenovo and Dell (IDC Mayoristas advertises HP, ASUS, Lenovo and Dell with immediate physical stock in Ecuador). — [IDC Mayoristas](https://www.idcmayoristas.com/c/tecnologia/computadoras/laptops/)
- PriceHunterEC (undated page) defines the mid range as 16 GB RAM with Core i5/i7 or Ryzen 5/7; gives a 512 GB SSD + Full HD screen as an entry example; and lists "desde" prices compared across 2 stores: Lenovo V15 G5 IRL Core i3-1315U/8 GB/512 GB US$708.46; Lenovo IdeaPad S340 i3-8145U/8 GB/256 GB US$680.06; Lenovo 3 15IAH8 i5-12450H/8 GB/512 GB US$830.55; HP 15-fc0256la 16 GB/512 GB US$839.01; HP 250 G10 i5-1334U/16 GB/512 GB US$965.41; ASUS Vivobook 16 F1605VA i7-1355U/16 GB/512 GB US$1,162.78. Brands mentioned: Lenovo, HP, ASUS. — [PriceHunterEC](https://pricehunterec.com/guias/cuanto-cuesta-una-laptop-en-ecuador)
- Mercado Libre Ecuador listings (undated search snippets) for the same configuration Skynet stocks, Lenovo V15 G5 i5-13420H/8 GB/512 GB: US$860 list, about US$731 after a 15% discount (Miami Store); another listing at US$710. The 16 GB version: US$975 list, about US$819 after 15% off. — [Mercado Libre Ecuador](https://listado.mercadolibre.com.ec/laptop-lenovo-core-i5)
- Sierra-Amazonía school year 2025-2026 officially started on 1 September 2025 for about 1.7 million students; some private schools started on 25 August 2025 (from search-result summary of El Comercio, page not fetched). — [El Comercio](https://www.elcomercio.com/actualidad/ecuador/regreso-clases-sierra-amazonia-empezo/)
- The Cámara de Comercio Electrónico held a second 2026 CyberDay on 17-19 August 2026 with an emphasis on Sierra/Amazonía back-to-school (the first edition was in April). The August 2025 CyberDay exceeded US$25 million in purchases; leading categories were mobility, appliances and children's/school products, followed by fashion and technology; buyers were mostly 25-44 years old; Azuay was among the provinces with the highest participation. — [Primicias, 12 Aug 2026](https://www.primicias.ec/economia/empresas/empresas-cyberday-17agosto-descuentos-regreso-clases-sierra-130133/)
- Ecuadorian media cover Black Friday laptop discounts (e.g., Expreso, 2025, ASUS TUF Gaming at 28% off), indicating Black Friday is a laptop promotion moment in Ecuador. — [Expreso](https://www.expreso.ec/ciencia-y-tecnologia/black-friday-laptops-con-mayor-descuento-en-2025-en-ecuador-y-estados-unidos-264003.html)
- Student buying guides (non-Ecuadorian, used here only as a spec reference) recommend Core i5/Ryzen 5 or better, 16 GB RAM and a 512 GB SSD for demanding university work. — [Search summary of student guides; e.g., Milenio](https://amp.milenio.com/aula/guia-basica-para-encontrar-tu-laptop-ideal)

### Inferences
- [Judgment] The price bands that fit Ecuadorian demand are: under US$600 (entry/student/first laptop, refurbished business laptops), US$600-850 (mainstream i5/Ryzen 5 with 512 GB SSD, the core of the market by shelf presence), and over US$900 (i7/Core 7, 16 GB, 1 TB: professionals, engineering/architecture students). A WhatsApp collection should show at least one product per band.
- [Judgment] For Cuenca/Sierra, the best moments to push laptops via WhatsApp are: mid-July to early September (Sierra school year + August CyberDay), late November (Black Friday) and the first half of December (Christmas, aguinaldo/décimo tercer sueldo). Today (18 Dec) is the tail of the Christmas window, so the January-July period will be slower for students; small business/office buyers are the year-round segment.
- [Judgment] 8 GB RAM is now the bare minimum; listing "8 GB, ampliable a 16 GB" plus a RAM upgrade price is a good WhatsApp tactic for the 8 GB models.
- [Judgment] Desktops/all-in-ones: the store has none in this category except a barebone mini PC (see below), so there is no desktop/AIO to rank. Market evidence on desktop/AIO demand in Ecuador was not searched in depth.

### Gaps
- No Ecuador laptop sales data (units or share by brand) from IDC, Counterpoint, or local importers was found; brand ranking above is based on retail presence, not sales.
- No Google Trends data for Ecuador was retrieved (no direct fetch was attempted).
- Mercado Libre Ecuador best-seller pages returned HTTP 403 and could not be read; prices cited come from undated search snippets.
- No Cuenca-specific laptop demand data was found.

## Which phones and tablets sell most in Ecuador, in which price bands, and what do Ecuadorian buyers look for?

### Takeaway
Chinese brands dominate the Ecuadorian phone market: Honor, Xiaomi, Infinix, Tecno and Samsung appear in every source as the leaders, the average ticket is only about US$120-125, and buyers prioritize RAM and internal storage, then camera and design. Samsung leads Latin America as a whole and Honor is the fastest-growing brand, with Ecuador named as one of its key growth markets.

### Cited Findings
- Honor, Infinix, Xiaomi, Tecno and Samsung lead the Ecuadorian market and together hold about 90% of national preference (unnamed sector data); the average selling price is US$120-125; Ecuador imported about 3.2 million phones worth about US$420 million in 2024, mostly from China. Published 31 May 2025. — [La Nación](https://lanacion.com.ec/marcas-chinas-dominan-el-mercado-celular-en-ecuador-precios-accesibles-y-tecnologia-atractiva-impulsan-las-ventas/)
- Low and mid-range models account for most sales because average spending per customer is moderate; "los usuarios priorizan la memoria RAM y ROM", followed by camera quality and design (Jorge Cadme, general manager of distributor Duocell). The same article says Duocell imported more than 521,000 units in 2024 but also "sells about 250,000 phones per month"; these two figures look inconsistent and should be treated with caution. — [La Nación](https://lanacion.com.ec/marcas-chinas-dominan-el-mercado-celular-en-ecuador-precios-accesibles-y-tecnologia-atractiva-impulsan-las-ventas/)
- Estimated formal-market share in Ecuador, 2024 (older data, from a PUCE thesis; seen via search summary, not fetched): Honor 20%, Xiaomi 18%, Infinix 18%, Tecno 14%, Samsung 10%, Apple 8%. — [PUCE repository](https://repositorio.puce.edu.ec/server/api/core/bitstreams/554f0712-a1de-4d54-8321-1f7d49747dc0/content)
- Canalys (Q1 2025): Xiaomi was third in Ecuador with 15% share and 13% year-on-year growth; another outlet cites 13% share for Xiaomi from a Canalys report (March 2025, probably earlier data). — [CCQ](https://ccq.ec/con-un-desempeno-solido-en-el-primer-trimestre-de-2025-xiaomi-mantiene-su-impulso-en-ecuador-y-en-los-mercados-clave-de-america-latina/); conflicting figure in [Ecuador en Directo](https://ecuadorendirecto.com/2025/03/27/xiaomi-consolida-su-liderazgo-alcanzando-el-13-del-mercado-de-smartphones/)
- Omdia, full-year 2025 Latin America: record 140.5 million units (+3%); Samsung 46.9M (+9%), Xiaomi 24.6M (+8%), Motorola 21.6M (-5%), HONOR 11.8M (+48%), Transsion (Infinix/Tecno/itel) 8.9M (-30%). "Brazil, Central America and Ecuador reached record shipment levels" in 2025. Omdia expects a tougher 2026 due to rising memory costs and tighter vendor portfolios. Published 17 Feb 2026. — [TelecomLead / Omdia](https://telecomlead.com/smart-phone/latin-america-smartphone-shipments-hit-record-140-5-mn-as-samsung-leads-market-growth-124597)
- Omdia also reports (via search summary) that the Caribbean, Colombia and Ecuador now represent over 40% of HONOR's Latin American shipments. — [Omdia 3Q25](https://omdia.tech.informa.com/pr/2025/dec/latin-america-smartphone-shipments-grow-1percent-in-3q25-reaching-highest-quarterly-levels-since-2015)
- Counterpoint (via search summary): Latin American shipments grew 1.8% in 2025, HONOR was the fastest-growing brand, and Counterpoint expects the regional market to fall about 14% in 2026. Growth figures differ from Omdia's (3%). — [TelecomLead / Counterpoint](https://telecomlead.com/smart-phone/top-10-smartphone-vendors-drive-latin-america-market-growth-in-2025-124603)
- A commercial distributor blog claims Samsung regained first place in Colombia, Ecuador and Peru in Q2 2026 (commercial source, not fetched, unverified). — [A1A Solutions](https://www.a1asolutions.com/post/samsung-primer-lugar-colombia-ecuador-peru-2026)
- A June 2026 blog lists the "5 best-selling phones in Ecuador": Honor Magic 7 Lite 5G (from US$299), Xiaomi Redmi Note 14 Pro (from US$249), iPhone 16 (from US$799), Samsung Galaxy A16 5G (from US$189) and Infinix Hot 60i (from US$99). It cites no data source or methodology, so it is low-reliability, but it is consistent with the brand picture above. — [Noticias de Primera, 16 Jun 2026](https://noticiasdeprimera.com/tecnologia/celulares/celulares-mas-vendidos-ecuador-junio-2026/)
- Mercado Libre Ecuador labels the Redmi Note 14 Pro as "más vendido" (platform badge, per search summary; page returned 403 when fetched). — [Mercado Libre Ecuador](https://listado.mercadolibre.com.ec/celulares-y-telefonia/celulares-y-smartphones/celulares-mas-vendidos-smartphones)
- The Redmi Note 17 is officially sold in Ecuador (Xiaomi publishes premium-service terms specific to Ecuador). Mercado Libre Ecuador listings (undated, inconsistent) show the Redmi Note 17 6 GB/256 GB between about US$279 and US$319. — [Xiaomi Ecuador](https://www.mi.com/latin-es/support/policy/redminote17-premium-service-ec); [Mercado Libre Ecuador](https://listado.mercadolibre.com.ec/celulares-xiaomi)

### Inferences
- [Judgment] The volume price band in Ecuador is roughly US$90-170 (around the US$120-125 average), with a second, smaller mid-range band at US$200-330 (Redmi Note, Honor X/Magic Lite, Galaxy A mid). A 5-product WhatsApp collection should cover both bands.
- [Judgment] Because buyers prioritize RAM/ROM, the WhatsApp product titles and first description line should start with "RAM + almacenamiento" (e.g., "6 GB + 256 GB"), then battery and camera.
- [Judgment] Brands with the strongest pull for a WhatsApp buyer in Ecuador are Samsung (trust, resale), Xiaomi/Redmi Note (recognized value), Honor (leader in recent local sources) and Infinix (cheapest with good RAM/storage). Motorola is strong regionally but does not appear in any Ecuador-specific ranking found, and the store carries none.
- [Judgment] Tablets: no Ecuador demand data was found; they are a secondary item, mainly for children/students and gifts (Christmas and Sierra back-to-school).

### Gaps
- No Ecuador tablet sales data or brand shares were found.
- No authoritative 2026 Ecuador phone share (IDC/Counterpoint/Canalys by country) was found; the latest Ecuador-specific share figures are 2024 (PUCE) and Q1 2025 (Canalys via press releases).
- No Cuenca/Azuay-specific phone demand data was found.

## From the store catalog: which computadoras and celulares products should go in the WhatsApp collections, ranked?

### Takeaway
Computadoras has 16 products but only 4 in stock, so the WhatsApp collection can hold only those 4 today (ranked: Lenovo V15 G5 i5, PHX i5 16 GB, Lenovo V14 G5 Core 7, ASUS NUC barebone), plus a restock list of 6 to reach about 10. Celulares has only 3 phones in stock once the excluded Xtratech tablet is removed (Redmi Note 17, Infinix Smart 9, Redmi A5 64 GB, each with 1 unit). The 4th and 5th picks (Samsung Galaxy A16 and Redmi Note 14) are out of stock and will not show in WhatsApp until they are restocked, because the feed skips agotado items.

### Cited Findings
- Computadoras: 16 products, 4 with stock (`agotado: false`): Lenovo V15 G5 i5 13th gen (stock 5), Lenovo V14 G5 Core 7 240H (stock 2), PHX 15.6" i5 12th gen (stock 1), NUC ASUS 14 Essential (stock 1). No product in the category is marked `bajo_pedido`. There are no desktops or all-in-ones in the category (only the NUC mini PC). — [Catálogo JSON](https://skynetsmart.com.ec/catalogo.json)
- Celulares: 19 products, 4 with stock: Redmi Note 17 6/256 (1), Infinix SMART9 (1), Redmi A5 64 GB (1), Tablet Xtratech IguanaPad X739Q (1, excluded by the owner). The other 15 are `agotado: true` with `stock_real: 0`; none is `bajo_pedido`. — [Catálogo JSON](https://skynetsmart.com.ec/catalogo.json)
- The NUC ASUS 14 Essential description says "formato Barebone ... (No incluye memoria RAM ni almacenamiento)". — [Catálogo JSON](https://skynetsmart.com.ec/catalogo.json)
- The PHX laptop description identifies it as PHX TK-E180 with Core i5-1235U, 16 GB, 256 GB SSD, numeric keypad and Windows 11 Pro included. The Lenovo V14 G5 description lists Core 7 240H (10 cores), 16 GB DDR5, 1 TB SSD, FHD anti-glare, MIL-STD-810H, Wi-Fi 6, RJ-45. The HP 255 G10 description says FreeDOS (no Windows). The Dell Latitude 5430 description says Windows 11 Pro included; it does not state whether the unit is new or refurbished. — [Catálogo JSON](https://skynetsmart.com.ec/catalogo.json)
- The Redmi Note 17 description: Snapdragon 6s 4G Gen 2, 6 GB RAM, 256 GB, 50 MP camera, IP65, 7,700 mAh battery, 45 W charging. Infinix SMART9: 6.7" HD+ 120 Hz, Helio G81, 6 GB RAM + 128 GB, 5,000 mAh. — [Catálogo JSON](https://skynetsmart.com.ec/catalogo.json)
- The Meta feed marks every included item as `condition: new` and `availability: in stock`, and excludes items with `agotado: true`. — [Local file](C:\Users\Dell\Documents\GitHub\SKYNETSMART1\scripts\generar-catalogo.mjs)

### Inferences

#### Collection "Computadoras": in the WhatsApp catalog now (all in stock)

| # | Producto (titulo) | Código | Precio (IVA incl.) | Stock | Reason [Judgment, based on the evidence above] |
|---|---|---|---|---|---|
| 1 | Laptop Lenovo V15 G5 15.6" (Intel Core i5 13ra Gen / 8GB RAM / 512GB SSD) FHD | 5935 | US$799 | stock_real 5, agotado false, estado_web none | Lenovo + Core i5 + 512 GB SSD + FHD is the mainstream student/office configuration at Ecuadorian retailers, and it is the only computer with real depth (5 units). Caveat: US$799 is above the undated Mercado Libre listings for the same configuration (about US$710-731); WhatsApp buyers compare prices, so consider a sharper price or bundle (mouse, backpack, or 8 GB RAM upgrade). |
| 2 | Laptop PHX 15.6" (Intel Core i5 12va Gen / 16GB RAM / 256GB SSD) | 6309 | US$660 | stock_real 1, agotado false | The cheapest complete laptop in stock, with 16 GB RAM, numeric keypad and Windows 11 Pro included (a concrete selling point against FreeDOS models). Caveats: PHX is an unknown brand (lower trust when buying sight-unseen over WhatsApp) and 256 GB is small. Show photos of the actual unit and stress warranty. |
| 3 | Laptop Lenovo V14 G5 Core 7 240H 16GB 1TB 14 | 6340 | US$1,075 | stock_real 2, agotado false | The premium option for professionals, engineering/architecture students and businesses (10-core H-series CPU, 16 GB DDR5, 1 TB, military-grade durability, Ethernet). Narrower audience above US$900, but it anchors the collection and makes the US$799 model look reasonable. |
| 4 | NUC ASUS 14 Essential Intel N150 DDR5 | 5684 | US$235 | stock_real 1, agotado false | For small businesses (cash register, point of sale, kiosk, reception). It is a barebone without RAM or SSD, so the WhatsApp title/description must say "sin RAM ni SSD" or, better, be sold as a kit price with RAM + SSD installed; otherwise it will attract misleading "computer for US$235" inquiries. |

Recommended size now: 4 (all eligible items). The collection cannot reach 12-15 with current stock; there are only 16 products in the category.

#### Computadoras: restock list (currently agotado, will appear only when stock returns), in priority order

| # | Producto (titulo) | Código | Precio | Stock status | Reason [Judgment] |
|---|---|---|---|---|---|
| R1 | Laptop HP 255 G10 15.6" AMD Ryzen 5 7535U / 16GB RAM / 512GB SSD | 6114 | US$712 | agotado true, stock_real 0 | Best spec-per-dollar in the catalog: HP (top-4 brand), 16 GB + 512 GB at US$712, below comparable HP listings (HP 250 G10 i5/16/512 at US$965 on PriceHunterEC). Ships with FreeDOS: offer Windows installation. |
| R2 | Laptop ASUS 14" (Intel Core 5 120U / 8GB RAM / 256GB SSD) | 6305 | US$595 | agotado true | The only new laptop under US$600: the entry price point for students and first-time buyers. |
| R3 | Laptop ASUS 15.6" (Intel Core 5 120U / 16GB RAM / 512GB SSD) FHD | 6318 | US$765 | agotado true | Current-generation ASUS Vivobook with the "recommended" 16 GB/512 GB configuration; good alternative to the Lenovo V15 G5. |
| R4 | Laptop Dell Latitude 5430 14" / Core i5 12va Gen vPro / 16GB RAM / 256GB SSD | 6140 | US$499 | agotado true | Business-grade Dell with Windows 11 Pro under US$500: strong for small businesses and offices. Verify whether it is new or refurbished; the Meta feed declares all items "new". |
| R5 | Laptop Lenovo IdeaPad Slim 3 15.3" / Core i5 13va Gen / 16GB RAM / 512GB SSD | 5635 | US$819 | agotado true | Lenovo consumer line, 16 GB/512 GB, slimmer and better screen; for students who want a nicer design. |
| R6 | Laptop Lenovo V15 G4 15.6" / Ryzen 7 7730U / 16GB RAM / 512GB SSD | 6021 | US$676 | agotado true | Very strong value (Ryzen 7 + 16 GB under US$700), but it is a previous generation and may no longer be available from suppliers. |

Not recommended: 4760 "Lenovo V14 G3 IAP" (US$718, older 12th gen with no specs in the title), 5663 "HP 250 G10" (US$534, no specs in the title; fix the title before using it), and the three i7 models at US$900-1,075 (5782, 5934, 6317), which duplicate the premium slot already covered by 6340 at the same or similar price.

Target size when restocked: about 10 (4 in stock + R1-R6), covering under US$600 (NUC kit, Dell, ASUS 14), US$600-850 (PHX, HP 255, ASUS 15, V15 G4, V15 G5, Slim 3) and over US$900 (V14 G5 Core 7).

#### Collection "Celulares y Tablets": the 5 products (Xtratech IguanaPad X739Q excluded as instructed)

| # | Producto (titulo) | Código | Precio | Stock | Reason [Judgment] |
|---|---|---|---|---|---|
| 1 | Celular Xiaomi Redmi Note 17 6GB 256GB Negro | 6427 | US$325 | stock_real 1, agotado false | Newest model in the catalog, from the Redmi Note line that local sources and Mercado Libre labels associate with best-sellers (Note 14 Pro). It has the specs Ecuadorians ask for (256 GB, 7,700 mAh, 50 MP, IP65). Caveats: US$325 is above the undated Mercado Libre listings (about US$279-319), and the price is well above the US$120-125 average ticket. Only 1 unit. |
| 2 | Infinix SMART9 | 5675 | US$128 | stock_real 1, agotado false | Sits exactly at Ecuador's average phone ticket (US$120-125) and offers 6 GB RAM + 128 GB, 120 Hz, 5,000 mAh: the "RAM and ROM" buyers prioritize. Infinix is one of the top-5 brands in Ecuador. Only 1 unit. Improve the title to "Infinix Smart 9 6GB + 128GB". |
| 3 | XIAOMI Redmi A5 (64GB) | 5614 | US$95 | stock_real 1, agotado false | The cheapest phone (under US$100): for older adults, a first phone for children, or a backup phone. Xiaomi has strong brand recognition. Weak point: 64 GB storage, so rank it below the Smart 9. Only 1 unit. |
| 4 | Samsung A16 | 5706 | US$162 | agotado true, stock_real 0, estado_web none | Samsung leads Latin America (Omdia 2025) and is the most trusted brand; the Galaxy A16 appears among Ecuador's best-sellers in local lists. It fills the US$150-200 gap between the US$128 and US$325 phones. Alternative if the supplier has it: Smartphone Samsung Galaxy A07 6.7" / 4GB RAM / 128GB / Negro, code 6018, US$168, agotado. **Will not appear in WhatsApp until restocked.** Retitle to "Samsung Galaxy A16 + RAM/storage". |
| 5 | Xiaomi Redmi Note 14 | 5728 | US$227 | agotado true, stock_real 0, estado_web none | Redmi Note family has the best evidence of demand in Ecuador; fills the US$200-250 mid band. **Will not appear in WhatsApp until restocked.** Alternatives for slot 5, in order: Infinix Hot 60i 256GB (Titanium Silver), codigoInterno 6058, US$207, agotado (named among top sellers in a local list, but that list quotes "from US$99", so verify the store's price is competitive); Honor X5B Plus, code 5709, US$135, agotado (Honor is the leading brand in several Ecuador sources, but the X5b line is an older model); Tablet Lenovo Tab M11 11" (TB336FU) 8GB RAM / 128GB SSD, code 6174, US$285, agotado (if the owner wants one tablet in the collection, best for Sierra back-to-school and Christmas gifts). |

Practical consequences [Judgment]:
- With the current feed code, the WhatsApp collection "Celulares" will show only 3 phones today, and each has a single unit: when one sells, it disappears automatically from the catalog. To have 5 visible, the owner must restock A16 and Redmi Note 14 (or the alternatives), or the feed code must be changed so that items marked `bajo_pedido` are published with an "available for order" style availability (whether Meta accepts that value for WhatsApp catalogs was not verified).
- The store has no Honor, Tecno or Motorola phone in stock, although Honor and Tecno are among Ecuador's leading brands; restocking one Honor model in the US$130-300 band would align the catalog with local demand.
- Several old phone listings use generic titles ("Samsung A16", "Infinix Hot 5OI", "Honor X5B") without RAM/storage; for WhatsApp, the titles should include RAM + storage, since that is what buyers compare first.

### Gaps
- No sales history from the store was available, so the ranking is based on market evidence, stock depth and price positioning, not on the store's own sell-through.
- Supplier availability and restock lead times for the agotado items are unknown; some (V15 G4, Honor X5b, Redmi Note 14) may be discontinued models.
- Whether the Dell Latitude 5430 (6140) is new or refurbished is not stated in the catalog.
- Competitor prices are from undated Mercado Libre search snippets (the site blocked direct fetching), so the "store price is above market" notes for codes 5935 and 6427 need a manual check.
- Whether Meta's WhatsApp catalog accepts an "available for order"/"preorder" availability for bajo pedido items was not researched.
