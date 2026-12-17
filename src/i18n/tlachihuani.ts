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
    intro: 'HandGI lets you turn hand signs into your own Windows shortcuts. Use one hand or both, choose an action and practice it in Tlachihuani.',
    teaser: 'Meet HandGI in Tlachihuani. Turn hand signs into your own Windows shortcuts.',
    explore: 'Explore Tlachihuani',
    download: 'View Windows releases',
    releases: 'Release notes',
    guide: 'Installation guide',
    repository: 'Source on GitHub',
    openRemote: 'Open Tlamatini-RC',
    requirement: 'Administrator permission is required to install the Windows services.',
    badges: ['Optional companion', 'English-only interface', 'Windows'],
    benefitsTitle: 'More ways to put your PC to work.',
    benefitsIntro: 'Tlachihuani also connects your phone to Tlamatini, keeps downloads running and launches saved workflows. Choose which tools to use from the XT tray.',
    features: [
      { id: 'gestures', name: 'HandGI', title: 'One hand or both?', desc: 'New profiles start paused with seven gestures. For Minimize Window, bring your right hand into view, open it, then make a fist. For Move Window, close the claw to grab and open it to release. For Resize Window, frame the upper-left corner with your left hand and the lower-right corner with your right hand: move both hands to move the window, apart or closer to resize it, and open either hand to let go. Check Try it → Last signs before you turn on control.' },
      { id: 'remote', name: 'Tlamatini-RC', title: 'Your phone. Your Tlamatini.', desc: 'Send prompts and receive answers from Tlamatini running on your own PC. Connect with an approved Google account and choose exactly which local accounts may be accessed.' },
      { id: 'downloads', name: 'Torrenter', title: 'Close the chat. Keep downloading.', desc: 'Close the browser or Tlamatini while Jobs keeps transferring files. Follow progress in Torrenter. XT gives active downloads time to save their state when you stop services.' },
      { id: 'flows', name: 'Flow Pills', title: 'Your workflows, ready to run.', desc: 'Launch saved agent and prompt flows from a dedicated desktop workspace. Follow live progress and respond when a workflow needs you.' },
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
      title: 'A few things to know before you install.',
      items: [
        { question: 'Do I need Tlachihuani to use Tlamatini?', answer: 'Tlachihuani is an optional, separately installed companion. Tlamatini remains your AI workspace; the companion adds its own background services, phone connection, Flow Pills and gesture controls.' },
        { question: 'Does this give the AI unrestricted administrator access?', answer: 'No. Administrator permission installs the Windows services. The services use dedicated Windows accounts, and the XT tray runs without elevation. Installation permission is not blanket approval for every AI action.' },
        { question: 'Does everything start automatically when Windows starts?', answer: 'No. You can choose to show XT at sign-in, but the services remain stopped until you start them. You stay in control of when the companion works.' },
        { question: 'What must be running for phone access?', answer: 'Your PC must be awake and connected, XT’s website connection and Remote-Controller must be running, and the intended Tlamatini account must be enabled and approved. The hosted website does not wake the PC or launch Tlamatini for you.' },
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
    intro: 'Con HandGI de Tlachihuani puedes crear tus propios atajos para Windows. Combina señas con una o ambas manos, elige una acción y practica tu gesto.',
    teaser: 'Descubre HandGI en Tlachihuani. Combina señas y crea tus propios atajos para Windows.',
    explore: 'Conocer Tlachihuani',
    download: 'Ver versiones para Windows',
    releases: 'Notas de la versión',
    guide: 'Guía de instalación',
    repository: 'Código en GitHub',
    openRemote: 'Abrir Tlamatini-RC',
    requirement: 'Se requiere permiso de administrador para instalar los servicios de Windows.',
    badges: ['Complemento opcional', 'Interfaz solo en inglés', 'Windows'],
    benefitsTitle: 'Más formas de aprovechar tu computadora.',
    benefitsIntro: 'Tlachihuani también conecta tu celular con Tlamatini, mantiene las descargas activas y ejecuta flujos guardados. Elige qué herramientas usar desde el icono XT.',
    features: [
      { id: 'gestures', name: 'HandGI', title: '¿Una mano o las dos?', desc: 'Los perfiles nuevos incluyen siete gestos en pausa. Para Minimize Window, muestra la mano derecha, ábrela y cierra el puño. Con Move Window, cierra la pinza para sujetar y ábrela para soltar. Con Resize Window, enmarca la esquina superior izquierda con la mano izquierda y la inferior derecha con la derecha: mueve las dos manos para mover la ventana, sepáralas o júntalas para cambiar su tamaño y abre cualquiera para soltarla. Revisa Try it → Last signs antes de activar el control.' },
      { id: 'remote', name: 'Tlamatini-RC', title: 'Tu celular. Tu Tlamatini.', desc: 'Envía instrucciones y recibe respuestas de Tlamatini, ejecutándose en tu propia computadora. Conéctate con una cuenta de Google aprobada y elige exactamente qué cuentas locales tendrán acceso remoto.' },
      { id: 'downloads', name: 'Torrenter', title: 'Cierra el chat. Sigue descargando.', desc: 'Cierra el navegador o Tlamatini y Jobs seguirá descargando. Consulta el progreso en Torrenter. Al detener los servicios, XT da tiempo para guardar el estado de las descargas.' },
      { id: 'flows', name: 'Flow Pills', title: 'Tus flujos, listos para ejecutarse.', desc: 'Ejecuta flujos guardados de agentes e instrucciones desde un espacio dedicado en el escritorio. Sigue su progreso en vivo y responde cuando un flujo necesite tu intervención.' },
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
      title: 'Lo que conviene saber antes de instalar.',
      items: [
        { question: '¿Necesito Tlachihuani para usar Tlamatini?', answer: 'Tlachihuani es un complemento opcional que se instala por separado. Tlamatini sigue siendo tu espacio de trabajo con IA; el complemento agrega sus propios servicios en segundo plano, la conexión desde el celular, Flow Pills y el control por gestos.' },
        { question: '¿La IA obtiene acceso de administrador sin restricciones?', answer: 'No. El permiso de administrador permite instalar los servicios de Windows. Los servicios usan cuentas dedicadas de Windows y la bandeja XT se ejecuta sin elevación. El permiso de instalación no autoriza automáticamente todas las acciones de la IA.' },
        { question: '¿Todo se inicia automáticamente con Windows?', answer: 'No. Puedes elegir que XT aparezca al iniciar sesión, pero los servicios permanecen detenidos hasta que tú los inicies. Tú decides cuándo trabaja el complemento.' },
        { question: '¿Qué debe estar activo para acceder desde el celular?', answer: 'Tu computadora debe estar encendida, sin suspensión y conectada. La conexión de XT al sitio y Remote-Controller deben estar activos, y la cuenta de Tlamatini debe estar habilitada y autorizada. El sitio no despierta la computadora ni inicia Tlamatini por ti.' },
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
