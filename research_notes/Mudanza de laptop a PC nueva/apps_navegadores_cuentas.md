# Mudanza de apps, navegadores, carpetas en la nube y cuentas (laptop Windows 11 -> PC Windows 11)

Notas de investigacion, 21 dic 2026. Fuentes oficiales salvo donde se indica "comunidad" o "terceros".

## 1. Navegadores (Chrome, Edge, Firefox): que sincroniza el perfil y que no; respaldo de contrasenas en CSV

### Takeaway
Iniciar sesion con la misma cuenta en el navegador nuevo trae marcadores, contrasenas, extensiones, configuracion y (si esta activado) historial y pestanas abiertas. La trampa principal es asumir que la sincronizacion esta encendida para todo: hay que comprobarla en la laptop vieja ANTES. El CSV de contrasenas es un buen respaldo de emergencia, pero es texto plano y debe borrarse despues.

### Cited Findings
- Chrome sincroniza, con sesion iniciada: marcadores, lista de lectura, contrasenas, informacion de pago, documentos de identidad, contactos/datos de viaje, extensiones, apps web y configuracion/preferencias. Pestanas e historial solo si se activa "Historial y pestanas". — [Google Chrome Help: Sign in and sync in Chrome](https://support.google.com/chrome/answer/165139)
- Sin iniciar sesion, los marcadores y demas datos quedan solo en el equipo. — [Google Chrome Help](https://support.google.com/chrome/answer/165139)
- Si se usa frase de contrasena (passphrase) de sincronizacion, se necesita en el equipo nuevo; con passphrase el historial completo no se sincroniza (solo URLs escritas en la barra). Cambiar o quitar la passphrase borra los datos cifrados de los servidores de Google y cierra sesion en todos los dispositivos: "exporte primero sus contrasenas". — [Google Chrome Help](https://support.google.com/chrome/answer/165139)
- Limite: hasta 100.000 marcadores por cuenta. — [Google Chrome Help](https://support.google.com/chrome/answer/165139)
- Edge (escritorio) con perfil iniciado sincroniza favoritos (incluye colecciones y lista de lectura), contrasenas, historial, extensiones, configuracion, pestanas abiertas, autorrelleno e informacion de pago; cada tipo se puede activar/desactivar por separado. Borrar datos de navegacion con sync activo los borra en todos los dispositivos. — [Microsoft Support: Sign in to sync Microsoft Edge across devices](https://support.microsoft.com/microsoft-edge/sign-in-to-sync-microsoft-edge-across-devices-e6ffa79b-ed52-aa32-47e2-5d5597fe4674); [Microsoft Learn: Edge enterprise sync](https://learn.microsoft.com/en-us/deployedge/microsoft-edge-enterprise-sync)
- Firefox Sync cubre marcadores, inicios de sesion y contrasenas, direcciones, metodos de pago, complementos (add-ons), configuracion del navegador; pestanas abiertas e historial como opciones. Cifrado de extremo a extremo. Desmarcar un tipo de dato lo borra del servidor pero no de los equipos. — [Mozilla Support: Sync Firefox data](https://support.mozilla.org/en-US/kb/sync)
- Exportar contrasenas de Chrome genera un CSV; Google advierte que si no se borra el archivo, cualquiera que use el equipo puede abrirlo y ver las contrasenas. — [Google Chrome Help: Import or export passwords](https://support.google.com/chrome/answer/13068232)
- Guias de terceros recomiendan borrar el CSV tras importarlo, idealmente con una herramienta de borrado seguro (shredder). — [TechRepublic](https://www.techrepublic.com/article/how-to-export-saved-passwords-from-chrome-to-a-csv-file/)

### Inferences
- Checklist en la laptop vieja: abrir chrome://settings/syncSetup (o edge://settings/profiles/sync) y confirmar que "Contrasenas", "Extensiones" e "Historial y pestanas" estan encendidos; esperar unos minutos; en la PC nueva, iniciar sesion con la MISMA cuenta Google/Microsoft y verificar conteo de contrasenas en passwords.google.com.
- Si hay varios perfiles de Chrome (p. ej., uno personal y otro de la empresa), cada uno debe sincronizarse por separado con su propia cuenta.
- El CSV conviene guardarlo solo en un USB cifrado o borrarlo despues de verificar; nunca dentro de Dropbox/OneDrive/Drive.
- Las extensiones vuelven, pero sus datos internos/configuracion local no siempre (depende de cada extension) — inferencia, no verificada con fuente oficial.

### Gaps
- No se verifico en fuente oficial que datos de cada extension (p. ej., sesiones guardadas, configuraciones) se transfieren; depende del desarrollador.
- No se consulto la pagina oficial de exportar contrasenas de Edge (edge://settings/passwords -> Exportar); comportamiento asumido similar a Chrome.

## 2. Dropbox, OneDrive y Google Drive para escritorio: mover a la PC nueva

### Takeaway
La via segura para las tres es: confirmar que TODO esta subido a la nube en la laptop, instalar el cliente en la PC nueva e iniciar sesion para que descargue/sincronice, y solo despues cerrar sesion/desvincular la laptop. Las trampas: archivos que nunca terminaron de subir, archivos "solo en linea" que parecen estar en el disco pero no lo estan, y borrar la carpeta local antes de que termine la sincronizacion.

### Cited Findings
**Dropbox**
- Guia oficial: instalar la app de escritorio en ambos equipos; los archivos suben a la nube y luego se sincronizan al nuevo; la migracion termina cuando todo se sincronizo; la sincronizacion selectiva permite dejar ciertos archivos solo en la nube; cerrar sesion y desinstalar en el equipo viejo antes de borrarlo para que no se elimine nada de la cuenta ni del equipo nuevo. — [Dropbox Help: Migrate files with Dropbox and the Lenovo Migration Assistant](https://help.dropbox.com/integrations/move-files-to-new-computer)
- Desvincular un equipo a distancia: dropbox.com -> Configuracion -> pestana Seguridad -> Dispositivos -> icono de papelera -> Unlink. Los cambios hechos en un equipo desvinculado ya no se sincronizan. En planes pagados se puede borrar remotamente los archivos de un equipo perdido. — [Dropbox Help: How to view your devices and log out remotely](https://help.dropbox.com/security/device-list-remote-sign-out)
- Un post de blog de 2014 dice que en una computadora desvinculada los archivos ya sincronizados quedan intactos en el disco (posiblemente desactualizado). — [Dropbox Blog 2014](https://blogs.dropbox.com/dropbox/2014/10/how-to-unlink-a-device-from-your-dropbox)
- Usuarios del foro describen copiar la carpeta Dropbox vieja a la nueva para que Dropbox indexe en vez de volver a descargar; NO es guia oficial. — [Dropbox Forum](https://dropboxforum.com/discussions/101001016/how-do-i-move-my-dropbox-to-a-new-computer/429859)

**OneDrive**
- Pasos oficiales: en la PC vieja, abrir la carpeta OneDrive y confirmar que todo lo deseado esta ahi y aparece en onedrive.live.com; subir lo que falte; en la PC nueva iniciar sesion con la misma cuenta Microsoft; activar respaldo de Escritorio/Documentos/Imagenes en Configuracion OneDrive -> Sincronizacion y copia de seguridad -> Administrar copia de seguridad. Cuenta gratis = 5 GB; Microsoft 365 da mas. — [Microsoft Support: Move files to a new Windows PC using OneDrive](https://support.microsoft.com/office/move-files-to-a-new-windows-pc-using-onedrive-430274dd-e414-4745-991a-a544b5174765)
- Known Folder Move redirige Escritorio, Documentos e Imagenes a OneDrive. — [Microsoft Learn: Redirect and move Windows known folders to OneDrive](https://learn.microsoft.com/sharepoint/redirect-known-folders)
- Reportes de comunidad: carpetas/archivos duplicados tras cambiar de equipo; OneDrive no recuerda automaticamente que carpetas estaban seleccionadas antes. Fuente de baja autoridad. — [Microsoft Tech Community](https://techcommunity.microsoft.com/discussions/onedriveforbusiness/onedrive-folders-when-switching-to-a-new-computer/4445777/replies/4447415)

**Google Drive para escritorio**
- Modo "Mirror" guarda copia completa local de Mi unidad (disponible sin conexion); "Stream" deja los archivos en la nube y los descarga al abrirlos, en una unidad virtual. Las unidades compartidas solo se pueden "stream"; otras carpetas del equipo solo "mirror". — [Google Drive Help: Stream & mirror files with Drive for desktop](https://support.google.com/drive/answer/13401938?hl=en)
- En modo Stream, los archivos marcados sin conexion solo son accesibles con la app abierta y la cuenta conectada; si se cierra sesion no se puede acceder a la cache. Si se borra la carpeta local de Mirror antes de que suban todos los cambios, esos cambios se pierden. — [Google Drive Help](https://support.google.com/drive/answer/13401938?hl=en)

### Inferences
- NO copiar la carpeta de OneDrive o Google Drive (modo Stream) con el Explorador como "respaldo": los archivos "solo en linea"/placeholder pesan casi nada y la copia puede quedar con archivos vacios o forzar descargas masivas. Mejor dejar que el cliente sincronice en la PC nueva. (Inferencia razonable, sin cita oficial directa.)
- Antes de desvincular la laptop: revisar que el icono del cliente diga "Actualizado/Up to date" sin errores ni archivos pendientes.
- Riesgo de duplicados/"conflicted copy": si se trabaja en el mismo archivo en ambas maquinas durante la transicion. Recomendacion: dejar de editar en la laptop mientras la PC nueva termina la primera sincronizacion.
- Orden recomendado: (1) verificar sincronizacion en laptop, (2) instalar y sincronizar en PC nueva, (3) comprobar, (4) recien ahi desvincular la laptop desde la web.

### Gaps
- No se obtuvo pagina oficial de Dropbox sobre "online-only vs available offline" ni sobre "conflicted copies" en este contexto (busqueda sin resultados).
- No se verifico en fuente oficial si OneDrive deja copia local tras "Desvincular este PC" (comportamiento conocido: los archivos descargados quedan, los "solo en linea" no — sin cita).

## 3. Licencias: Windows (OEM vs retail/digital), Microsoft 365 / Office

### Takeaway
La licencia OEM de Windows que vino con la laptop no se puede pasar a otra PC; si la PC nueva ya trae Windows 11 preinstalado, no hace falta. Una licencia retail/digital vinculada a cuenta Microsoft si se puede reactivar con el Solucionador de activacion. Microsoft 365 (suscripcion) se mueve iniciando sesion; Office de pago unico (2021/2024) se transfiere desde la cuenta Microsoft y con limites.

### Cited Findings
- Vincular la cuenta Microsoft a la licencia digital (Configuracion > Sistema > Activacion > Agregar cuenta) permite usar el Solucionador de activacion tras un cambio de hardware ("Cambie el hardware de este dispositivo recientemente"); la edicion (Home/Pro) debe ser la misma. Si se tiene clave de producto, se ingresa en Cambiar clave de producto. — [Microsoft Support: Reactivating Windows after a hardware change](https://support.microsoft.com/windows/2c0e962a-f04c-145b-6ead-fb3fc72b6665)
- Respuestas de Microsoft Q&A: una licencia OEM no tiene derechos de transferencia a otra placa base o PC; solo retail es transferible; actualizar de Win10 a Win11 gratis no cambia el tipo de licencia. (Fuente comunitaria, no documento de politica.) — [Microsoft Q&A](https://learn.microsoft.com/en-us/answers/a/12449008); [Microsoft Q&A](https://learn.microsoft.com/en-us/answers/questions/5766315/unable-to-transfer-windows-11-pro-retail-license-t)
- Office de compra unica: las reglas de transferencia exigen eliminar el software del equipo anterior; no se puede transferir mas de una vez cada 90 días (salvo falla de hardware). Desinstalar en el equipo viejo no libera por si solo la licencia. Instalacion desde la pagina "Servicios y suscripciones" de la cuenta Microsoft. (Comunidad Microsoft Q&A + pagina oficial "Transfer your Office license".) — [Microsoft Support: Transfer your Office license to another device](https://support.microsoft.com/fr-fr/microsoft-365-activation-licensing/transfer-your-office-license-to-another-device-or-another-person); [Microsoft Q&A](https://learn.microsoft.com/en-us/answers/questions/5835426/how-to-transfer-a-license-to-office-home-2024)
- Fuentes oficiales de Microsoft se contradicen sobre si Office Home & Business de pago unico se instala en 1 o 2 PCs. — [Microsoft Q&A](https://learn.microsoft.com/en-us/answers/questions/5746488/how-do-i-install-office-home-and-business-on-more)

### Inferences
- Paso practico: en la laptop, ir a Configuracion > Sistema > Activacion y anotar que dice ("licencia digital vinculada a su cuenta Microsoft" vs "OEM"). Si la PC nueva viene con Windows 11 activado de fabrica, ignorar la licencia de la laptop (queda con la laptop, util si se vende).
- Microsoft 365 (suscripcion): iniciar sesion en Office en la PC nueva con la misma cuenta; desde account.microsoft.com cerrar sesion del dispositivo viejo si se llega al limite de dispositivos. (Limite exacto no verificado en esta busqueda.)
- Office de pago unico: si se tiene Office 2021/2024, verificar en account.microsoft.com/services que este vinculado a la cuenta antes de formatear la laptop.

### Gaps
- No se verifico con fuente oficial el limite actual de dispositivos simultaneos de Microsoft 365 Personal/Familia/Empresa (comunmente citado como 5 PCs/Mac + 5 tablets + 5 telefonos — sin cita en esta investigacion).
- Contradiccion 1 vs 2 PCs para Office Home & Business 2024 no resuelta.

## 4. WhatsApp Desktop, Outlook (.pst/.ost) y datos de apps en AppData

### Takeaway
WhatsApp de Windows no guarda respaldo propio: el historial vive en el telefono y se re-sincroniza al vincular la PC nueva con QR (parcial). En Outlook, las cuentas IMAP/Exchange/Microsoft 365 se recuperan del servidor; lo que se pierde es lo guardado SOLO en la PC: archivos .pst (POP, archivos de "Archivo"), carpetas "(Solo este equipo)" y reglas locales.

### Cited Findings
- Al vincular un dispositivo, el telefono envia una copia cifrada del historial mas reciente, almacenada localmente; no todos los mensajes se sincronizan; para el historial completo usar el telefono. — [WhatsApp Help Center: linked devices](https://faq.whatsapp.com/653480766448040/)
- No es posible respaldar ni restaurar el historial en dispositivos vinculados (Web, Mac, Windows); los respaldos se hacen desde el telefono; el historial no se guarda en los servidores de WhatsApp. — [WhatsApp Help: How to restore your chat history](https://whatsapp.com/faq/en/iphone/20888066)
- Hay que abrir WhatsApp en el telefono al menos cada 14 dias para mantener los dispositivos vinculados conectados. — [WhatsApp Help Center](https://faq.whatsapp.com/653480766448040/)
- WhatsApp Business tambien admite dispositivos vinculados. — [WhatsApp Business: About linked devices](https://faq.whatsapp.com/647349420360876)
- Outlook: cuentas Exchange/Microsoft 365/Outlook.com (no POP/IMAP) no tienen .pst. Cuentas POP guardan todo en .pst, que se puede copiar al equipo nuevo. Cuentas IMAP usan .ost, que NO se puede mover; Outlook lo recrea al agregar la cuenta. Mover el .pst no transfiere la configuracion de la cuenta. — [Microsoft Support: Find and transfer Outlook data files from one computer to another](https://support.microsoft.com/en-us/office/0996ece3-57c6-49bc-977b-0d1892e2aacc)
- En el nuevo Outlook la importacion es Configuracion > Archivos de datos > Importar; en Outlook clasico, Abrir y exportar > Importar/Exportar. — [Microsoft Support](https://support.microsoft.com/en-us/office/0996ece3-57c6-49bc-977b-0d1892e2aacc)
- Las reglas NO se incluyen al importar/exportar .pst; desde Outlook 2013, con IMAP, Calendario/Contactos/Tareas pueden estar en carpetas "(Solo este equipo)" dentro del .ost y deben exportarse aparte. (Experto independiente, Slipstick.) — [Slipstick Systems: Move Outlook to a new Windows computer](https://www.slipstick.com/outlook/config/move-outlook-to-a-new-windows-computer)
- Al exportar a .pst no se conservan permisos ni vistas de carpetas, solo contenido. — [Dell Support](https://www.dell.com/support/kbdoc/en-us/000138994/how-to-move-your-email-account-and-pst-file-from-one-computer-to-another-using-microsoft-outlook)

### Inferences
- WhatsApp: antes de mudarse, respaldar el telefono (Google Drive/iCloud) por seguridad; en la PC nueva instalar WhatsApp (o WhatsApp Business) y escanear QR; en el telefono, desvincular la laptop vieja (Dispositivos vinculados). Archivos descargados desde WhatsApp en la laptop (carpeta Descargas/Documentos) SI deben copiarse a mano.
- Outlook: buscar archivos *.pst en Documentos\Archivos de Outlook y en %LOCALAPPDATA%\Microsoft\Outlook antes de formatear.
- AppData (C:\Users\<usuario>\AppData) contiene datos de apps que no sincronizan (configuraciones, bases locales, perfiles de programas). Recomendacion general: hacer una copia completa de la carpeta de usuario a un disco externo antes de borrar la laptop, aunque no se restaure toda. (Inferencia general, sin fuente oficial especifica.)

### Gaps
- No se encontro guia oficial de WhatsApp especifica de Windows sobre migrar; tampoco hay forma oficial de pasar historial de PC a PC sin el telefono.
- No se investigaron apps especificas del usuario (p. ej., software contable, VS Code, Claude Code) — fuera del alcance de esta nota; otros investigadores lo cubren.

## 5. Software con licencia por equipo que hay que desactivar (Adobe, antivirus, etc.)

### Takeaway
Regla general: cerrar sesion/desactivar en la laptop ANTES de formatearla. Formatear o desinstalar no libera la activacion en muchos programas (Adobe lo dice explicitamente).

### Cited Findings
- Adobe: hay que desactivar las apps en el equipo viejo antes de usarlas en el nuevo (cerrar sesion en la app Creative Cloud o Ayuda > Cerrar sesion). Desinstalar o formatear NO desactiva. Si ya no se tiene acceso, desactivar desde la pagina "Dispositivos activados" de la cuenta Adobe (solo apps de escritorio Creative Cloud). — [Adobe HelpX: Activate/deactivate when switching computer](https://helpx.adobe.com/download-install/apps/licensing-activation/activate-deactivate-apps/activate-deactivate-when-switching-computer.html); [Adobe HelpX: Deactivate Adobe app](https://helpx.adobe.com/download-install/apps/licensing-activation/activate-deactivate-apps/deactivate-adobe-app.html)
- Creative Cloud permite activar en dos computadoras; para una tercera hay que cerrar sesion en una, o usar "Cerrar sesion en los otros equipos" al iniciar. — [Adobe HelpX: Activation limit reached](https://helpx.adobe.com/creative-cloud/kb/activation-limit-reached-creative-cloud.html)

### Inferences
- Hacer un inventario (Configuracion > Aplicaciones > Aplicaciones instaladas) en la laptop y marcar cuales tienen licencia/serial: antivirus de pago, software contable/facturacion electronica (en Ecuador, p. ej., certificados de firma electronica .p12 instalados en la PC), programas de diseno, drivers de impresoras/plotters.
- Antivirus de pago: normalmente se libera el puesto desde el portal de la cuenta del fabricante o desinstalando con sesion iniciada — verificar con cada proveedor.
- Certificados de firma electronica (.p12/.pfx) y claves: copiar el archivo original y tener la contrasena; si solo esta instalado en el almacen de Windows y no se marco exportable, puede no poder exportarse (inferencia, sin cita).

### Gaps
- No se consultaron paginas oficiales de antivirus especificos (Kaspersky, ESET, Norton) ni de software ecuatoriano de facturacion/firma electronica.

## 6. Fuentes, perfiles Wi-Fi, impresoras, Escritorio/Descargas y Windows Backup

### Takeaway
Windows Backup (con cuenta Microsoft) puede restaurar configuracion, contrasenas Wi-Fi, lista de apps de la Store y carpetas en la PC nueva durante la configuracion inicial. Lo que no cubre bien (apps fuera de la Store, fuentes instaladas por el usuario, drivers) se hace a mano. Descargas no esta en las carpetas que OneDrive respalda por defecto.

### Cited Findings
- Windows Backup respalda archivos, temas, configuracion de muchas apps instaladas e informacion Wi-Fi (incluye "Cuentas, redes Wi-Fi y contrasenas"); en la PC nueva se inicia sesion con la misma cuenta Microsoft y Windows ofrece restaurar durante la configuracion. Las apps que no estan en la Microsoft Store te redirigen a la web para descargar el instalador. — [Microsoft Support: Back up and restore with Windows Backup](https://support.microsoft.com/en-us/windows/back-up-and-restore-with-windows-backup-87a81f8a-78fa-456e-b521-ac0560e32338)
- Desde Windows 11 24H2 se muestra un resumen de lo restaurado; Windows Backup for Organizations (agosto 2025) aplica a equipos unidos a Entra (empresa), no a cuentas personales. — [Microsoft Tech Community: Windows settings backup and restore](https://techcommunity.microsoft.com/blog/windows-itpro-blog/enhanced-resilience-with-windows-settings-backup-and-restore/4571757)
- Wi-Fi manual: `netsh wlan export profile key=clear folder="%UserProfile%\Desktop"` crea un XML por red; `key=clear` pone la clave en texto plano; se importa con `netsh wlan add profile filename="archivo.xml"`. — [Microsoft Learn: netsh wlan](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/netsh-wlan); [Windows Central](https://www.windowscentral.com/software-apps/windows-11/how-to-control-wi-fi-networks-from-command-prompt-on-windows-11)
- Respaldo de carpetas en OneDrive cubre Escritorio, Documentos e Imagenes (no Descargas). — [Microsoft Support: Move files to a new Windows PC using OneDrive](https://support.microsoft.com/office/move-files-to-a-new-windows-pc-using-onedrive-430274dd-e414-4745-991a-a544b5174765)

### Inferences
- Los XML de Wi-Fi exportados con key=clear contienen contrasenas en texto plano: borrarlos tras importar.
- Fuentes instaladas por el usuario en Windows 11 suelen estar en %LOCALAPPDATA%\Microsoft\Windows\Fonts (instalacion por usuario) o C:\Windows\Fonts (para todos); copiar los .ttf/.otf no estandar y reinstalarlos. (Sin cita oficial en esta investigacion.)
- Impresoras/plotters: descargar drivers actuales del fabricante para la PC nueva en vez de copiar drivers; anotar IP/puerto de impresoras de red.
- Carpeta Descargas y archivos sueltos en C:\ o en otras unidades (D:) son la fuente tipica de perdida: copiarlos manualmente.

### Gaps
- No se obtuvo documentacion oficial sobre la ruta de fuentes por usuario ni sobre migracion de drivers de impresora.
- No se verifico si Windows Backup respalda la carpeta Descargas.

## 7. Verificacion final, cuanto esperar y borrado seguro de la laptop

### Takeaway
No borrar la laptop hasta haber trabajado normalmente en la PC nueva un tiempo y haber comprobado cada punto. Despues, cerrar sesiones/desactivar licencias y usar "Restablecer este PC" > "Quitar todo" con "limpiar la unidad"; tener la clave de recuperacion de BitLocker a mano.

### Cited Findings
- Restablecer: Configuracion > Sistema > Recuperacion > Restablecer este PC > Quitar todo; la opcion de limpiar la unidad tarda mas pero dificulta recuperar archivos; recomendada al donar, reciclar o vender. — [Microsoft Support: Reset your PC](https://support.microsoft.com/en-us/windows/rejuvenate-your-pc-0ef73740-b927-549b-b7c9-e6f2b48d275e)
- Si el equipo esta cifrado (BitLocker/cifrado de dispositivo), Microsoft recomienda tener la clave de recuperacion antes de restablecer. — [Microsoft Support: Reset your PC](https://support.microsoft.com/help/4026602)
- Comunidad Microsoft Q&A: sin la clave, el restablecimiento puede no pasar el cifrado y quedaria solo una instalacion limpia desde USB. (No oficial.) — [Microsoft Q&A](https://learn.microsoft.com/en-us/answers/questions/5960731/bitlocker-key)
- Desvincular dispositivos de Dropbox desde la web (pestana Seguridad). — [Dropbox Help](https://help.dropbox.com/security/device-list-remote-sign-out)
- Advertencia: un usuario reporto que el solucionador de activacion de Windows fallo tras quitar el equipo viejo de su cuenta; no conviene quitar la laptop de la cuenta Microsoft antes de activar la PC nueva (si se va a usar transferencia de licencia retail). (Comunidad.) — sintetizado de [Microsoft Q&A: Reactivation after hardware change](https://learn.microsoft.com/en-us/answers/questions/5822739/reactivation-after-hardware-change)

### Inferences
- Checklist de verificacion en la PC nueva: (1) navegadores: contrasenas, marcadores y extensiones presentes; (2) Dropbox/OneDrive/Drive con estado "Actualizado" y conteo/tamano similar al de la laptop; (3) Outlook ve todo el correo/archivos .pst; (4) WhatsApp vinculado; (5) Office/Windows activados; (6) programas con licencia activados; (7) impresoras imprimen; (8) Wi-Fi conectado; (9) abrir algunos archivos clave de cada carpeta (no solo verlos en la lista).
- Tiempo de espera sugerido: mantener la laptop intacta (sin formatear) al menos 2-4 semanas de uso normal en la PC nueva, idealmente con un cierre de mes de informes de por medio. (Recomendacion practica; no se encontro fuente oficial con un plazo.)
- Antes de borrar: copia completa de C:\Users\<usuario> a un disco externo como "seguro" adicional; luego cerrar sesion de Adobe/Office/Dropbox/antivirus; desvincular WhatsApp; luego Restablecer con limpieza de unidad.
- Clave BitLocker: se consulta en account.microsoft.com/devices/recoverykey (dato comun, no verificado en esta investigacion).

### Gaps
- No se encontro fuente autorizada sobre un plazo recomendado de espera antes de borrar.
- No se verifico el comportamiento de "limpiar la unidad" en SSD (cuan efectivo es frente a TRIM/cifrado); en SSD cifrados, el restablecimiento suele ser suficiente para uso de pequena empresa (inferencia).
