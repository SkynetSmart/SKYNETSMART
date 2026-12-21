# Mude todo a su PC nueva sin perder nada

Le recomiendo hacer la mudanza **a mano y en orden, con un disco externo**. Ya no existe un botón de Windows que lo pase todo: Microsoft **retiró la transferencia local "PC a PC" con la actualización del 13 de octubre de 2026** y hoy solo ofrece Windows Backup con OneDrive. Ese método mueve únicamente las carpetas básicas del usuario y la *lista* de programas, no los programas en sí ([Windows Latest](https://www.windowslatest.com/2026/11/02/microsoft-doesnt-care-if-you-hate-onedrive-kills-windows-11s-best-local-way-to-move-to-a-new-pc-and-only-gives-you-5gb-free/)). El plan tiene cuatro partes. Primero, en la laptop, deja todo subido a la nube y anotado. Segundo, copia su carpeta de usuario completa (`C:\Users\Dell`, con las carpetas ocultas `.claude`, `.gitconfig` y demás) a un disco externo con **robocopy**, que viene incluido en Windows y deja un registro para comprobar la copia. Tercero, en la PC nueva instala los programas desde cero, y no a la fuerza. Cuarto, devuelve sus datos **exactamente a las mismas rutas** y con el mismo usuario de Windows, "Dell". Las rutas importan porque Claude Code guarda la memoria de cada proyecto según la ruta de su carpeta: si la ruta cambia, la memoria deja de aparecer ([Claude Code: Memory](https://code.claude.com/docs/en/memory)). El costo es US$0 más el disco externo. La laptop se queda intacta, sin borrar nada, durante 2 a 4 semanas como seguro.

## Clonar el disco o confiar en Windows Backup deja fuera lo más importante

Antes del paso a paso conviene descartar los atajos. La tabla resume por qué:

| Método | Qué hace bien | Por qué no sirve como método principal para usted |
|---|---|---|
| Transferencia PC a PC de Windows | Movía archivos de cualquier carpeta | **Ya no existe.** La página de Microsoft dice: "Esta característica ya no está disponible" ([Microsoft Support](https://support.microsoft.com/es-ES/Windows/Experience/Backup-Recovery/transfer-your-files-and-settings-to-a-new-windows-pc)). |
| Windows Backup + OneDrive | Restaura el Wi-Fi, la lista de apps y las carpetas básicas | OneDrive gratis tiene **5 GB**. Las apps hay que reinstalarlas igual ([Windows Latest](https://www.windowslatest.com/2026/11/02/microsoft-doesnt-care-if-you-hate-onedrive-kills-windows-11s-best-local-way-to-move-to-a-new-pc-and-only-gives-you-5gb-free/)). No incluye `.claude`, AppData ni las carpetas ocultas. |
| Clonar el disco de la laptop a la PC | Lleva todo, tal cual | Lleva la instalación, **pero no la licencia**. Tras un cambio de placa base, Windows pide reactivarse ([Microsoft Support](https://support.microsoft.com/en-us/windows/reactivating-windows-after-a-hardware-change-2c0e962a-f04c-145b-6ead-fb3fc72b6665)). Una licencia OEM, como la de una Dell, en general no se puede transferir ([Microsoft Q&A](https://learn.microsoft.com/en-us/answers/questions/5855674/how-do-i-move-a-windows-11-pro-license-to-a-new-sy)). Además arrastra drivers de laptop a un escritorio. |
| PCmover / EaseUS Todo PCTrans | Intentan mover programas instalados | Cuestan **~US$45–70 por una mudanza** ([Walmart](https://www.walmart.com/ip/288551575), [EaseUS](https://www.easeus.com/pc-transfer-software/pctrans-pro-buy.html)). Con Node, Python, Git o VS Code es más limpio reinstalar. Solo valen la pena si algún programa viejo no se puede reinstalar. |
| **Robocopy a disco externo + reinstalar + nube (recomendado)** | Copia todo, incluso archivos ocultos y rutas largas, y deja un log verificable ([Microsoft Learn](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/robocopy)) | Toma más pasos, pero ninguno es difícil. |

El método recomendado cubre cada tipo de dato por la vía más segura. Sus informes y proyectos van **copiados byte a byte**. Los navegadores, Dropbox y VS Code **se sincronizan** con sus cuentas. Los programas **se reinstalan limpios**. Las contraseñas y logins **se vuelven a hacer**, en lugar de copiarse.

## Paso 1: en la laptop, deje todo subido, anotado e inventariado

Este paso no mueve nada todavía. Sirve para que nada dependa de una sola copia. Cree en el disco externo una carpeta `E:\Respaldo\mudanza`. Cambie `E:` por la letra que tenga su disco: la ve en "Este equipo". Allí irán los inventarios. Abra **PowerShell** fuera de VS Code y ejecute:

```powershell
New-Item -ItemType Directory -Force "E:\Respaldo\mudanza"
winget export -o "E:\Respaldo\mudanza\apps.json" --accept-source-agreements
npm ls -g --depth=0 > "E:\Respaldo\mudanza\npm-global.txt"
python -m pip freeze > "E:\Respaldo\mudanza\pip-requirements.txt"
code --list-extensions > "E:\Respaldo\mudanza\vscode-extensions.txt"
node -v > "E:\Respaldo\mudanza\versiones.txt"; python --version >> "E:\Respaldo\mudanza\versiones.txt"; git --version >> "E:\Respaldo\mudanza\versiones.txt"
```

`winget export` guarda en un archivo la lista de programas instalados. Avisa cuando no reconoce alguno, y esos tendrá que instalarlos a mano ([Microsoft Learn: winget export](https://learn.microsoft.com/en-us/windows/package-manager/winget/export)). Lea esos avisos y anote los programas que menciona. La lista de npm debe incluir `firebase-tools`. Además haga un inventario visual en Configuración > Aplicaciones > Aplicaciones instaladas y marque los programas que tienen licencia o serial: antivirus de pago, facturación o firma electrónica, diseño, y los drivers de impresoras y del plotter.

**Proyectos con Git.** Entre a cada repositorio y deje GitHub como segunda copia:

```powershell
cd "C:\Users\Dell\Documents\GitHub\SKYNETSMART1"
git status
git stash list
git push --all
git push --tags
```

Repita esto en cada carpeta de `C:\Users\Dell\Documents\GitHub` y en sus otros proyectos, si son repos Git. Ojo: en esta laptop **no todos están dentro de la carpeta GitHub**. Según las carpetas de memoria de Claude Code, `informes-v8` y `Editor-de-video` están en el **Escritorio** (`C:\Users\Dell\Desktop\...`) y `tecnomega-crawler` en `C:\Users\Dell\Documents\tecnomega-crawler`. Cada proyecto debe volver a su ruta exacta. Recuerde que **`reports/` y `research_notes/` de SKYNETSMART1 no están en GitHub**, porque no se han subido (son archivos sin seguimiento), y lo mismo pasa con cualquier `.env`. Para esos archivos, la copia física del Paso 2 es la única copia.

**Claves y datos que conviene anotar (en papel o en un gestor de contraseñas, nunca en un chat).**

1. **Clave de recuperación de BitLocker** de la laptop. La encuentra en https://aka.ms/myrecoverykey ([Microsoft Support](https://support.microsoft.com/en-us/windows/find-your-bitlocker-recovery-key-6b71ad27-0b89-ea08-f143-056f5ab347d6)) o con `manage-bde -protectors -get C:` en un PowerShell abierto como administrador. Microsoft no puede recuperar una clave perdida.
2. **Tipo de licencia de Windows.** Configuración > Sistema > Activación dirá si es "licencia digital vinculada a su cuenta Microsoft" u OEM. Si la PC nueva ya trae Windows 11 activado, la licencia de la laptop simplemente se queda con la laptop ([Microsoft Support](https://support.microsoft.com/windows/2c0e962a-f04c-145b-6ead-fb3fc72b6665)).
3. **Office.** Si es Microsoft 365 (suscripción), basta con iniciar sesión en la PC nueva. Si es de pago único (2021/2024), confirme en account.microsoft.com/services que esté vinculado a su cuenta. Esa licencia exige quitar el programa del equipo anterior y solo se puede transferir una vez cada 90 días ([Microsoft Support](https://support.microsoft.com/fr-fr/microsoft-365-activation-licensing/transfer-your-office-license-to-another-device-or-another-person)).

**Navegadores.** Abra `chrome://settings/syncSetup` (o `edge://settings/profiles/sync`) y confirme que Contraseñas, Extensiones e Historial están activados. Chrome sincroniza marcadores, contraseñas, extensiones y configuración. El historial y las pestañas solo se sincronizan si usted los activa ([Google Chrome Help](https://support.google.com/chrome/answer/165139)). Si tiene varios perfiles (personal y empresa), revise cada uno. Exportar las contraseñas a un archivo CSV sirve como respaldo de emergencia, pero **ese CSV es texto plano** y Google advierte que cualquiera que lo abra ve todas sus contraseñas ([Google Chrome Help](https://support.google.com/chrome/answer/13068232)). Si lo hace, guárdelo solo en el disco externo y bórrelo al terminar. Nunca lo ponga en Dropbox, OneDrive ni Drive.

**Dropbox (`C:\Dropbox`).** El ícono debe decir "Actualizado", sin archivos pendientes. La guía oficial es instalar Dropbox en la PC nueva y dejar que sincronice. La mudanza termina cuando todo está sincronizado ([Dropbox Help](https://help.dropbox.com/integrations/move-files-to-new-computer)). Mientras dure la transición, no edite el mismo archivo en ambas máquinas, para no crear copias en conflicto.

**WhatsApp Desktop.** No tiene respaldo propio. El historial vive en el teléfono y al vincular la PC nueva solo llega una parte ([WhatsApp Help](https://faq.whatsapp.com/653480766448040/)). Haga un respaldo del teléfono (Google Drive o iCloud). Los archivos que descargó desde WhatsApp en la laptop sí viajan, porque están en su carpeta de usuario.

**Wi-Fi y variables de entorno (opcional, con cuidado).**

```powershell
New-Item -ItemType Directory -Force "E:\Respaldo\mudanza\wifi"
netsh wlan export profile key=clear folder="E:\Respaldo\mudanza\wifi"
reg export HKCU\Environment "E:\Respaldo\mudanza\user-env.reg"
[Environment]::GetEnvironmentVariables('User') | Out-File "E:\Respaldo\mudanza\variables-usuario.txt"
```

**Advertencia:** `key=clear` guarda las claves Wi-Fi **en texto plano** ([Microsoft Learn: netsh wlan](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/netsh-wlan)). El archivo `.reg` y el `.txt` de variables también pueden contener claves de API legibles. Son archivos temporales: se borran en el Paso 6.

## Paso 2: copie `C:\Users\Dell` completo al disco externo con robocopy

Cierre VS Code, los navegadores, Dropbox y WhatsApp para que ningún archivo esté en uso. Use preferiblemente un SSD o disco USB 3. Primero haga un **simulacro**. Con `/L`, robocopy solo lista lo que copiaría y al final muestra el total de archivos y bytes ([Microsoft Learn](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/robocopy)). Así sabe si el disco tiene espacio suficiente:

```powershell
robocopy "C:\Users\Dell" "E:\Respaldo\Dell" /E /XJ /L /NJH /NFL /NDL /BYTES /XD "C:\Users\Dell\AppData\Local\Temp" "C:\Users\Dell\AppData\Local\Packages"
```

Después haga la copia real:

```powershell
robocopy "C:\Users\Dell" "E:\Respaldo\Dell" /E /COPY:DAT /DCOPY:DAT /XJ /R:1 /W:1 /MT:16 /XD "C:\Users\Dell\AppData\Local\Temp" "C:\Users\Dell\AppData\Local\Packages" /XF NTUSER.DAT* ntuser.dat* UsrClass.dat* /LOG:"E:\Respaldo\log_perfil.txt" /TEE /NP
$LASTEXITCODE
```

Qué hace cada parte:

1. `/E` copia todas las subcarpetas, incluidas las vacías y las ocultas como `.claude`.
2. `/COPY:DAT` y `/DCOPY:DAT` conservan las fechas de archivos y carpetas. Por defecto, robocopy no conserva la fecha de las carpetas.
3. `/XJ` salta los accesos directos internos de Windows ("Application Data", "Mis documentos"), que si no provocan copias en bucle.
4. `/R:1 /W:1` evitan que un archivo bloqueado detenga la copia. Por defecto robocopy reintenta **un millón de veces**, esperando 30 segundos entre intentos.
5. **Nunca use `/MIR`.** Esa opción **borra en el destino** lo que no está en el origen, y si se invierten origen y destino destruye datos ([Microsoft Learn](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/robocopy)).

El número que muestra `$LASTEXITCODE` dice cómo salió la copia. **De 0 a 7 está bien. 8 o más significa que al menos un archivo falló.** En ese caso abra `log_perfil.txt` y busque "ERROR". Se excluyeron los archivos de registro del usuario (`NTUSER.DAT`) porque están en uso y no sirven en otro equipo.

**Importante: el disco externo ahora contiene secretos.** Lleva su login de Claude Code (`.claude\.credentials.json`, protegido en la laptop solo por los permisos de su usuario de Windows) ([Claude Code: Authentication](https://code.claude.com/docs/en/authentication)), el login de Firebase, los perfiles de navegador y sus `.env`. Guárdelo bajo llave y no lo preste.

Si usa otras unidades (D:) o archivos sueltos en `C:\`, cópielos igual, con un comando para cada carpeta. `C:\Dropbox` no hace falta copiarlo porque se resincroniza. Si quiere una copia extra de todos modos, hágala solo si **todos** sus archivos están marcados como "disponible sin conexión". Los archivos "solo en línea" no están realmente en el disco ([Microsoft Support: Files On-Demand](https://support.microsoft.com/en-us/office/save-disk-space-with-onedrive-files-on-demand-for-windows-0e6860d3-d9f3-4971-b321-7092438fb38e)), y copiarlos puede forzar descargas masivas o dejar archivos vacíos. **Esto último no está documentado oficialmente: es una precaución nuestra.**

## Paso 3: prepare la PC nueva con el mismo usuario "Dell"

Configure la PC nueva **sin restaurar el disco de la laptop encima**. Use la misma cuenta Microsoft, porque así Windows Backup puede ofrecerle restaurar el Wi-Fi y la configuración durante la instalación ([Microsoft Support](https://support.microsoft.com/en-us/windows/back-up-and-restore-with-windows-backup-87a81f8a-78fa-456e-b521-ac0560e32338)). Lo esencial es que la carpeta de usuario quede como **`C:\Users\Dell`**. Al terminar, compruébelo en PowerShell:

```powershell
echo $env:USERPROFILE   # debe mostrar C:\Users\Dell
```

**Punto incierto:** no verificamos con una fuente cómo decide Windows 11 el nombre de esa carpeta cuando usted inicia sesión con una cuenta Microsoft. Suele tomar las primeras letras del correo. Una práctica conocida es crear primero una cuenta local llamada "Dell" y vincular después la cuenta Microsoft desde Configuración. Si de todos modos queda otro nombre (por ejemplo `C:\Users\skyne`), la mudanza sigue siendo posible. Lea lo que hay que hacer en "Lo que queda incierto".

**No active la copia de seguridad de carpetas de OneDrive** (Escritorio, Documentos, Imágenes) en la PC nueva si en la laptop no la tenía. Esa función **mueve esas carpetas dentro de OneDrive** ([Microsoft Learn](https://learn.microsoft.com/sharepoint/redirect-known-folders)). Con eso, `C:\Users\Dell\Desktop\informes-v8` cambiaría de ruta y Claude Code dejaría de encontrar su memoria. Esta es una conclusión nuestra a partir de cómo funcionan ambas cosas.

## Paso 4: reinstale los programas y devuelva sus datos a las mismas rutas

**Programas.** Copie la carpeta `E:\Respaldo\mudanza` y ejecute:

```powershell
winget import -i "E:\Respaldo\mudanza\apps.json" --accept-package-agreements --accept-source-agreements --ignore-unavailable
```

Winget instala los programas uno por uno y avisa cuáles no encontró ([Microsoft Learn: winget import](https://learn.microsoft.com/en-us/windows/package-manager/winget/import)). Los que falten instálelos desde la web del fabricante. Para impresoras y el plotter, descargue drivers nuevos en vez de copiar los viejos. Instale **las mismas versiones principales** de Node y Python que anotó en `versiones.txt`. Luego, en una PowerShell **nueva** (para que reconozca los programas recién instalados), reinstale lo global:

```powershell
npm i -g firebase-tools
python -m pip install -r "E:\Respaldo\mudanza\pip-requirements.txt"
```

Los paquetes globales de npm viven en `%AppData%\npm` ([npm docs](https://docs.npmjs.com/cli/v11/configuring-npm/folders)) y es mejor reinstalarlos que copiarlos.

**Datos de usuario.** Cópielos de vuelta, carpeta por carpeta. No copie el perfil entero encima del nuevo, porque pisaría configuraciones de programas recién instalados:

```powershell
foreach ($c in "Desktop","Documents","Downloads","Pictures","Videos","Music") {
  robocopy "E:\Respaldo\Dell\$c" "C:\Users\Dell\$c" /E /COPY:DAT /DCOPY:DAT /R:1 /W:1 /LOG+:"E:\Respaldo\log_restaurar.txt" /TEE /NP
}
```

Con esto vuelven `Documents\GitHub\SKYNETSMART1` (con su carpeta oculta `.git`, `reports/`, `research_notes/` y cambios sin subir), `Desktop\informes-v8`, `Desktop\Editor-de-video` y `Documents\tecnomega-crawler`, **en sus rutas originales**. Copiar la carpeta, en lugar de volver a clonar desde GitHub, conserva lo que GitHub no tiene: cambios sin commit, stashes, ramas locales y archivos ignorados como `.env`. Si sus proyectos Python usan entornos virtuales (`venv`), vuelva a crearlos. Esos entornos guardan rutas internas del equipo viejo y no conviene confiar en ellos tras la copia.

**Git.** Copie su configuración:

```powershell
Copy-Item "E:\Respaldo\Dell\.gitconfig" "C:\Users\Dell\.gitconfig"
```

Si existe `E:\Respaldo\Dell\.config\git`, cópiela también. Allí puede estar la lista global de archivos ignorados donde Claude Code agrega `settings.local.json` ([Claude Code: Settings](https://code.claude.com/docs/en/settings)). Como la PC nueva tiene otro identificador interno de usuario aunque el nombre sea "Dell", Git puede responder **"dubious ownership"** al abrir un repo. Se arregla así ([Atlassian KB](https://support.atlassian.com/bitbucket-cloud/kb/git-command-returns-fatal-error-detected-dubious-ownership/)):

```powershell
git config --global --add safe.directory "C:/Users/Dell/Documents/GitHub/SKYNETSMART1"
```

**Claude Code.** Todo lo suyo está en la carpeta `C:\Users\Dell\.claude\` y en el archivo `C:\Users\Dell\.claude.json`. La carpeta guarda la configuración, el CLAUDE.md global, las skills, los plugins, la memoria por proyecto y el historial de conversaciones. El archivo guarda los datos de cuenta, los servidores MCP personales y qué proyectos marcó como confiables ([Claude directory reference](https://code.claude.com/docs/en/claude-directory)). Instale VS Code y la extensión de Claude Code, y **antes de abrir Claude** copie esos datos con VS Code cerrado:

```powershell
robocopy "E:\Respaldo\Dell\.claude" "C:\Users\Dell\.claude" /E /COPY:DAT /DCOPY:DAT /R:1 /W:1 /XF .credentials.json
Copy-Item "E:\Respaldo\Dell\.claude.json" "C:\Users\Dell\.claude.json"
```

Se excluye `.credentials.json` a propósito. Anthropic no documenta que el login copiado funcione en otro equipo, y es más seguro volver a iniciar sesión con `/login`. La memoria de cada proyecto vive en `.claude\projects\<nombre>\memory\`, y ese nombre sale de la ruta de la carpeta ([Claude Code: Memory](https://code.claude.com/docs/en/memory)). Por ejemplo, `C:\Users\Dell\Documents\GitHub\SKYNETSMART1` corresponde a `c--Users-Dell-Documents-GitHub-SKYNETSMART1`. Por eso la misma ruta y el mismo usuario hacen que la memoria aparezca sola. Las skills "synced" vienen de su cuenta de claude.ai y deberían descargarse de nuevo al iniciar sesión. Las que usted creó en `~/.claude/skills/` viajan con la copia. No espere recuperar conversaciones de hace más de 30 días: Claude Code borra los historiales más antiguos por su cuenta (es el valor por defecto de `cleanupPeriodDays`). **La memoria no se borra** ([Claude directory reference](https://code.claude.com/docs/en/claude-directory)).

**VS Code.** En la laptop, active Cuentas > Copia de seguridad y sincronización de configuración, con todas las categorías marcadas. En la PC nueva, inicie sesión con la misma cuenta de GitHub o Microsoft. Vuelven la configuración, los atajos, los snippets, las extensiones y hasta 20 perfiles. **No vuelven** los ajustes propios de la máquina ni las tareas de cada proyecto, que en realidad viajan dentro de cada carpeta de proyecto ([VS Code: Settings Sync](https://code.visualstudio.com/docs/configure/settings-sync)). Si la sincronización falla, reinstale las extensiones desde la lista:

```powershell
Get-Content "E:\Respaldo\mudanza\vscode-extensions.txt" | ForEach-Object { code --install-extension $_ }
```

Otra opción de respaldo es copiar `E:\Respaldo\Dell\AppData\Roaming\Code\User` a `C:\Users\Dell\AppData\Roaming\Code\User`.

## Paso 5: vuelva a iniciar sesión en vez de copiar contraseñas

Los logins no se trasladan: se rehacen. En esta laptop **no hay claves SSH**, así que GitHub funciona por HTTPS con Git Credential Manager, que guarda el acceso en el Administrador de credenciales de Windows. Su documentación no dice que esas credenciales viajen entre equipos ([GCM docs](https://github.com/git-ecosystem/git-credential-manager/blob/main/docs/credstores.md)). Basta con hacer un `git fetch` en un repo: se abrirá el navegador para autorizar. Luego vuelva a iniciar sesión en estos servicios:

1. **Firebase:** ejecute `firebase login` ([Firebase CLI](https://firebase.google.com/docs/cli)).
2. **Claude Code:** escriba `/login` en Claude.
3. **Navegadores:** inicie sesión con la misma cuenta y espere a que sincronice.
4. **Dropbox:** instálelo, inicie sesión y, de ser posible, ubique la carpeta otra vez en `C:\Dropbox`. **Esa ubicación no la verificamos en la guía oficial**: confírmela en las preferencias de Dropbox.
5. **Office:** inicie sesión con su cuenta Microsoft.
6. **WhatsApp:** escanee el código QR desde el teléfono. Recuerde abrir WhatsApp en el teléfono al menos cada 14 días para que la PC siga vinculada ([WhatsApp Help](https://faq.whatsapp.com/653480766448040/)).
7. **Wi-Fi:** si Windows no restauró las redes, impórtelas con `netsh wlan add profile filename="E:\Respaldo\mudanza\wifi\<archivo>.xml"`.
8. **Variables de entorno:** revise `variables-usuario.txt` y cree solo las que necesite con `[Environment]::SetEnvironmentVariable('NOMBRE','valor','User')`. Importar el `.reg` a ciegas puede reemplazar el PATH que crearon los instaladores nuevos.

**Nunca pegue tokens, claves ni contraseñas en un chat**, tampoco con Claude. Escríbalos directamente en el programa que los pide.

Si usa Outlook clásico con correo POP o archivos de "Archivo", busque archivos `*.pst` en `Documentos\Archivos de Outlook` y en `%LOCALAPPDATA%\Microsoft\Outlook`, e impórtelos. Los archivos `.ost` no se mueven: Outlook los vuelve a crear solo ([Microsoft Support](https://support.microsoft.com/en-us/office/0996ece3-57c6-49bc-977b-0d1892e2aacc)).

## Paso 6: verifique con números y abriendo archivos, no a ojo

Para cada carpeta importante, corra robocopy en modo lista desde el respaldo hacia la PC. Si dice **0 archivos por copiar**, todo llegó:

```powershell
robocopy "E:\Respaldo\Dell\Documents" "C:\Users\Dell\Documents" /E /L /XJ /NJH /BYTES
```

También puede comparar cantidades con `Get-ChildItem -Recurse -Force -File "C:\Users\Dell\Documents" | Measure-Object Length -Sum`. Hágalo en ambos equipos y compare. Luego revise cada repo:

```powershell
git status; git stash list; git branch -vv; git log -1; git remote -v; git fetch
```

Si `git status` de pronto muestra **todos** los archivos como modificados, el problema son los finales de línea. Compare en ambos equipos el resultado de `git config --show-origin core.autocrlf`. Por último, haga pruebas reales:

1. Abra varios informes.
2. Corra la web en local.
3. Ejecute `firebase projects:list`.
4. Abra SKYNETSMART1 en VS Code y pregúntele a Claude por los pendientes. Si responde con la lista de diciembre, la memoria está en su lugar.
5. Pruebe una skill.
6. Imprima una página.

Cuando todo funcione, **borre los archivos sensibles temporales**: el CSV de contraseñas, la carpeta `wifi`, `user-env.reg` y `variables-usuario.txt`. Use `Remove-Item` y vacíe la papelera. Una guía recomienda usar una herramienta de borrado seguro para el CSV ([TechRepublic](https://www.techrepublic.com/article/how-to-export-saved-passwords-from-chrome-to-a-csv-file/)).

## Paso 7: borre la laptop solo después de un cierre de mes completo

Mantenga la laptop **intacta al menos 2 a 4 semanas** de trabajo normal en la PC nueva. Lo ideal es que pase un cierre de informes completo antes de borrarla. Ese plazo es una recomendación práctica: no hay una cifra oficial. Cuando esté seguro, siga este orden:

1. Cierre sesión en Adobe y en otros programas con licencia. Formatear o desinstalar **no** libera la activación ([Adobe HelpX](https://helpx.adobe.com/download-install/apps/licensing-activation/activate-deactivate-apps/activate-deactivate-when-switching-computer.html)).
2. Si su Office es de pago único, desinstálelo de la laptop.
3. Desvincule la laptop de WhatsApp desde el teléfono.
4. Cierre sesión en Dropbox y desinstálelo de la laptop. Desde la web, en Seguridad > Dispositivos, también puede desvincularla ([Dropbox Help](https://help.dropbox.com/security/device-list-remote-sign-out)).
5. Con la clave de BitLocker a mano, vaya a Configuración > Sistema > Recuperación > Restablecer este PC > **Quitar todo**, con limpieza de la unidad ([Microsoft Support](https://support.microsoft.com/en-us/windows/rejuvenate-your-pc-0ef73740-b927-549b-b7c9-e6f2b48d275e)).

No quite la laptop de su cuenta Microsoft antes de confirmar que la PC nueva está activada. Un usuario reportó que el solucionador de activación falló después de hacerlo ([Microsoft Q&A](https://learn.microsoft.com/en-us/answers/questions/5822739/reactivation-after-hardware-change)). Guarde el disco externo con el respaldo unos meses más.

## Lo que queda incierto

Estos puntos no están documentados oficialmente y conviene vigilarlos:

1. **El login de Claude Code copiado.** No sabemos si funciona en otro equipo. Por eso el plan pide `/login`.
2. **Mayúsculas en los nombres de memoria.** Las carpetas de memoria mezclan `C--` y `c--` al inicio (por ejemplo `C--Users-Dell-Desktop-Editor-de-video`). Si un proyecto "pierde" su memoria, ábralo una vez, mire qué carpeta nueva crea Claude en `C:\Users\Dell\.claude\projects\` y copie dentro la carpeta `memory\` de la vieja.
3. **Un usuario de Windows con otro nombre.** Si la PC nueva no queda con usuario "Dell", tendrá que hacer lo mismo con la memoria de cada proyecto. Además deberá volver a marcar los proyectos como confiables, porque `.claude.json` los registra por ruta.
4. **El precio de PCmover y EaseUS.** No se pudo confirmar en las tiendas oficiales.
5. **La sincronización de VS Code.** No queda claro si sincroniza el estado interno de las extensiones. Cuente con volver a iniciar sesión en Copilot, Claude y Firebase dentro de VS Code.
6. **Firma electrónica.** Si usa certificados `.p12` o `.pfx` instalados en Windows, busque el archivo original y su contraseña. No investigamos si se pueden exportar desde el almacén de certificados.

## Lista de verificación final

**En la laptop, antes de copiar**
- [ ] `apps.json`, `npm-global.txt`, `pip-requirements.txt`, `vscode-extensions.txt` y `versiones.txt` guardados en `E:\Respaldo\mudanza`
- [ ] Programas con licencia anotados (antivirus, facturación o firma, diseño, drivers del plotter)
- [ ] `git status` revisado y `git push --all` hecho en SKYNETSMART1, informes-v8, Editor-de-video, tecnomega-crawler y demás repos
- [ ] Clave de BitLocker anotada fuera de la laptop
- [ ] Tipo de licencia de Windows y de Office anotado
- [ ] Sincronización del navegador revisada en cada perfil
- [ ] Dropbox en "Actualizado"
- [ ] Respaldo del teléfono de WhatsApp hecho
- [ ] Settings Sync de VS Code activado

**Copia**
- [ ] Simulacro `/L` hecho y espacio del disco confirmado
- [ ] Robocopy de `C:\Users\Dell` terminado con `$LASTEXITCODE` menor que 8
- [ ] `log_perfil.txt` revisado sin "ERROR"
- [ ] Otras unidades o carpetas sueltas copiadas

**PC nueva**
- [ ] `$env:USERPROFILE` = `C:\Users\Dell`
- [ ] Copia de carpetas de OneDrive desactivada (si en la laptop no se usaba)
- [ ] `winget import` hecho y programas faltantes instalados a mano
- [ ] Node y Python con las mismas versiones principales; `firebase-tools` reinstalado
- [ ] Desktop, Documents, Downloads, Pictures, Videos y Music restaurados en las mismas rutas
- [ ] `.gitconfig`, `.claude\` (sin `.credentials.json`) y `.claude.json` copiados con VS Code cerrado

**Sesiones**
- [ ] GitHub (`git fetch`), `firebase login`, `/login` de Claude, navegadores, Dropbox, Office y WhatsApp
- [ ] Wi-Fi y variables de entorno restaurados

**Verificación**
- [ ] Robocopy `/L` muestra 0 archivos pendientes en cada carpeta clave
- [ ] `git status` igual que en la laptop en cada repo
- [ ] Informes abren, la web corre en local, Claude recuerda los pendientes y la impresora o plotter imprime
- [ ] CSV de contraseñas, XML de Wi-Fi, `.reg` y `variables-usuario.txt` borrados

**Antes de borrar la laptop (2 a 4 semanas después)**
- [ ] Un cierre de informes hecho en la PC nueva
- [ ] Licencias desactivadas (Adobe, antivirus, Office de pago único)
- [ ] WhatsApp y Dropbox desvinculados
- [ ] PC nueva activada
- [ ] Restablecer con "Quitar todo" y limpieza de la unidad

## Conclusión

Desde octubre de 2026 no existe un "botón mágico" de Microsoft para cambiar de PC. Lo que garantiza que no se pierda nada es tener una copia comprobable. Robocopy con log y código de salida le da una prueba concreta, y la laptop intacta durante semanas le da una salida si algo falta. Las pérdidas en su caso no estarían en los programas, que se reinstalan en una tarde. Estarían en lo que existe en un solo lugar: `reports/` y `research_notes/` sin subir a GitHub, los `.env`, los proyectos del Escritorio y la memoria de Claude, que depende de la ruta exacta.

Por eso el plan insiste en dos decisiones: **usuario "Dell" y rutas idénticas**. Con eso, la PC nueva se comporta como la laptop. Sin eso, cada herramienta que guarda rutas (Claude Code, Git, scripts de informes, configuraciones de Firebase) necesita un arreglo manual. Vale la pena también, después de la mudanza, subir a GitHub o a Dropbox las carpetas que hoy solo existen en el disco. Así la próxima mudanza será más simple.
