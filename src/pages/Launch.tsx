import Link from '@/components/LocalizedLink';
import {
  ArrowRight,
  Boxes,
  CheckCircle2,
  Code2,
  Cpu,
  ExternalLink,
  Mic2,
  ShieldCheck,
  Workflow,
} from 'lucide-react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import TerminaterShowcase from '@/components/TerminaterShowcase';
import LiveEditorShowcase from '@/components/LiveEditorShowcase';
import VoiceModeShowcase from '@/components/VoiceModeShowcase';
import { EditionLabel } from '@/components/EditionDetails';
import { editions } from '@/i18n/editions';
import { useEdition, useLanguage, useT } from '@/i18n/context';

const gallery = [
  ['01-command-the-whole-workspace.webp', 'One command surface across code, workflows, 3D, and hardware', 'Una superficie de mando para código, flujos, 3D y hardware'],
  ['02-know-the-codebase.webp', 'Decisions grounded in the codebase', 'Decisiones fundamentadas en el código'],
  ['03-turn-work-into-workflows.webp', 'Successful work becomes a reusable flow', 'El trabajo exitoso se convierte en un flujo reutilizable'],
  ['04-approve-observe-cancel.webp', 'Inspect, approve, or stop', 'Inspecciona, aprueba o detiene'],
  ['05-coordinate-frontier-agents.webp', 'External agents remain under review', 'Los agentes externos permanecen bajo revisión'],
  ['06-unreal-engine-studio.webp', 'Real-time worlds under human direction', 'Mundos en tiempo real bajo dirección humana'],
  ['07-blender-product-studio.webp', '3D design connected to physical outcomes', 'Diseño 3D conectado con resultados físicos'],
  ['08-small-game-team.webp', 'A release room for independent teams', 'Una sala de lanzamiento para equipos independientes'],
  ['09-stm32-robotics-bench.webp', 'Firmware, instruments, and repeatable motion', 'Firmware, instrumentos y movimiento repetible'],
  ['10-esp32-smart-agriculture.webp', 'Field decisions from real sensor evidence', 'Decisiones de campo con evidencia real de sensores'],
  ['11-esphome-building-operations.webp', 'Practical building operations', 'Operación práctica de edificios'],
  ['12-arduino-learning-lab.webp', 'Learning by building and testing', 'Aprender construyendo y probando'],
  ['13-video-analysis-robotics-loop.webp', 'Recorded evidence closes the robotics loop', 'La evidencia grabada cierra el bucle robótico'],
  ['14-voice-listening-accessibility.webp', 'Voice and listening expand professional access', 'Voz y escucha amplían el acceso profesional'],
  ['15-authorized-network-lab.webp', 'Security work begins with authorization', 'El trabajo de seguridad comienza con autorización'],
  ['16-mexico-small-manufacturer.webp', 'Less rework, more skilled judgment', 'Menos retrabajo, más criterio especializado'],
  ['17-east-africa-solar-field-station.webp', 'Local experts keep critical power moving', 'Expertos locales mantienen la energía crítica'],
  ['18-south-asia-maker-lab.webp', 'Affordable hardware moves from test to build', 'Hardware accesible pasa de prueba a producción'],
  ['19-europe-industrial-maintenance.webp', 'Evidence supports maintenance before failure', 'La evidencia apoya el mantenimiento antes de la falla'],
  ['20-latin-america-creative-studio.webp', 'Creative delivery with technical control', 'Entrega creativa con control técnico'],
] as const;

const copy = {
  en: {
    eyebrow: `XAIHT presents Tlamatini ${editions.en.tag}`,
    title: 'Command your work.',
    lead: 'Use your own PC to direct Unreal Engine, build firmware, summarize videos and monitor networks with Tlamatini.',
    source: 'Download Source',
    platform: 'Explore Tlamatini',
    proof: ['Workflow agents', 'Multi-Turn tools', 'Inspectable skills', 'Product version'],
    shiftLabel: 'The product thesis',
    shiftTitle: 'Ask her to set up your chat.',
    shiftBody: `Tlamatini controls Unreal Engine and Blender, builds firmware with STM32er and ESP32er, speaks with Talker, and listens with Whisperer. With ${editions.en.tag}, ask “How do I connect my phone?” Tlachihuani-Controller answers from Tlachihuani’s own guides, one step at a time. Say “Hide your canvas” and Tlamatini-Controller changes the chat page. Use a model that supports tools. Talk with her in Voice Mode and learn across 32 Canvas documents with Interactor. Follow verified downloads with Torrenter, keep Enter in your hands with Terminater, and bring 119 built-in Multi-Turn tools to your next idea.`,
    capabilitiesLabel: 'One operator, six working surfaces',
    capabilitiesTitle: 'Built for the places where software becomes something real.',
    capabilityCopy: [
      ["Many documents. One Canvas.", "Keep code, Markdown, and PDFs in independent tabs, each with its own editing or reading state. An asterisk marks unsaved work. Use as context selects the snapshots chat can use; Update context refreshes an older selection after edits. Closing a tab keeps its context chip until you remove it. Interactor can move between documents during a lesson, and switching tabs stops typing into the previous file. Explain selection reads your chosen unsaved text. Save every document before leaving: browser warnings cover all tabs, but unsaved work is not restored after reload. PDFer, PPTXer, and LaTeXer turn your work into deliverables."],
      ['Creative engines', 'Unreal Engine and Blender workflows connect intent to editable scenes and builds.'],
      ['Embedded systems', 'Choose your STM32, ESP32, Arduino or ESPHome board. Check the build and upload separately, then verify the message your device sends back.'],
      ["Voice and media", "Talk with her like a person in Voice Mode: she answers in her own voice, waits while you finish a long request, pauses when you talk over her, and obeys spoken commands. Tlamatini speaks with Talker and listens and understands audio with Whisperer. Use the microphone beside Send for prompts or editable drafts; the Catalog of Prompts opens with Getting Started. Her avatar can keep reading while the page is covered or minimized. Browser speech comes first; a compatible Windows voice on the Tlamatini computer can take over if playback fails. Mute and microphone listening take priority. Optional narration guides lessons and commands. Image-Interpreter compares image lists; Video-Analyzer turns supported links into timestamped transcripts and summaries."],
      ['Human command', 'Terminater checks typed lines against the screen and flags unverified work. Use Esc to take over, or save I always press Enter to keep execution in your hands across chat and flows. Set 20–250 WPM, shell, advisor, and waits. Ask Execs, Step-by-Step, and Hard Cancel keep your choices explicit. With a compatible Tlachihuani installation, Remote-Controller adds account and device permissions with synchronized execution approvals. Enable it separately in Tlamatini and XT.'],
      ['Reusable orchestration', 'Connect 95 agents in .flw or eight operations in .fpmt, including Terminater. Each prompt run keeps its own history; equals Decisions recognize the opening verdict even when an explanation follows. Recorded usage belongs to the run’s owner. Pass terminal output onward, collect User Input, and add static User Commentary. Unnamed flows show their filename in the tab. Opening never runs a flow; terminal sessions survive page closure until Tlamatini exits. Executer returns when the script launching a detached app ends; the app may stay open.'],
    ],
    commandLabel: 'Humanly tempered',
    commandTitle: 'Capability is not permission.',
    commandBody: 'Tlamatini can coordinate powerful tools, but the user remains the operator and bears responsibility for agents they configure or run. Security and network actions must be explicitly authorized.',
    commandPoints: ['Inspect before execution', 'Approve or deny state-changing work', 'Keep evidence and execution reports', 'Cancel when conditions change'],
    galleryLabel: 'Campaign gallery',
    galleryTitle: 'One identity. Many builders. Real work.',
    galleryBody: 'Twenty original campaign scenes position Tlamatini as a calm senior operator beside the people making the decision.',
    evidenceLabel: 'Why this category matters',
    evidenceTitle: 'AI access is expanding while infrastructure, skills, and control remain uneven.',
    evidenceItems: [
      ['ILO', 'One in four workers has some GenAI exposure; transformation is more likely than full automation.'],
      ['ITU', 'About 6 billion people are online, while 2.2 billion remain offline.'],
      ['NBER', 'A field study found a 14% average productivity gain and larger gains for less-experienced workers.'],
      ['IEA', 'Data-centre electricity demand is projected to more than double by 2030.'],
    ],
    close: 'Build with the person still in command.',
    closeBody: 'Tlamatini is open source. She works on your PC and lets you review each step.',
  },
  es: {
    eyebrow: `XAIHT presenta Tlamatini ${editions.es.tag}`,
    title: 'Comanda tu trabajo.',
    lead: 'Desde tu PC, pídele a Tlamatini que controle Unreal Engine, compile firmware, resuma videos o supervise redes.',
    source: 'Descargar código',
    platform: 'Explorar Tlamatini',
    proof: ['Agentes de flujo', 'Herramientas Multi-Turn', 'Skills inspeccionables', 'Versión actual'],
    shiftLabel: 'La tesis del producto',
    shiftTitle: 'Pídele que prepare tu chat.',
    shiftBody: `Tlamatini controla Unreal Engine y Blender, prepara firmware con STM32er y ESP32er, habla con Talker y escucha con Whisperer. Con ${editions.es.tag}, pregunta «¿Cómo conecto mi celular?». Tlachihuani-Controller responde con las guías de Tlachihuani, un paso a la vez. Di «Oculta tu canvas» y Tlamatini-Controller cambia la página del chat. Elige un modelo compatible con herramientas. Conversa con ella en el Modo de voz y aprende con Interactor en 32 documentos de Canvas. Sigue descargas verificadas con Torrenter, conserva Enter con Terminater y pon 119 herramientas Multi-Turn al servicio de tu próxima idea.`,
    capabilitiesLabel: 'Una operadora, seis superficies de trabajo',
    capabilitiesTitle: 'Hecha para los lugares donde el software se vuelve algo real.',
    capabilityCopy: [
      ["Varios documentos. Un Canvas.", "Conserva código, Markdown y PDFs en pestañas independientes, cada una con su estado de edición o lectura. Un asterisco marca lo que falta guardar. Usar como contexto selecciona las copias que puede leer el chat; Actualizar contexto renueva una selección anterior tras editar. Cerrar una pestaña conserva su ficha de contexto hasta que la retires. Interactor puede cambiar de documento durante una lección; cambiar de pestaña detiene la escritura en el archivo anterior. Explicar la selección lee el texto elegido sin guardar. Guarda todos los documentos antes de salir: el aviso cubre todas las pestañas, pero recargar no recupera lo que no guardaste. PDFer, PPTXer y LaTeXer crean entregables."],
      ['Motores creativos', 'Unreal Engine y Blender conectan la intención con escenas y builds editables.'],
      ['Sistemas embebidos', 'Elige tu placa para STM32, ESP32, Arduino o ESPHome. Revisa la compilación y la carga por separado y comprueba el mensaje que devuelve el dispositivo.'],
      ["Voz y medios", "Conversa con ella como con una persona en el Modo de voz: responde con su propia voz, espera a que termines una petición larga, hace una pausa cuando le hablas encima y obedece comandos hablados. Tlamatini habla con Talker y escucha y comprende audio con Whisperer. Usa el micrófono junto a Enviar para prompts o borradores editables; el Catálogo de prompts empieza con Primeros pasos. Su avatar puede seguir leyendo con la página cubierta o minimizada. Primero usa la voz del navegador; una voz femenina compatible de Windows en español, en el equipo de Tlamatini, puede continuar si falla la reproducción. Silencio y micrófono tienen prioridad. La narración opcional guía lecciones y comandos. Image-Interpreter compara listas de imágenes; Video-Analyzer convierte enlaces compatibles en transcripciones y resúmenes con marcas de tiempo."],
      ['Mando humano', 'Terminater comprueba las líneas en pantalla y señala trabajo no verificado. Esc toma el mando; guarda Yo siempre presiono Enter para conservar la ejecución en tus manos en chat y flujos. Ajusta 20–250 WPM, shell, asesor y esperas. Ask Execs, Step-by-Step y Hard Cancel respetan tus decisiones. Con una instalación compatible de Tlachihuani, Remote-Controller añade permisos por cuenta y dispositivo y sincroniza las aprobaciones de ejecución. Habilítalo por separado en Tlamatini y XT.'],
      ['Orquestación reutilizable', 'Conecta 95 agentes en .flw u ocho operaciones en .fpmt, incluido Terminater. Cada ejecución conserva su historial; las decisiones equals reconocen el veredicto inicial aunque siga una explicación. El uso registrado pertenece a su cuenta. Encadena salida de terminal, recoge User Input y añade notas User Commentary. Los flujos sin título muestran el archivo en su pestaña. Abrir nunca ejecuta; las terminales sobreviven al cierre de páginas hasta salir de Tlamatini. Executer devuelve el resultado al terminar el script que inicia una app independiente; la app puede seguir abierta.'],
    ],
    commandLabel: 'Humanamente templada',
    commandTitle: 'Capacidad no significa permiso.',
    commandBody: 'Tlamatini coordina herramientas potentes, pero el usuario sigue siendo el operador y asume la responsabilidad de los agentes que configura o ejecuta. Las acciones de seguridad y red requieren autorización explícita.',
    commandPoints: ['Inspecciona antes de ejecutar', 'Aprueba o niega cambios de estado', 'Conserva evidencia y reportes', 'Cancela cuando cambien las condiciones'],
    galleryLabel: 'Galería de campaña',
    galleryTitle: 'Una identidad. Muchas personas. Trabajo real.',
    galleryBody: 'Veinte escenas originales presentan a Tlamatini como una operadora senior y serena al lado de quien toma la decisión.',
    evidenceLabel: 'Por qué importa esta categoría',
    evidenceTitle: 'El acceso a IA crece mientras infraestructura, habilidades y control siguen siendo desiguales.',
    evidenceItems: [
      ['OIT', 'Una de cada cuatro personas trabajadoras tiene alguna exposición a IA generativa; la transformación es más probable que la automatización total.'],
      ['UIT', 'Cerca de 6 mil millones de personas están conectadas y 2.2 mil millones siguen desconectadas.'],
      ['NBER', 'Un estudio de campo encontró 14% de ganancia promedio y mayores beneficios para personal con menos experiencia.'],
      ['IEA', 'La demanda eléctrica de centros de datos podría más que duplicarse para 2030.'],
    ],
    close: 'Construye con la persona todavía al mando.',
    closeBody: 'Tlamatini es de código abierto. Trabaja en tu equipo y te permite revisar cada paso.',
  },
};

const capabilityIcons = [Code2, Boxes, Cpu, Mic2, ShieldCheck, Workflow];
const evidenceLinks = [
  'https://www.ilo.org/publications/generative-ai-and-jobs-refined-global-index-occupational-exposure',
  'https://www.itu.int/itu-d/reports/statistics/facts-figures-2025/',
  'https://www.nber.org/papers/w31161',
  'https://www.iea.org/reports/energy-and-ai/executive-summary',
];

export default function Launch() {
  const { lang } = useLanguage();
  const c = copy[lang];
  const edition = useEdition();
  const t = useT();

  return (
    <div className="launch-page">
      <Navigation dark />
      <main>
        <section className="launch-hero">
          <img src="/images/campaign/gallery/01-command-the-whole-workspace.webp" alt={lang === 'es' ? 'Tlamatini y una ingeniera dirigiendo un espacio de trabajo conectado' : 'Tlamatini and an engineer directing a connected engineering workspace'} />
          <div className="launch-hero-scrim" />
          <div className="launch-shell launch-hero-content">
            <p className="launch-kicker">{c.eyebrow}</p>
            <EditionLabel />
            <h1>{c.title}</h1>
            <p className="launch-lead">{c.lead}</p>
            <div className="launch-actions">
              <a href={edition.sourceUrl} target="_blank" rel="noopener noreferrer" className="launch-button launch-button-primary">
                {t.edition.source}<ExternalLink size={17} />
              </a>
              <Link to="/tlamatini" className="launch-button launch-button-secondary">
                {c.platform}<ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </section>

        <section className="launch-proof" aria-label={lang === 'es' ? 'Capacidades verificadas del producto' : 'Verified product inventory'}>
          <div className="launch-shell launch-proof-grid">
            {['95', '119', '29', edition.tag].map((value, index) => (
              <div key={value}>
                <strong>{value}</strong>
                <span>{c.proof[index]}</span>
              </div>
            ))}
          </div>
        </section>

        <VoiceModeShowcase />
        <LiveEditorShowcase />
        <TerminaterShowcase />

        <section className="launch-band launch-thesis">
          <div className="launch-shell launch-two-col">
            <div>
              <p className="launch-kicker">{c.shiftLabel}</p>
              <h2>{c.shiftTitle}</h2>
              <p className="launch-body">{c.shiftBody}</p>
            </div>
            <figure className="launch-media">
              <img src="/images/campaign/gallery/02-know-the-codebase.webp" alt={lang === 'es' ? 'Tlamatini dirigiendo una revisión de código basada en evidencia' : 'Tlamatini leading an evidence-based code review'} />
            </figure>
          </div>
        </section>

        <section className="launch-band launch-capabilities">
          <div className="launch-shell">
            <p className="launch-kicker">{c.capabilitiesLabel}</p>
            <h2>{c.capabilitiesTitle}</h2>
            <div className="launch-capability-grid">
              {c.capabilityCopy.map(([title, body], index) => {
                const Icon = capabilityIcons[index];
                return (
                  <article key={title}>
                    <Icon size={23} aria-hidden="true" />
                    <h3>{title}</h3>
                    <p>{body}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="launch-band launch-command">
          <div className="launch-shell launch-command-grid">
            <figure className="launch-media launch-media-tall">
              <img src="/images/campaign/gallery/04-approve-observe-cancel.webp" alt={lang === 'es' ? 'Una persona revisando los controles de aprobación y parada con Tlamatini' : 'A human operator reviewing approval and stop controls with Tlamatini'} />
            </figure>
            <div>
              <p className="launch-kicker">{c.commandLabel}</p>
              <h2>{c.commandTitle}</h2>
              <p className="launch-body">{c.commandBody}</p>
              <ul className="launch-checks">
                {c.commandPoints.map((point) => <li key={point}><CheckCircle2 size={19} />{point}</li>)}
              </ul>
            </div>
          </div>
        </section>

        <section className="launch-band launch-gallery-section">
          <div className="launch-shell">
            <p className="launch-kicker">{c.galleryLabel}</p>
            <h2>{c.galleryTitle}</h2>
            <p className="launch-body launch-gallery-intro">{c.galleryBody}</p>
            <div className="launch-gallery">
              {gallery.map(([file, enCaption, esCaption], index) => (
                <figure key={file} className={index === 0 || index === 10 ? 'launch-gallery-wide' : ''}>
                  <img src={`/images/campaign/gallery/${file}`} alt={lang === 'es' ? esCaption : enCaption} loading={index > 3 ? 'lazy' : 'eager'} />
                  <figcaption><span>{String(index + 1).padStart(2, '0')}</span>{lang === 'es' ? esCaption : enCaption}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section className="launch-band launch-evidence">
          <div className="launch-shell">
            <p className="launch-kicker">{c.evidenceLabel}</p>
            <h2>{c.evidenceTitle}</h2>
            <div className="launch-evidence-grid">
              {c.evidenceItems.map(([source, finding], index) => (
                <a key={source} href={evidenceLinks[index]} target="_blank" rel="noopener noreferrer">
                  <span>{source}<ExternalLink size={14} /></span>
                  <p>{finding}</p>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="launch-close">
          <img src="/images/campaign/gallery/00-tlamatini-master-reference.webp" alt={lang === 'es' ? 'Tlamatini en un estudio de ingeniería' : 'Tlamatini in a practical engineering studio'} />
          <div className="launch-close-scrim" />
          <div className="launch-shell launch-close-content">
            <img src="/images/campaign/xaiht-tlamatini-lockup.svg" alt="XAIHT Tlamatini" className="launch-lockup" />
            <h2>{c.close}</h2>
            <p>{c.closeBody}</p>
            <Link to="/tlamatini" className="launch-button launch-button-primary">{c.platform}<ArrowRight size={17} /></Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
