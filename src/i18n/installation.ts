import { editions, type Lang } from './editions';
import { tlachihuaniRelease } from '../lib/tlachihuani-release';

// Only commands belong in code fences; the rest is readable, linked guidance.
export function installationSteps(lang: Lang): Record<string, string> {
  const edition = editions[lang];
  if (lang === 'en') return {
    install_tlamatini: `**Already using Tlamatini?** Choose **About → Check for updates** to keep your layout. The first account to open Tlamatini in this browser inherits the previous layout. Reinstalling with **Installer.exe** resets interface settings for **all accounts**.

1. [Download Tlamatini ${edition.installerTag} for Windows 11 x64](${edition.installerUrl}). Compare the SHA-256 of **${edition.installerName}** with the [checksum file](${edition.checksumUrl}). [Release page](${edition.releaseUrl}).
2. Right-click the ZIP and choose **Extract All**. Open the extracted folder and keep **pkg.zip** beside **Installer.exe**.
3. Open **Installer.exe**, choose your installation folder, review, and click **Install**. Tlamatini installs exactly in the folder you choose. During copying, **Abort installation** requests a rollback. Check the recovery report if it cannot finish. Python is included; you do not need to install it separately.
4. The desktop shortcut opens **Tlamatini.exe** directly. If the browser does not open, visit [Tlamatini on this computer](http://127.0.0.1:8000/). On a fresh install, sign in with **user** / **changeme** and change the password immediately. Returning users can sign in with their existing credentials.

Continue with Ollama below to connect your models. Tlamatini is free and open-source.`,
    install_ollama: `1. [Download Ollama for Windows](https://ollama.com/download/windows) and run its installer. Leave Ollama running.
2. Create or sign in to your [Ollama account](https://ollama.com).
3. Connect that account from the terminal in the next step.

The default cloud models need internet and access through your Ollama account. Local models require suitable hardware and different model choices.`,
    sign_in_ollama: `Open **Windows Terminal** or **PowerShell** from the Start menu. Run:

~~~powershell
ollama signin
~~~

Follow the browser sign-in using **your Ollama account**. Return to the terminal when sign-in is confirmed. If Windows cannot find **ollama**, close and reopen the terminal after installation.`,
    download_models: `In the same terminal, run these four commands **one at a time**, waiting for each to finish:

~~~powershell
ollama pull nomic-embed-text
ollama pull deepseek-v4.1-flash:cloud
ollama pull mistral-large-4:cloud
ollama pull gemma4:cloud
~~~

**What you are preparing:** nomic-embed-text runs locally to index your project. DeepSeek V4.1 Flash handles chat, reasoning, and text tasks. Mistral Large 4 and Gemma 4 handle image and video analysis.

The **:cloud** tags connect to models running in Ollama's cloud; their large weights are not downloaded to your PC. They use your signed-in account and its usage allowance. These are the current defaults for new installations; optional voice and specialist agents may need additional setup.`,
    configure_models: `1. Open **Config -> Models**: **deepseek-v4.1-flash:cloud** for chat, **mistral-large-4:cloud** and **gemma4:cloud** for vision, **nomic-embed-text** for embeddings. Existing installations may retain earlier choices.
2. Click **Save**, review **Model Brain Auto-tuning**, and reconnect chat. Saving does not download models. For local Ollama, leave its **Access Keys Wizard** token blank.
3. Enable **Multi-Turn**. In **Catalog of Prompts -> Getting Started**, choose an example and enable its tools in Configure, including when using **Compact mode**.
4. Send: **“Plan a project step by step. Wait for my answer.”**

Use **Step-by-Step** for guided work. The **microphone beside Send** dictates prompts or editable drafts; choose in **Config -> Mic**. Check **About -> Usage** for cloud credits and recorded activity.

**Try the Canvas:** open up to 32 documents in tabs. **Use as context** selects snapshots; **Chat context** confirms them. After edits, click **Update context**. Saving and updating context are separate. An asterisk marks unsaved work; save every document before closing.

[Model guide](${edition.repoUrl}/blob/main/docs/model_configuration.md) · [Canvas guide](${edition.repoUrl}/blob/main/docs/canvas-editing.md).`,
    configure_torrenter: `Torrenter is optional. You **do not need it to start chatting**. Install Tlachihuani separately to keep downloads running after you close the chat.

1. Download the [Tlachihuani ${tlachihuaniRelease.tag} Windows ZIP](${tlachihuaniRelease.downloadUrl}). Verify its [SHA-256](${tlachihuaniRelease.checksumUrl}), extract the ZIP, read **START-HERE.html** and run **Installer.exe**. Services start **Stopped / Manual**. Showing XT at sign-in only opens the tray icon.
2. To start just the download service and engine, choose **XT → Show panel → Services… → Runtime → Torrent engine → Start**. **Start Services** can also turn on the HandGI camera.
3. In Tlamatini, open **Panels -> Torrenter Workspace** with your usual account. No pairing code is needed. To request downloads in chat, enable **Torrenter** and **Chat-Agent-Torrenter** in Configure.
4. Add a magnet link or .torrent and choose **Inspect metadata**. If all four metadata slots are busy, your request joins the queue. Waiting is not completion. When the list appears, select your files and click **Download selected files**.
5. Check **Verified output** for the saved path and SHA-256. If Windows Downloads/Torrenter is unavailable, Torrenter can use this edition’s content_generated/Torrenter folder. If both fail, it reports a delivery error.

**Remove record keeps files** and takes the job off your list. To erase files permanently, keep the record. Select one job, stop it if active and wait for delivery to finish. Choose **Erase files…** and leave the workspace open.

Within two minutes, open **XT → Show panel → Services… → Access → File erasure → Review erasure**. Check the job ID, full paths and sizes in bytes. Torrenter uses the original destination and skips any delivered copy it cannot prove it created. Choose **Authorize erasure** only if you want to delete every listed copy. [Full Torrenter guide](${edition.repoUrl}/blob/main/docs/torrenter.md).`,
  };
  return {
    install_tlamatini: `**¿Ya usas Tlamatini?** Con **Acerca de → Buscar actualizaciones**, la primera cuenta que uses en este navegador conserva la distribución anterior. Reinstalar con **Installer.exe** restablece la interfaz de **todas las cuentas**.

1. [Descarga Tlamatini en español ${edition.installerTag} para Windows 11 x64](${edition.installerUrl}). Compara el SHA-256 de **${edition.installerName}** con el [archivo de verificación](${edition.checksumUrl}). [Página de la versión](${edition.releaseUrl}).
2. Elige **Extraer todo** en el ZIP. Deja **pkg.zip** junto a **Installer.exe**.
3. Abre **Installer.exe**, elige la carpeta, revisa y pulsa **Instalar**. Python viene incluido. Durante la copia, **Abortar instalación** solicita revertir los cambios. Si la recuperación queda incompleta, consulta el informe.
4. El acceso directo abre **Tlamatini-Spanish.exe**. Si no se abre el navegador, visita [Tlamatini](http://127.0.0.1:8000/). Usa tu cuenta. En una instalación nueva, entra con **user** / **changeme** y cambia la contraseña de inmediato.

Continúa con Ollama abajo para conectar tus modelos. Tlamatini es gratuita y de código abierto.`,
    install_ollama: `1. [Descarga Ollama para Windows](https://ollama.com/download/windows) y ejecuta su instalador. Deja Ollama abierto.
2. Crea tu cuenta o inicia sesión en [Ollama](https://ollama.com).
3. Conecta esa cuenta desde la terminal en el siguiente paso.

Los modelos predeterminados en la nube necesitan internet y acceso mediante tu cuenta de Ollama. Los modelos locales requieren hardware adecuado y una selección de modelos distinta.`,
    sign_in_ollama: `Abre **Terminal de Windows** o **PowerShell** desde Inicio. Ejecuta:

~~~powershell
ollama signin
~~~

Completa el inicio de sesión en el navegador con **tu cuenta de Ollama**. Regresa a la terminal cuando se confirme. Si Windows no reconoce **ollama**, cierra y vuelve a abrir la terminal después de instalarlo.`,
    download_models: `En la misma terminal, ejecuta estos cuatro comandos **uno por uno**, esperando a que termine cada uno:

~~~powershell
ollama pull nomic-embed-text
ollama pull deepseek-v4.1-flash:cloud
ollama pull mistral-large-4:cloud
ollama pull gemma4:cloud
~~~

**Qué estás preparando:** nomic-embed-text indexa tu proyecto localmente. DeepSeek V4.1 Flash se ocupa del chat, razonamiento y tareas de texto. Mistral Large 4 y Gemma 4 analizan imágenes y videos.

Las etiquetas **:cloud** conectan con modelos que se ejecutan en la nube de Ollama; sus grandes pesos no se descargan a tu PC. Usan tu cuenta y su cuota disponible. Son los valores actuales de una instalación nueva; la voz y otros agentes especializados pueden necesitar configuración adicional.`,
    configure_models: `1. Abre **Config -> Modelos**: **deepseek-v4.1-flash:cloud** para chat, **mistral-large-4:cloud** y **gemma4:cloud** para visión, **nomic-embed-text** para embeddings. Una instalación existente puede conservar tus elecciones anteriores.
2. Pulsa **Guardar**, revisa **Model Brain Auto-tuning** y reconecta el chat. Guardar no descarga modelos. Con Ollama local, deja vacío su token de **Access Keys Wizard**.
3. Activa **Multi-Turn**. En **Catálogo de prompts -> Primeros pasos**, elige un ejemplo y activa sus herramientas en Configurar, también si usas **Compact mode**.
4. Envía: **«Planea un proyecto paso a paso. Espera mi respuesta».**

Usa **Step-by-Step** para avanzar con guía. El **micrófono junto a Enviar** dicta prompts o borradores editables; elige en **Config -> Mic**. Consulta créditos de nube y actividad registrada en **Acerca de -> Uso**.

**Prueba el Canvas:** abre hasta 32 documentos en pestañas. **Usar como contexto** elige copias; **Contexto del chat** confirma su aceptación. Tras editar, pulsa **Actualizar contexto**. Guardar y actualizar contexto son acciones independientes. Un asterisco marca cambios sin guardar; guarda todo antes de cerrar.

[Guía de modelos](${edition.repoUrl}/blob/main/docs/model_configuration.md) · [Guía del Canvas](${edition.repoUrl}/blob/main/docs/canvas-editing.md).`,
    configure_torrenter: `Torrenter es opcional y **no lo necesitas para empezar a conversar**. Instala Tlachihuani por separado para que las descargas continúen al cerrar el chat.

1. Descarga el [ZIP de Tlachihuani ${tlachihuaniRelease.tag} para Windows](${tlachihuaniRelease.downloadUrl}). Verifica el [SHA-256](${tlachihuaniRelease.checksumUrl}), extrae el ZIP, lee **START-HERE.html** y abre **Installer.exe**. Los servicios quedan **Detenidos / Manual**. Mostrar XT al iniciar sesión solo abre el icono de la bandeja.
2. Para iniciar solo el servicio y el motor de descargas, elige **XT → Show panel → Services… → Runtime → Torrent engine → Start**. **Start Services** también puede encender la cámara de HandGI.
3. En Tlamatini, abre **Paneles -> Descargas de Torrenter** con tu cuenta habitual. Sin código de vinculación. Para pedir descargas en el chat, activa **Torrenter** y **Chat-Agent-Torrenter** en Configurar.
4. Agrega un enlace magnet o un .torrent y elige **Inspect metadata**. Si hay cuatro consultas de metadatos en curso, la tuya entra en cola. Esperar no es completar la descarga. Cuando aparezca la lista, elige tus archivos y pulsa **Download selected files**.
5. Revisa la ruta y el SHA-256 en **Verified output**. Si Descargas/Torrenter no está disponible, Torrenter puede usar content_generated/Torrenter de esta edición. Si ambos destinos fallan, verás un error de entrega.

**Remove record conserva archivos** y quita la descarga de la lista. Para borrar archivos de forma permanente, conserva el registro. Selecciona una sola descarga, detenla si sigue activa y espera a que termine la entrega. Elige **Erase files…** y deja abierto el espacio de descargas.

Antes de que pasen dos minutos, abre **XT → Show panel → Services… → Access → File erasure → Review erasure**. Revisa el identificador de la descarga, las rutas completas y los tamaños en bytes. Torrenter usa el destino original y solo incluye una copia entregada si consta que la creó. Elige **Authorize erasure** solo si quieres borrar todas las copias de la lista. [Guía completa de Torrenter](${edition.repoUrl}/blob/main/docs/torrenter.md).`,
  };
}

export function developerInstallation(lang: Lang): string {
  const edition = editions[lang];
  const commands = `cd ${edition.sourceFolder}
python -m venv venv
.\\venv\\Scripts\\python.exe -c "from pathlib import Path; from Tlamatini.agent.version import write_version_module; write_version_module(Path('Tlamatini/agent/_version.py'), '${edition.version}')"
.\\venv\\Scripts\\python.exe -m pip install -r requirements.txt
.\\venv\\Scripts\\python.exe Tlamatini/manage.py migrate
.\\venv\\Scripts\\python.exe Tlamatini/manage.py createsuperuser
.\\venv\\Scripts\\python.exe Tlamatini/manage.py runserver --noreload`;
  return lang === 'en'
    ? `This is an alternative for developers, not an extra installation step. Requires Python 3.12.10. [Download the ${edition.tag} source ZIP](${edition.sourceUrl}), extract it, then open PowerShell in its parent folder. The commands record the version in the extracted folder because the ZIP has no Git history.

~~~powershell
${commands}
~~~

Open [Tlamatini](http://127.0.0.1:8000/) and sign in with the account you just created. Keep the terminal open. Continue with the same Ollama setup above. [Full installation and troubleshooting guide](${edition.docsUrl}#installation).`
    : `Es una alternativa para desarrolladores, no un paso adicional. Requiere Python 3.12.10. [Descarga el ZIP de código ${edition.tag}](${edition.sourceUrl}), extráelo y abre PowerShell en la carpeta que lo contiene. Los comandos guardan la versión en la carpeta extraída porque el ZIP no incluye el historial de Git.

~~~powershell
${commands}
~~~

Abre [Tlamatini](http://127.0.0.1:8000/) e inicia sesión con la cuenta que acabas de crear. Mantén la terminal abierta y sigue la misma configuración de Ollama indicada arriba. [Guía completa de instalación](${edition.docsUrl}#instalación).`;
}
