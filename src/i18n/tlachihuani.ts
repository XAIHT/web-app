import type { Lang } from './editions';

export type CompanionFeature = 'remote' | 'downloads' | 'flows' | 'tray' | 'gestures';

export interface TlachihuaniCopy {
  label: string;
  title: string;
  headline: string;
  intro: string;
  teaser: string;
  explore: string;
  download: string;
  releases: string;
  guide: string;
  repository: string;
  openRemote: string;
  requirement: string;
  badges: string[];
  benefitsTitle: string;
  benefitsIntro: string;
  features: { id: CompanionFeature; name: string; title: string; desc: string }[];
  diagram: { label: string; phone: string; phoneNote: string; site: string; siteNote: string; pc: string; pcNote: string; account: string; accountNote: string; caption: string };
  setup: { label: string; title: string; intro: string; steps: { title: string; desc: string }[] };
  faq: { title: string; items: { question: string; answer: string }[] };
  closing: { title: string; desc: string; note: string };
}

export const tlachihuaniCopy: Record<Lang, TlachihuaniCopy> = {
  en: {
    label: 'HandGI · Windows companion for Tlamatini',
    title: 'Tlachihuani',
    headline: 'Control Windows with a gesture.',
    intro: 'Turn your palm over to change pages with HandGI. Hold one sign and repeat another to switch apps with Alt+Tab or tabs with Ctrl+Tab. Resize a window with both hands.',
    teaser: 'Use HandGI to turn a page with a twist of your wrist or resize a window with both hands.',
    explore: 'Explore Tlachihuani',
    download: 'View Windows releases',
    releases: 'Release notes',
    guide: 'Installation guide',
    repository: 'Source on GitHub',
    openRemote: 'Open Tlamatini-RC',
    requirement: 'Administrator permission is required to install the Windows services.',
    badges: ['Optional companion', 'English-only interface', 'Windows'],
    benefitsTitle: 'More ways to put your PC to work.',
    benefitsIntro: 'Tlachihuani also connects your phone to Tlamatini, keeps downloads running and launches saved workflows. Choose which tools to use from the XT tray. Not sure where to start? Ask Tlamatini in the chat.',
    features: [
      { id: 'gestures', name: 'HandGI', title: 'Turn your palm. Turn the page.', desc: 'Start with seven gestures, including Minimize Window with your right hand and Move Window with a claw. For a new shortcut, try the four palm signs in Try it → Last signs, then pair palm up with palm down for Page Down.' },
      { id: 'remote', name: 'Tlamatini-RC', title: 'Your phone. Your Tlamatini.', desc: 'Send prompts and receive answers from Tlamatini running on your own PC. Connect with an approved Google account and choose exactly which local accounts may be accessed.' },
      { id: 'downloads', name: 'Torrenter', title: 'Close the chat. Keep downloading.', desc: 'Jobs keeps downloading after you close Tlamatini. Use Remove record to clear a finished download from the list and keep your files. To erase files, review each copy in XT first.' },
      { id: 'flows', name: 'Flow Pills', title: 'Your workflows, ready to run.', desc: 'Launch saved agent and prompt flows from a dedicated desktop workspace, or ask Tlamatini to write one for you. Follow progress as it runs. Run flows that use Tlamatini-Controller inside Tlamatini with the chat open.' },
      { id: 'tray', name: 'XT tray', title: 'Your services. Your choice.', desc: 'Start, stop, and inspect the services from one XT icon. They install stopped and start when you choose; showing the tray at Windows sign-in does not start them.' },
    ],
    diagram: {
      label: 'How the phone connection works',
      phone: 'Your phone', phoneNote: 'Prompts & answers',
      site: 'xaiht.org', siteNote: 'Approved Google account',
      pc: 'Your Windows PC', pcNote: 'Tlachihuani · XT + RC',
      account: 'Your Tlamatini', accountNote: 'Local account you approve',
      caption: 'Connection diagram. Your PC connects out over HTTPS; no inbound internet port forwarding is needed. Tlamatini must already be running.',
    },
    setup: {
      label: 'Start with the companion',
      title: 'Install once. Choose what runs.',
      intro: 'Keep your Tlamatini installation. Add Tlachihuani separately, then enable the capabilities you need.',
      steps: [
        { title: 'Install Tlachihuani', desc: 'Upgrading? Choose Exit Tray… → End everything and exit in XT, then uninstall the previous version. Keep your HandGI data. Your saved gestures take priority, so check the action assigned to each one. Verify the Windows ZIP against its SHA-256 file, extract it and follow START-HERE.html. Approve the installer as administrator.' },
        { title: 'Start from the XT tray', desc: 'Open Tlachihuani from the Desktop or Start menu. Its services begin stopped. Use the XT controls to start the services you need and inspect their status.' },
        { title: 'Connect your own computer', desc: 'For phone access, sign in to xaiht.org with an approved Google account. Create your own computer key and connect it through XT’s xaiht.org settings. Each person uses their own connection.' },
        { title: 'Approve your Tlamatini account', desc: 'Start Remote-Controller and Tlamatini on your PC. Enable the local account in Tlamatini, then explicitly allow it in XT. Select that computer and account in Tlamatini-RC to send your first prompt.' },
      ],
    },
    faq: {
      title: 'Gestures, downloads and setup.',
      items: [
        { question: 'Can Tlamatini help me set up Tlachihuani?', answer: 'Yes. With Tlamatini 2.5.3 and Tlachihuani 1.15.1 on the same PC, try asking “How do I use you from my phone?” or “Create a gesture to close the window when I make a fist.” She walks you through each step, opens the right window and saves new gestures switched off so you can try them in Practice. You paste your computer key and approve each account. Tlachihuani always waits for your answer on the PC before deleting a gesture or erasing old accounts.' },
        { question: 'How can I turn a page with my left hand?', answer: 'Pause hand control and open Try it → Last signs. Hold your left hand flat, palm toward the ceiling, then turn it toward the floor. In Dynamics, choose Page Down. Start with Left-Palm-Up Hand and finish with Left-Palm-Down Hand. Set the right hand to Indifferent at both stages. Connect them, save and try the turn in Practice.' },
        { question: 'Can I use my right hand instead?', answer: 'Yes. Choose Right-Palm-Up Hand and Right-Palm-Down Hand on the right and leave the left hand Indifferent. The names follow your hands even in a mirrored preview. Statics has 22 built-in signs. With the default settings in 1.15.1, your right palm turns the volume up when it faces up and turns it down when it faces down. The left palm signs start off. A Dynamics gesture that uses a palm sign takes priority. Dynamics offers 15 signs per hand. Your saved gestures stay in place.' },
        { question: 'What if HandGI misses a palm turn?', answer: 'Keep your thumb, wrist and fingertips in view. Hold each position for a second. If your fingers overlap, point them a little to the side. HandGI reduces specks and grain in the image it reads without changing the preview. Heavy noise or a cropped hand can still hide a sign.' },
        { question: 'Why did a palm gesture run twice?', answer: 'A brief gap in the picture could count as letting go. From version 1.14.2, HandGI is less likely to repeat a shortcut while you hold your palm down, and it tells a flat hand from an open claw more often. It can still happen if the camera loses your hand. To repeat the action on purpose, relax your hand clearly for at least a quarter of a second and show the sign again.' },
        { question: 'How does HandGI tell an upright hand from a tilt?', answer: 'For Open hand, face your palm toward the camera with four straight fingers pointing up. HandGI accepts up to 12° from vertical. Spread your thumb and tilt the fingers 18° to 100° to either side. The gap helps prevent accidental switches. Tilting ends an Open hand hold.' },
        { question: 'Which tilted signs can I use?', answer: 'Show your palm for Left tilted palm or Right tilted palm. Turn the back of your hand toward the camera for Left tilted back of hand or Right tilted back of hand. To show Left-side Hand or Right-side Hand, point your fingers straight up and turn the little-finger edge toward the camera.' },
        { question: 'How do I cycle through several apps with Alt+Tab?', answer: 'In Gestures → Dynamics, create an Alt+Tab gesture with one stage marked as both start and finish. Choose Open hand on the left and Right tilted palm on the right. Check only Alt under Left lock. Save, practice and enable the gesture and hand control. Keep your left palm upright. Tilt the right palm to advance, relax it for at least 250 ms, then tilt again. Relax your left hand to select the app.' },
        { question: 'Can I switch tabs or send a shortcut just once?', answer: 'For tabs, choose Ctrl+Tab and hold Ctrl instead of Alt. The active app decides the tab order. For a single Alt+Tab or Ctrl+Tab, assign the action in Gestures → Statics or leave both key locks clear in Dynamics. Practice sends no keystrokes to your desktop.' },
        { question: 'Which hand can hold Alt or Ctrl?', answer: 'Either hand can hold the key in the finish stage. Choose one hand and a named sign. Present also works if the path includes a named sign. Indifferent and Not present cannot hold a key. Keep window locks separate from key holds. Pausing hand control or losing track of the holding hand releases the key.' },
        { question: 'How far can I move or resize a window?', answer: 'With Move Window locked, the upper-left corner jumps to your hand’s position on the screen. With Resize Window, spread both frames to fill the display, then bring them together without releasing. HandGI requests as little as 10 × 10 pixels by default. Windows and the app can set a larger minimum. Tune lock time and smoothing separately for each hand in each stage.' },
        { question: 'What happens to a held window if the camera loses my hand for a moment?', answer: 'From version 1.11.0, an unclear picture of your hand, for example while it passes in front of your face, no longer counts as letting go. The window waits where it is during the lost-hand wait, 0.4 seconds by default. Show the sign clearly again within that wait and the window follows your hand from its current position. A clear hand that returns near the place where it was lost, still making the sign, continues the same hold. A clear picture of a hand that stopped making the sign still releases the window.' },
        { question: 'Do I need Tlachihuani to use Tlamatini?', answer: 'Tlachihuani is an optional, separately installed companion. Tlamatini remains your AI workspace; the companion adds its own background services, phone connection, Flow Pills and gesture controls.' },
        { question: 'Does this give the AI unrestricted administrator access?', answer: 'No. Administrator permission installs the Windows services. The services use dedicated Windows accounts, and the XT tray runs without elevation. Installation permission is not blanket approval for every AI action.' },
        { question: 'Does everything start automatically when Windows starts?', answer: 'No. You can choose to show XT at sign-in, but the services remain stopped until you start them. You stay in control of when the companion works.' },
        { question: 'How do I remove a download from the list and keep my files?', answer: 'Choose Remove record in Torrenter Workspace. To erase files permanently, keep the record. Select one download, stop it if active and wait for delivery to finish. Choose Erase files… and leave the workspace open. Within two minutes, open XT → Show panel → Services… → Access → File erasure → Review erasure. Check the job ID and each copy’s full path and size in bytes. Choose Authorize erasure only if you want to delete every listed copy.' },
        { question: 'Which copies can Torrenter erase?', answer: 'In Tlachihuani 1.15.1, XT lists working and delivered copies separately. If Torrenter saved your files in content_generated, it checks that folder even when Downloads is available again. It skips files that were already there and any delivered copy it cannot prove it created. Torrenter rechecks the whole list before deleting anything. It stops if it detects a change to a file or its destination. An interruption during erasure can leave some files deleted. Refresh the workspace and review a fresh list before trying again.' },
        { question: 'What must be running for phone access?', answer: 'Your PC must be awake and connected, XT’s website connection and Remote-Controller must be running, and the intended Tlamatini account must be enabled and approved. The hosted website does not wake the PC or launch Tlamatini for you.' },
        { question: 'Can my computer and my phone use different accounts?', answer: 'Yes. From version 1.14.1, up to eight xaiht.org accounts stay online on the same PC. Sign in to xaiht.org with each account, create its key and paste it in XT under Services… → xaiht.org → Connect…. In earlier versions, connecting the second account disconnected the first. If that happened to you, connect that account once more with a new key.' },
        { question: 'Why do I see old accounts, and how do I clear them?', answer: 'Reinstalling Tlamatini creates a new account and leaves the earlier one behind. From version 1.14.0, Tlachihuani erases a replaced account after seven days without use. To clear closed ones sooner, open Tlamatini and wait until it is ready. In XT, open Services… → xaiht.org → Accounts… and choose Erase old accounts…. Check the list first: erasing cannot be undone. Your chats inside Tlamatini are not touched.' },
        { question: 'How are remote conversations protected?', answer: 'The hosted route uses HTTPS, approved Google membership and explicit local account consent. The website handles and stores prompt and answer content; this route is not end-to-end or post-quantum encrypted. Execution approval applies to selected protected actions, not every tool.' },
        { question: 'Does it work with the Spanish edition?', answer: 'Yes. Tlachihuani and HandGI have an English-only interface. Tlamatini has separate English and Spanish editions. Approve the account for the edition you use, even when both usernames match.' },
      ],
    },
    closing: {
      title: 'Give Tlamatini a Windows companion.',
      desc: 'Create your first HandGI gesture, connect your phone or launch a workflow from the desktop.',
      note: 'Tlachihuani is a separate download. Keep Tlamatini installed for its AI and workflow capabilities.',
    },
  },
  es: {
    label: 'HandGI · Complemento de Tlamatini para Windows',
    title: 'Tlachihuani',
    headline: 'Controla Windows con un gesto.',
    intro: 'Gira la palma para pasar de página con HandGI. Mantén una seña y repite otra para recorrer aplicaciones con Alt+Tab o pestañas con Ctrl+Tab. Ajusta una ventana con ambas manos.',
    teaser: 'Gira la palma para pasar de página o ajusta una ventana con las dos manos. Prueba HandGI.',
    explore: 'Conocer Tlachihuani',
    download: 'Ver versiones para Windows',
    releases: 'Notas de la versión',
    guide: 'Guía de instalación',
    repository: 'Código en GitHub',
    openRemote: 'Abrir Tlamatini-RC',
    requirement: 'Se requiere permiso de administrador para instalar los servicios de Windows.',
    badges: ['Complemento opcional', 'Interfaz solo en inglés', 'Windows'],
    benefitsTitle: 'Más formas de aprovechar tu computadora.',
    benefitsIntro: 'Tlachihuani también conecta tu celular con Tlamatini, mantiene las descargas activas y ejecuta flujos guardados. Elige qué herramientas usar desde el icono XT. ¿No sabes por dónde empezar? Pregúntale a Tlamatini en el chat.',
    features: [
      { id: 'gestures', name: 'HandGI', title: 'Gira la palma y pasa de página.', desc: 'Empieza con siete gestos, como Minimize Window con la mano derecha y Move Window con la mano en garra. Prueba las cuatro señas de palma en Try it → Last signs y combina palma arriba y palma abajo para Page Down.' },
      { id: 'remote', name: 'Tlamatini-RC', title: 'Tu celular. Tu Tlamatini.', desc: 'Envía instrucciones y recibe respuestas de Tlamatini, ejecutándose en tu propia computadora. Conéctate con una cuenta de Google aprobada y elige exactamente qué cuentas locales tendrán acceso remoto.' },
      { id: 'downloads', name: 'Torrenter', title: 'Cierra el chat. Sigue descargando.', desc: 'Jobs sigue descargando aunque cierres Tlamatini. Con Remove record quitas una descarga terminada de la lista y conservas tus archivos. Para borrarlos, revisa primero cada copia en XT.' },
      { id: 'flows', name: 'Flow Pills', title: 'Tus flujos, listos para ejecutarse.', desc: 'Ejecuta flujos guardados de agentes e instrucciones desde un espacio dedicado en el escritorio o pídele a Tlamatini que escriba uno. Sigue su progreso en vivo. Si un flujo usa Tlamatini-Controller, ejecútalo dentro de Tlamatini con el chat abierto.' },
      { id: 'tray', name: 'Bandeja XT', title: 'Tus servicios. Tú decides.', desc: 'Inicia, detén y consulta los servicios desde un solo icono XT. Se instalan detenidos y arrancan cuando tú lo decides; mostrar la bandeja al iniciar sesión en Windows no los inicia.' },
    ],
    diagram: {
      label: 'Cómo funciona la conexión desde el celular',
      phone: 'Tu celular', phoneNote: 'Instrucciones y respuestas',
      site: 'xaiht.org', siteNote: 'Cuenta de Google aprobada',
      pc: 'Tu computadora Windows', pcNote: 'Tlachihuani · XT + RC',
      account: 'Tu Tlamatini', accountNote: 'La cuenta local que autorizas',
      caption: 'Diagrama de conexión. Tu computadora se conecta mediante HTTPS saliente; no necesitas redirigir puertos de entrada desde internet. Tlamatini debe estar ejecutándose.',
    },
    setup: {
      label: 'Comienza con el complemento',
      title: 'Instala una vez. Decide qué ejecutar.',
      intro: 'Conserva tu instalación de Tlamatini. Agrega Tlachihuani por separado y activa las capacidades que necesites.',
      steps: [
        { title: 'Instala Tlachihuani', desc: '¿Actualizas? En XT elige Exit Tray… → End everything and exit y desinstala la versión anterior. Conserva tus datos de HandGI. Tus gestos guardados tienen prioridad, así que revisa la acción de cada uno. Verifica el ZIP para Windows con su archivo SHA-256, extráelo y sigue START-HERE.html. Autoriza el instalador como administrador.' },
        { title: 'Inicia desde la bandeja XT', desc: 'Abre Tlachihuani desde el Escritorio o el menú Inicio. Los servicios comienzan detenidos. Usa los controles de XT para iniciar los que necesites y consultar su estado.' },
        { title: 'Conecta tu propia computadora', desc: 'Para acceder desde tu celular, inicia sesión en xaiht.org con una cuenta de Google aprobada. Crea tu propia llave de computadora y conéctala en la configuración de xaiht.org de XT. Cada persona utiliza su propia conexión.' },
        { title: 'Autoriza tu cuenta de Tlamatini', desc: 'Inicia Remote-Controller y Tlamatini en tu computadora. Habilita la cuenta local en Tlamatini y autorízala explícitamente en XT. Selecciona esa computadora y esa cuenta en Tlamatini-RC para enviar tu primera instrucción.' },
      ],
    },
    faq: {
      title: 'Gestos, descargas e instalación.',
      items: [
        { question: '¿Tlamatini me ayuda a configurar Tlachihuani?', answer: 'Sí. Con Tlamatini 2.5.3 y Tlachihuani 1.15.1 en la misma computadora, prueba con «¿Cómo te uso desde mi celular?» o «Crea un gesto para cerrar la ventana al cerrar el puño». Tlamatini te guía paso a paso, abre la ventana indicada y guarda los gestos nuevos desactivados para que los pruebes en Practice. Tú pegas la clave de tu computadora y autorizas cada cuenta. Tlachihuani siempre espera tu respuesta en la computadora antes de borrar un gesto o las cuentas antiguas.' },
        { question: '¿Cómo paso de página con la mano izquierda?', answer: 'Pausa el control por gestos y abre Try it → Last signs. Extiende la mano izquierda con la palma hacia el techo y gírala hacia el suelo. En Dynamics, elige Page Down. Empieza con Left-Palm-Up Hand y termina con Left-Palm-Down Hand. Elige Indifferent para la derecha en ambas etapas. Conéctalas, guarda y prueba el giro en Practice.' },
        { question: '¿Puedo hacerlo con la derecha?', answer: 'Sí. Elige Right-Palm-Up Hand y Right-Palm-Down Hand para la derecha y deja la izquierda en Indifferent. Los nombres corresponden a tus manos incluso en la vista en espejo. Statics incluye 22 señas. Con la configuración inicial de la versión 1.15.1, la palma derecha sube el volumen cuando mira hacia arriba y lo baja cuando mira hacia abajo. Las señas de la palma izquierda empiezan desactivadas. Un gesto de Dynamics que use una seña de palma tiene prioridad. Dynamics ofrece 15 señas por mano. Tus gestos guardados se conservan.' },
        { question: '¿Qué hago si HandGI no detecta el giro?', answer: 'Mantén a la vista el pulgar, la muñeca y las puntas de los dedos. Sostén cada postura un segundo. Si los dedos se tapan entre sí, oriéntalos un poco hacia un lado. HandGI reduce los puntos de ruido y el grano en la imagen que analiza sin alterar la vista previa. El ruido intenso o una mano fuera del encuadre pueden ocultar la seña.' },
        { question: '¿Por qué un gesto de palma se ejecutó dos veces?', answer: 'Un corte breve en la imagen podía contar como soltar la seña. Desde la versión 1.14.2, es menos probable que HandGI repita un atajo mientras mantienes la palma hacia abajo, y distingue más veces una mano plana de una garra abierta. Todavía puede pasar si la cámara pierde tu mano. Para repetir la acción a propósito, relaja la mano con claridad al menos un cuarto de segundo y vuelve a mostrar la seña.' },
        { question: '¿Cómo distingue HandGI una mano vertical de una inclinada?', answer: 'Para Open hand, muestra la palma a la cámara con los cuatro dedos rectos hacia arriba. HandGI admite hasta 12° respecto a la vertical. Separa el pulgar e inclina los dedos entre 18° y 100° hacia cualquier lado. El margen entre ambas posiciones evita cambios accidentales. Al inclinar la mano, sueltas el bloqueo de Open hand.' },
        { question: '¿Qué señas inclinadas puedo usar?', answer: 'Muestra la palma inclinada para Left tilted palm o Right tilted palm. Muestra el dorso inclinado para Left tilted back of hand o Right tilted back of hand. Para Left-side Hand o Right-side Hand, apunta hacia arriba con los dedos juntos y muestra el canto de la mano del lado del meñique.' },
        { question: '¿Cómo recorro varias aplicaciones con Alt+Tab?', answer: 'En Gestures → Dynamics, crea un gesto Alt+Tab con una sola etapa de inicio y fin. Elige Open hand a la izquierda y Right tilted palm a la derecha. Marca solo Alt en Left lock. Guarda, practica y activa el gesto y el control por gestos. Mantén vertical la palma izquierda. Inclina la derecha para avanzar, relájala al menos 250 ms y vuelve a inclinarla. Relaja la izquierda para elegir la aplicación.' },
        { question: '¿Puedo cambiar de pestaña o enviar un atajo una sola vez?', answer: 'Para recorrer pestañas, elige Ctrl+Tab y mantén Ctrl en lugar de Alt. La aplicación activa determina el orden. Para enviar Alt+Tab o Ctrl+Tab una sola vez, asigna la acción en Gestures → Statics o deja ambos bloqueos de tecla desmarcados en Dynamics. Practice permite ensayar sin enviar pulsaciones al escritorio.' },
        { question: '¿Qué mano puede mantener pulsada la tecla Alt o Ctrl?', answer: 'En la etapa final, asigna la tecla a una sola mano, izquierda o derecha, con una seña concreta. Present también funciona si la secuencia incluye una seña con nombre. Indifferent y Not present no admiten teclas. Separa el bloqueo de tecla del bloqueo de ventana. Si pausas el control o HandGI pierde de vista la mano que sostiene la tecla, la suelta.' },
        { question: '¿Hasta dónde puedo mover o ajustar una ventana?', answer: 'Al fijar Move Window, la esquina superior izquierda salta a la posición de tu mano en la pantalla. Con Resize Window, separa las manos para llenar la pantalla y acércalas sin soltar el gesto. El mínimo predeterminado que solicita HandGI es de 10 × 10 píxeles. Windows y la aplicación pueden exigir un mínimo mayor. Ajusta el tiempo de bloqueo y el suavizado por mano y por etapa.' },
        { question: '¿Qué pasa con la ventana que sostengo si la cámara pierde mi mano por un momento?', answer: 'Desde la versión 1.11.0, una imagen poco clara de tu mano, por ejemplo cuando pasa frente a tu cara, ya no cuenta como soltar. La ventana espera donde está durante la espera por mano perdida, de 0.4 segundos de forma predeterminada. Vuelve a mostrar la seña con claridad dentro de esa espera y la ventana sigue a tu mano desde su posición actual. Una mano clara que regresa cerca del lugar donde se perdió, con la misma seña, continúa sin soltar la ventana. Una imagen clara de una mano que dejó de hacer la seña sí suelta la ventana.' },
        { question: '¿Necesito Tlachihuani para usar Tlamatini?', answer: 'Tlachihuani es un complemento opcional que se instala por separado. Tlamatini sigue siendo tu espacio de trabajo con IA; el complemento agrega sus propios servicios en segundo plano, la conexión desde el celular, Flow Pills y el control por gestos.' },
        { question: '¿La IA obtiene acceso de administrador sin restricciones?', answer: 'No. El permiso de administrador permite instalar los servicios de Windows. Los servicios usan cuentas dedicadas de Windows y la bandeja XT se ejecuta sin elevación. El permiso de instalación no autoriza automáticamente todas las acciones de la IA.' },
        { question: '¿Todo se inicia automáticamente con Windows?', answer: 'No. Puedes elegir que XT aparezca al iniciar sesión, pero los servicios permanecen detenidos hasta que tú los inicies. Tú decides cuándo trabaja el complemento.' },
        { question: '¿Cómo quito una descarga de la lista sin perder mis archivos?', answer: 'Elige Remove record en Descargas de Torrenter. Para borrar archivos de forma permanente, conserva el registro. Selecciona una sola descarga, detenla si sigue activa y espera a que termine la entrega. Elige Erase files… y deja abierto el espacio de descargas. Antes de que pasen dos minutos, abre XT → Show panel → Services… → Access → File erasure → Review erasure. Revisa el identificador de la descarga, la ruta completa de cada copia y su tamaño en bytes. Elige Authorize erasure solo si quieres borrar todas las copias de la lista.' },
        { question: '¿Qué copias puede borrar Torrenter?', answer: 'En Tlachihuani 1.15.1, XT muestra por separado las copias de trabajo y las entregadas. Si guardó tus archivos en content_generated, Torrenter revisa esa carpeta aunque Descargas vuelva a estar disponible. Respeta los archivos que ya estaban ahí y solo borra una copia entregada si consta que la creó. Antes de borrar el primer archivo, Torrenter vuelve a revisar toda la lista. Si detecta cambios en un archivo o en el destino, se detiene. Si el borrado se interrumpe, puede que ya se hayan eliminado algunos archivos. Actualiza la lista de descargas y revisa una nueva vista previa antes de volver a intentarlo.' },
        { question: '¿Qué debe estar activo para acceder desde el celular?', answer: 'Tu computadora debe estar encendida, sin suspensión y conectada. La conexión de XT al sitio y Remote-Controller deben estar activos, y la cuenta de Tlamatini debe estar habilitada y autorizada. El sitio no despierta la computadora ni inicia Tlamatini por ti.' },
        { question: '¿Mi computadora y mi celular pueden usar cuentas distintas?', answer: 'Sí. Desde la versión 1.14.1, hasta ocho cuentas de xaiht.org permanecen en línea en la misma computadora. Entra a xaiht.org con cada cuenta, crea su clave y pégala en XT, en Services… → xaiht.org → Connect…. En versiones anteriores, conectar la segunda cuenta desconectaba la primera. Si te pasó, conecta esa cuenta una vez más con una clave nueva.' },
        { question: '¿Por qué veo cuentas viejas y cómo las borro?', answer: 'Al reinstalar Tlamatini se crea una cuenta nueva y la anterior se queda en la lista. Desde la versión 1.14.0, Tlachihuani borra una cuenta reemplazada después de siete días sin uso. Para borrar antes las cerradas, abre Tlamatini y espera a que esté lista. En XT, abre Services… → xaiht.org → Accounts… y elige Erase old accounts…. Revisa la lista primero: no se puede deshacer. Tus chats dentro de Tlamatini no se tocan.' },
        { question: '¿Cómo se protegen las conversaciones remotas?', answer: 'La ruta del sitio utiliza HTTPS, acceso aprobado para la cuenta de Google y autorización explícita de la cuenta local. El sitio procesa y almacena las instrucciones y respuestas; esta ruta no tiene cifrado de extremo a extremo ni poscuántico. La confirmación de ejecución se aplica a determinadas acciones protegidas, no a todas las herramientas.' },
        { question: '¿Funciona con la edición en español?', answer: 'Sí. La interfaz de Tlachihuani y HandGI solo está en inglés. Tlamatini tiene ediciones en español e inglés. Autoriza la cuenta de la edición que uses, aunque los nombres de usuario coincidan.' },
      ],
    },
    closing: {
      title: 'Dale a Tlamatini un complemento para Windows.',
      desc: 'Crea tu primer gesto en HandGI, conecta tu celular o ejecuta un flujo desde el escritorio.',
      note: 'Tlachihuani se descarga por separado. Conserva Tlamatini instalada para sus capacidades de IA y ejecución de flujos.',
    },
  },
};
