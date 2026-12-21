# Métodos para migrar TODO de una laptop Windows 11 a una PC de escritorio nueva (estado a diciembre 2026)

Notas de investigación. Fecha de corte: 21-dic-2026. Precios en USD. Cada afirmación lleva su fuente; las inferencias propias van separadas.

---

## 1. Opciones oficiales de Microsoft (Windows Backup, transferencia PC a PC, OneDrive): qué mueven y qué no

### Takeaway
La transferencia local "PC a PC" que Microsoft lanzó en 2025 **ya fue retirada** (oct-2026). Lo único oficial que queda es Windows Backup + OneDrive. Solo cubre las 5 carpetas de usuario, la lista de apps (no las apps en sí), el Wi-Fi y algunas preferencias y contraseñas. El plan gratis de OneDrive tiene 5 GB. **No sirve para un usuario avanzado**: no mueve programas de escritorio, AppData, carpetas ocultas como `.claude`, `.ssh` y `.gitconfig`, ni repos fuera de esas 5 carpetas.

### Cited Findings
**Transferencia PC a PC (retirada)**
- La página de soporte de Microsoft dice ahora textualmente: "This feature is no longer available. Use Windows Backup and Restore instead." La versión en español dice "Esta característica ya no está disponible." — [Microsoft Support (EN)](https://support.microsoft.com/en-us/windows/experience/backup-recovery/transfer-your-files-and-settings-to-a-new-windows-pc); [Microsoft Support (ES)](https://support.microsoft.com/es-ES/Windows/Experience/Backup-Recovery/transfer-your-files-and-settings-to-a-new-windows-pc)
- Cronología: Windows Latest vio las pruebas en mayo de 2025, Microsoft confirmó el despliegue en su blog Insider de junio de 2025 y publicó el documento de soporte en julio de 2025. El retiro fue gradual: primero salió de las compilaciones Release Preview (10-sep-2026), luego del update opcional KB5124010 y llegó a todos los PCs con el Patch Tuesday del 13-oct-2026 (KB5127648). Las notas dicen "PC-to-PC Migration is no longer available." Microsoft no explicó por qué. — [Windows Latest, 2-nov-2026](https://www.windowslatest.com/2026/11/02/microsoft-doesnt-care-if-you-hate-onedrive-kills-windows-11s-best-local-way-to-move-to-a-new-pc-and-only-gives-you-5gb-free/)
- Otros medios confirman el retiro: [Slashdot](https://tech.slashdot.org/story/26/11/07/2333220/microsoft-removes-pc-to-pc-migration-from-windows-11-points-users-to-onedrive-based-backup), [Neowin](https://www.neowin.net/news/windows-11s-long-tested-pc-migration-feature-is-being-pulled-by-microsoft/), [9to5Windows](https://9to5windows.com/microsoft-kills-windows-11-pc-to-pc-transfer-tool/), [Digital Citizen](https://www.digitalcitizen.life/windows-11-local-file-transfer-deprecation/)
- Cuando existía, funcionaba así: ambos PCs en la misma red Wi-Fi o LAN; se emparejaban con el nombre del PC viejo y un código de un solo uso. El PC viejo podía tener Windows 10 u 11 y el nuevo necesitaba Windows 11 versión 2024 o posterior. — [Microsoft Support](https://support.microsoft.com/en-us/windows/experience/backup-recovery/transfer-your-files-and-settings-to-a-new-windows-pc)
- **Movía:** archivos de cualquier carpeta o unidad, además de fondo de pantalla, temas y personalización. **No movía:** archivos de sistema (Program Files, Temp), archivos de OneDrive, aplicaciones instaladas, contraseñas y credenciales guardadas, ni unidades cifradas con BitLocker (había que descifrarlas antes). — [Microsoft Support](https://support.microsoft.com/en-us/windows/experience/backup-recovery/transfer-your-files-and-settings-to-a-new-windows-pc); [Windows Latest](https://www.windowslatest.com/2026/11/02/microsoft-doesnt-care-if-you-hate-onedrive-kills-windows-11s-best-local-way-to-move-to-a-new-pc-and-only-gives-you-5gb-free/)

**Windows Backup + OneDrive (lo que queda)**
- Sincroniza Escritorio, Documentos, Imágenes, Videos y Música con OneDrive y los restaura con una cuenta Microsoft **personal**. No admite cuentas de trabajo ni de escuela. — [Windows Latest](https://www.windowslatest.com/2026/11/02/microsoft-doesnt-care-if-you-hate-onedrive-kills-windows-11s-best-local-way-to-move-to-a-new-pc-and-only-gives-you-5gb-free/)
- También respalda la lista de apps instaladas, las redes Wi-Fi y las contraseñas guardadas. Las apps hay que reinstalarlas desde los "pins" del menú Inicio; Windows Backup no transfiere las apps en sí. — [Windows Latest](https://www.windowslatest.com/2026/11/02/microsoft-doesnt-care-if-you-hate-onedrive-kills-windows-11s-best-local-way-to-move-to-a-new-pc-and-only-gives-you-5gb-free/)
- OneDrive gratis tiene 5 GB. En la captura de la propia Microsoft ya aparecían 4.5 GB usados. Para más espacio hay que pagar. — [Windows Latest](https://www.windowslatest.com/2026/11/02/microsoft-doesnt-care-if-you-hate-onedrive-kills-windows-11s-best-local-way-to-move-to-a-new-pc-and-only-gives-you-5gb-free/)
- El retiro no afecta la copia por USB ni el uso compartido cercano (Nearby Sharing). Microsoft sigue documentando la transferencia con almacenamiento externo. — [Slashdot](https://tech.slashdot.org/story/26/11/07/2333220/microsoft-removes-pc-to-pc-migration-from-windows-11-points-users-to-onedrive-based-backup)

### Inferences
- Windows Backup solo cubre las 5 carpetas conocidas. Por eso no incluye, por ejemplo, `C:\Users\<usuario>\.claude` (skills y config de Claude Code), `.ssh`, `.gitconfig`, `AppData` (perfiles de navegador sin sincronizar, config de VS Code y extensiones), ni repos en `Documents\GitHub` si Documentos no se respalda o pasa de 5 GB.
- Para alguien con informes, repos de la web y skills, Windows Backup sirve a lo sumo como complemento para restaurar el Wi-Fi y la lista de apps. No sirve como método principal.

### Gaps
- No pude abrir la página oficial "Getting started with Windows Backup" (dio 404). La lista exacta de "settings" y "credentials" que respalda Windows Backup viene de Windows Latest, no de Microsoft.
- No encontré si Microsoft planea un reemplazo local de la transferencia PC a PC.

---

## 2. Clonar el disco o pasar el SSD de la laptop a la PC (Macrium, Clonezilla, etc.): riesgos

### Takeaway
Clonar o mover el SSD lleva la instalación y los archivos, **pero no la licencia**. Si la laptop trae Windows OEM preinstalado (lo típico en una Dell con "Home Single Language"), lo esperable es que **no se active** en la PC nueva. Además arrastra drivers de laptop y exige tener a mano la clave de recuperación de BitLocker. **No se recomienda para pasar de laptop a escritorio.**

### Cited Findings
- Tras un cambio de hardware importante (placa base), "Windows will no longer find a license that matches your device, and you'll need to reactivate Windows". La edición debe ser la misma antes y después. Si la licencia digital está vinculada a una cuenta Microsoft, se puede reactivar con el solucionador de activación, opción "I changed hardware on this device recently". — [Microsoft Support: Reactivating Windows after a hardware change](https://support.microsoft.com/en-us/windows/reactivating-windows-after-a-hardware-change-2c0e962a-f04c-145b-6ead-fb3fc72b6665)
- Esa página de Microsoft **no** dice explícitamente que las licencias OEM no se puedan transferir. Las respuestas en foros de Microsoft sí lo dicen: la licencia OEM queda ligada a la primera placa base donde se activó, mientras que una licencia Retail (p. ej. una Pro comprada aparte) sí es transferible. Fuente comunitaria, no documento oficial. — [Microsoft Q&A](https://learn.microsoft.com/en-us/answers/questions/5855674/how-do-i-move-a-windows-11-pro-license-to-a-new-sy); [Microsoft Tech Community](https://techcommunity.microsoft.com/discussions/windows11/can-i-fit-my-old-pc-hard-drive-into-my-new-pc-just-to-activate-windows-11/4453297); [Tom's Hardware forum](https://forums.tomshardware.com/threads/transfering-oem-license.3828819)
- Mover o clonar un SSD "transfers your installation and files, not the license rights". — [Position Is Everything (guía, fuente secundaria)](https://www.positioniseverything.net/how-to-transfer-a-windows-11-license-to-another-pc/)
- BitLocker: si la clave de recuperación está en la cuenta Microsoft, se consulta en https://aka.ms/myrecoverykey. Microsoft Support no puede recuperar, dar ni recrear una clave perdida. — [Microsoft Support: Find your BitLocker recovery key](https://support.microsoft.com/en-us/windows/find-your-bitlocker-recovery-key-6b71ad27-0b89-ea08-f143-056f5ab347d6)
- Macrium Reflect Free fue retirado. La v8.0.7167 fue la última con actualizaciones de funciones o correcciones, y los parches de seguridad siguieron hasta inicios de 2024. Reflect X pasó a suscripción anual. Las fuentes no coinciden en el precio: una dice US$49.99 por año y por PC, otra US$70 por PC. — [gHacks](https://www.ghacks.net/2022/11/27/backup-software-macrium-reflect-free-is-being-retired/); [Microsoft Q&A](https://learn.microsoft.com/en-us/answers/questions/4296193/macrium-reflect-free-version-being-retired); [Neowin](https://www.neowin.net/news/macrium-reflect-free-windows-backup-software-will-be-dead-soon-limited-support-announced/)
- En foros de AskWoody se discutió el caso concreto de clonar una laptop W11 a un escritorio W11 de reemplazo. — [AskWoody](https://askwoody.com/forums/topic/can-i-clone-my-w11-laptop-to-a-w11-replacement-desktop)

### Inferences
- Una PC nueva ya viene con su propio Windows 11 y licencia. Clonar encima la sobrescribe y arriesga perder la activación de la PC nueva, si era OEM y no estaba vinculada a una cuenta Microsoft. También arrastra drivers y utilidades de la laptop (Dell, batería, touchpad, gráficos integrados) que no aplican a un escritorio.
- Pasar de laptop a escritorio es justamente el caso de "hardware distinto", donde clonar da más problemas. Es mejor dejar la instalación limpia de la PC nueva y mover datos y programas.
- Una imagen completa del disco de la laptop sí es útil, pero **como respaldo de seguridad** guardado en un disco externo, no para restaurarla en la PC nueva.
- Antes de cualquier cosa conviene anotar la clave de BitLocker de la laptop (`manage-bde -protectors -get C:` o aka.ms/myrecoverykey) por si se necesita sacar su SSD y leerlo desde otro equipo.

### Gaps
- No pude abrir la página de precios de Macrium (403). No confirmé el precio actual de Reflect X Home ni si ReDeploy (restaurar en hardware distinto) viene incluido.
- No investigué Clonezilla en detalle: es gratis y de código abierto, pero no tiene herramienta para hardware distinto. Esto no se verificó con fuente.

---

## 3. Herramientas de terceros (Laplink PCmover, EaseUS Todo PCTrans): costo, qué mueven, fiabilidad

### Takeaway
Son las únicas opciones que intentan mover **programas instalados** con su configuración. Cuestan entre ~US$45 y US$70 por una migración. PCmover tiene historial de alianzas con Microsoft. Para programas como VS Code, Office o navegadores suele ser más fiable reinstalarlos y sincronizar. Estas herramientas sirven más bien para programas antiguos o con licencias difíciles de reinstalar.

### Cited Findings
**Laplink PCmover**
- Microsoft se ha asociado con Laplink varias veces y recomendó PCmover para pasar programas, archivos y perfiles a PCs nuevos con Windows 10. En 2015 Microsoft ofreció PCmover Express gratis por un año, y en 2014 dio PCmover Express gratis a los usuarios de Windows XP tras retirar Windows Easy Transfer. — [Wikipedia: PCmover](https://en.wikipedia.org/wiki/PCmover)
- Ediciones según Wikipedia: **Express** mueve archivos, cuentas de usuario y ajustes, pero **no aplicaciones**. **Home** mueve archivos, ajustes y aplicaciones solo del usuario conectado, y el PC viejo solo puede tener una unidad o partición. **Professional** mueve archivos, carpetas y ajustes (el artículo no detalla las apps). **Enterprise** mueve apps, ajustes, datos y cuentas. — [Wikipedia: PCmover](https://en.wikipedia.org/wiki/PCmover)
- Según Laplink y Dummies, Professional mueve "apps and programs… files, settings, and user profiles" (material de marketing). — [Dummies](https://www.dummies.com/article/laplinks-pcmover-program-229199)
- Precios de PCmover Professional 11 en tiendas: Staples US$49.99 (1 uso) y US$85.99 (2 usos); Walmart US$44.95 (1 uso) y US$69.95 (2 usos); Ashampoo US$60. — [Staples](https://staples.com/laplink-pcmover-professional-11-1-use-windows-download-f6lbaababeaqcbc/product_24341227); [Staples 2 usos](https://www.staples.com/laplink-pcmover-professional-11-2-uses-windows-download-kanu78vbkew6jfd/product_24341228); [Walmart](https://www.walmart.com/ip/288551575); [Ashampoo](https://www.ashampoo.com/en-us/pcmover-professional)
- La Universidad de Michigan aconseja sacar de la transferencia los datos innecesarios en vez de ignorar las advertencias de tamaño. — [U. Michigan KB](https://teamdynamix.umich.edu/TDClient/30/Portal/KB/Article/12301/PC-Mover-What-is-it-and-What-is-Transferred)

**EaseUS Todo PCTrans**
- Pro, en la tienda oficial: una licencia para **2 computadoras**. Mensual US$49.95, anual US$59.95, "Lifetime Upgrades" US$69.95. Los planes mensual y anual se renuevan solos. Garantía de devolución de 30 días. — [EaseUS (tienda oficial)](https://www.easeus.com/pc-transfer-software/pctrans-pro-buy.html)
- Versión Free: según la ayuda de EaseUS, hasta 5 programas y 2 GB de archivos. Otras fuentes dicen 2 apps y 500 MB, posiblemente de versiones anteriores. **Las fuentes no coinciden.** — [EaseUS Online Help](https://www.easeus.com/support/todo-pctrans/index.html); [EaseUS upgrade page](https://www.easeus.com/free-pc-transfer-software/upgrade.html); [PCWelt](https://www.pcwelt.de/?p=1192101)

### Inferences
- Ninguna de estas herramientas garantiza mover bien antivirus, drivers, programas con licencia ligada al hardware ni herramientas de desarrollo con PATH o variables de entorno (Node, Python, Git). Para un usuario avanzado, lo más limpio es reinstalar esas herramientas con winget y copiar solo su config.
- Si se compra una, el plan mensual de EaseUS (US$49.95, se cancela después) o PCmover Pro de 1 uso (~US$45–50) cubren una sola migración. Hay que **cancelar la renovación automática** de EaseUS.

### Gaps
- No pude abrir laplink.com (403). Faltan la lista oficial de exclusiones de PCmover, el precio oficial directo y si sigue incluyendo "Free Transfer Assistance".
- No encontré reseñas independientes de 2025–2026 (PCWorld, How-To Geek) que midan la fiabilidad de estas herramientas con programas modernos.

---

## 4. Copia manual por disco externo o red (robocopy): cómo copiar el perfil con seguridad y qué trampas hay

### Takeaway
Robocopy (incluido en Windows) copia archivos ocultos, rutas largas y fechas, y deja un log verificable. Es el método más completo y gratuito para **datos**. Hay que ajustar los reintentos (por defecto son 1 millón, con 30 s de espera), excluir junctions (`/XJ`) y descargar antes los archivos "solo en la nube" de OneDrive y Dropbox.

### Cited Findings
- `/E` copia subcarpetas, incluidas las vacías. `/COPY` por defecto es **DAT** (datos, atributos, fechas). `/DCOPY` por defecto es **DA**, así que hay que poner `/DCOPY:DAT` para conservar las fechas de las carpetas. `/COPYALL` equivale a `/COPY:DATSOU` (incluye permisos y propietario). — [Microsoft Learn: robocopy](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/robocopy)
- `/XJ` excluye junction points, que "normally included by default". También existen `/XJD` (solo carpetas) y `/XJF` (solo archivos). — [Microsoft Learn](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/robocopy)
- Reintentos: por defecto `/R` vale **1,000,000** y `/W` **30 segundos**. Un archivo bloqueado puede colgar la copia casi indefinidamente si no se ponen `/R` y `/W` bajos. — [Microsoft Learn](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/robocopy)
- Rutas largas: robocopy admite rutas de más de 256 caracteres por defecto; `/256` lo desactiva. — [Microsoft Learn](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/robocopy)
- `/B` (modo backup) ignora los permisos que bloquearían el acceso. `/ZB` usa modo reiniciable y pasa a modo backup si se niega el acceso. `/MT:n` usa varios hilos (por defecto 8, máximo 128). `/LOG:` y `/TEE` dejan un registro. `/L` solo lista, sin copiar (sirve de simulacro). — [Microsoft Learn](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/robocopy)
- `/MIR` = `/E` + `/PURGE`: **borra en el destino** lo que no está en el origen. Es peligroso si se invierten origen y destino. — [Microsoft Learn](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/robocopy)
- Códigos de salida: 0–7 significan sin fallos (1 = todo copiado). **8 o más indica al menos un fallo.** — [Microsoft Learn](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/robocopy)
- Al copiar desde la *raíz* de una unidad, la carpeta destino hereda los atributos oculto y de sistema. — [Microsoft Learn](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/robocopy)
- Los ejemplos oficiales de Microsoft usan `robocopy C:\Users\Admin\Records D:\Backup /E /ZB /LOG:...` y `/S /E /COPY:DAT /MT:16 /LOG:...`. — [Microsoft Learn](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/robocopy)
- OneDrive Files On-Demand: los archivos "solo en línea" (icono de nube) no ocupan espacio en el disco y se descargan solo al abrirlos. Con "Always keep on this device" quedan descargados. — [Microsoft Support: OneDrive Files On-Demand](https://support.microsoft.com/en-us/office/save-disk-space-with-onedrive-files-on-demand-for-windows-0e6860d3-d9f3-4971-b321-7092438fb38e)

### Inferences (no verificadas con fuente; criterio técnico)
- Comando propuesto para copiar el perfil a un disco externo `E:`, sin borrar nada en el origen:
  `robocopy "C:\Users\Dell" "E:\Respaldo\Dell" /E /COPY:DAT /DCOPY:DAT /XJ /R:1 /W:1 /MT:16 /XD "AppData\Local\Temp" "AppData\Local\Packages" /XF NTUSER.DAT* ntuser.dat* UsrClass.dat* /LOG:E:\Respaldo\log_perfil.txt /TEE /NP`
  - Robocopy no excluye los archivos ocultos salvo que se use `/XA:H`, así que `.claude`, `.ssh`, `.gitconfig`, `.vscode` y similares **sí** se copian.
  - `/XJ` evita los bucles por las junctions heredadas ("Application Data", "Mis documentos", "Configuración local").
  - Los archivos del registro del usuario (NTUSER.DAT) están en uso y no sirven en otro PC. Por eso se excluyen.
  - **No usar `/MIR`** en la primera copia.
- En la PC nueva **no conviene restaurar el perfil entero encima del perfil nuevo**: se pueden pisar AppData y configuraciones de programas que todavía no están instalados. Es mejor copiar el respaldo a una carpeta aparte y luego mover selectivamente: Documentos, Escritorio, `Documents\GitHub`, `.claude`, `.ssh`, `.gitconfig`, `AppData\Roaming\Code\User` (config de VS Code), etc.
- **OneDrive y Dropbox:** antes de copiar, marcar las carpetas como "Siempre mantener en este dispositivo" y esperar a que termine la descarga. Si no, robocopy puede forzar la descarga de cada placeholder (lento y con riesgo de fallo) o el contenido queda en la nube. En el PC nuevo basta con iniciar sesión en OneDrive o Dropbox y se resincroniza.
- Para repos de Git: además de copiarlos, hacer `git status` y `git push` (o al menos `git stash`) en cada repo. Así GitHub queda como segunda copia. Las carpetas sin seguimiento (como `reports/` y `research_notes/` en el repo de la web) **no** están en GitHub y dependen de la copia física.
- Navegadores (Chrome/Edge): lo más fiable es iniciar sesión y sincronizar en vez de copiar el perfil de AppData.

### Gaps
- No encontré fuente oficial sobre cómo trata robocopy los placeholders de OneDrive ni los archivos "online-only" de Dropbox. La recomendación de descargarlos antes es una inferencia.
- No encontré documentación de Microsoft sobre qué partes de AppData es seguro copiar entre PCs.

---

## 5. Enfoque híbrido recomendado para un usuario avanzado y cómo verificar que no se perdió nada

### Takeaway
Combinar: (1) una imagen completa del disco de la laptop como seguro; (2) robocopy del perfil a un disco externo, con log; (3) instalación limpia de programas en la PC nueva y restauración selectiva de configs; (4) sincronizar en la nube lo que ya está en la nube (GitHub, OneDrive, navegador). Después, comparar conteos y tamaños, y **no tocar la laptop durante varias semanas**.

### Cited Findings
- Robocopy con `/L` lista sin copiar, y su resumen y log dan los totales de directorios, archivos y bytes. Un código de salida de 8 o más indica fallos. — [Microsoft Learn: robocopy](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/robocopy)
- Microsoft "highly recommends" crear un log con `/LOG:` para verificar la integridad al terminar. — [Microsoft Learn](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/robocopy)
- Windows Backup sigue siendo útil para restaurar la lista de apps, el Wi-Fi y las contraseñas en el PC nuevo. — [Windows Latest](https://www.windowslatest.com/2026/11/02/microsoft-doesnt-care-if-you-hate-onedrive-kills-windows-11s-best-local-way-to-move-to-a-new-pc-and-only-gives-you-5gb-free/)

### Inferences (plan propuesto; criterio técnico)
1. **En la laptop, preparación:** hacer `git push` en todos los repos; marcar OneDrive y Dropbox como "mantener en el dispositivo"; anotar la clave de BitLocker (aka.ms/myrecoverykey); exportar la lista de programas con `winget export -o E:\apps.json`; verificar que el navegador esté sincronizado con la cuenta.
2. **Respaldo total de seguridad (opcional pero recomendado):** una imagen del disco de la laptop en un disco externo, que no se restaura en la PC nueva. Otra opción más simple: la copia robocopy del punto 3 más la laptop intacta.
3. **Copia de datos:** robocopy del perfil completo (comando de la sección 4) a un disco externo USB 3 o SSD externo, más cualquier otra unidad o partición de datos (D:, etc.). Revisar el log: buscar "ERROR" y "FAILED" y confirmar que el código de salida es menor que 8.
4. **PC nueva:** configurarla con la misma cuenta Microsoft; reinstalar programas (`winget import -i apps.json`, VS Code, Git, Node, Python, Claude Code, Office); luego copiar las carpetas de datos y configs (`.claude`, `.ssh`, `.gitconfig`, config de VS Code) desde el disco externo.
5. **Verificación:** en ambos equipos, contar archivos y bytes por carpeta clave. En PowerShell: `Get-ChildItem -Recurse -Force -File <ruta> | Measure-Object Length -Sum`. También se puede correr `robocopy <origen> <destino> /E /L /XJ /NJH /BYTES` en modo lista: si muestra 0 archivos por copiar, está todo. Abrir varios informes, correr la web localmente y probar una skill de Claude.
6. **Cuarentena:** no formatear ni regalar la laptop por al menos 2–4 semanas (o un ciclo completo de informes) hasta confirmar que no falta nada.
- Costo de este plan: US$0, más un disco externo (si no se tiene) y opcionalmente PCmover o EaseUS (~US$45–70) solo si algún programa no se puede reinstalar.

### Gaps
- No encontré guías 2025–2026 de How-To Geek, PCWorld o Windows Central con un procedimiento híbrido "oficial" que citar. El plan de arriba es una síntesis propia basada en la documentación de robocopy y Windows Backup.
- No verifiqué con fuente la sintaxis exacta de `winget export/import` en esta investigación; conviene confirmarla en learn.microsoft.com antes de publicarla.
