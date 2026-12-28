// Phone tutor wording — Angela López Mendoza · XAIHT
//
// One short order per picture and, at most, one short line of help. Do not use
// server, service, binding, relay, port or other internal words here. Words in
// quotation marks are the exact words on the button in XT or Tlamatini; XT is in
// English in both editions.
import type { Lang } from './editions';
import type { TutorStep } from '@/lib/tutor';

export type StepCopy = { say: string; help?: string; go?: string };
export type TutorCopy = {
  rule: string; rulePicture: string; ruleWatch: string; notHere: string; title: string; description: string; stages: readonly [string, string, string, string, string]; stage: (now: number) => string;
  open: string; banner: string; waiting: string; loading: string; listen: string;
  steps: Record<TutorStep, StepCopy>;
  did: string; lost: string; again: string; emptyList: string; otherEdition: string; openTlamatini: string;
  getTlamatini: string; getTlachihuani: string; howInstall: string; onPc: string; another: string; manual: string;
  keyName: string; keyByHand: string; failed: string; retry: string; phoneTitle: string; privacy: string;
  ask: StepCopy; asked: StepCopy; closed: StepCopy;
  old: { title: (count: number) => string; seen: string; never: string; erase: string; sure: string; yes: string; no: string; erasing: string };
  pictures: { you: string; sleeping: string; password: string; enable: string; tray: string };
};

export const tutorCopy: Record<Lang, TutorCopy> = {
  en: {
    rule: 'Touch the yellow button.',
    rulePicture: 'Do in your PC’s window what is yellow in the picture. Then press the green button.',
    ruleWatch: 'Do in your PC’s window what is yellow in the picture. I’ll notice by myself.',
    notHere: 'This is only a picture. Do it in the real window on your PC.',
    title: 'Connect your PC and your phone', description: 'A step-by-step picture guide to talk to Tlamatini on your PC from your phone.',
    stages: ['Programs', 'Turn on', 'Connect', 'Allow', 'Talk'],
    stage: now => `Part ${now} of 5`,
    open: 'Guide me', banner: 'I’ll help you connect, one picture at a time.', waiting: 'I’m watching. I’ll go on by myself.',
    loading: 'One moment…', listen: 'Read it to me',
    steps: {
      programs: { say: 'Do you have these two programs on this PC?', help: 'If one is missing, download it and install it first.', go: 'Yes, I have both' },
      xt: { say: 'Find XT next to the clock. Right-click it. Choose “Show panel”.', help: 'You can’t see XT? Press the small arrow ^ next to the clock. If it isn’t there, open Tlachihuani from the Start menu.' },
      services: { say: 'In that window, press “Services…”.' },
      runtime: { say: 'At the top, press “Runtime”.' },
      server: { say: 'Next to “Remote-Controller”, press “Start”.', help: 'If “Start” is grey, it is already on. That’s fine.' },
      account: { say: 'Type your Tlamatini password. Press “Enable this account”.', help: 'If you already see “Remote access enabled”, it’s done.' },
      key: { say: 'Now I’ll make a key for this PC.', help: 'You don’t have to write it down.', go: 'Make my key' },
      copy: { say: 'Copy the key.', go: 'Copy' },
      link: { say: 'In the XT window, press “xaiht.org” at the top.' },
      connect: { say: 'Press “Connect…”.' },
      paste: { say: 'Click the “Computer key” box. Press Ctrl and V together. Then press “Connect”.' },
      accounts: { say: 'Press “Accounts…”.' },
      tick: { say: 'Tick the one that says “ready”. Press “Save account access”.', help: 'Are there several? Only the one that says “ready”.' },
      checking: { say: 'I’m asking your PC…' },
      silent: { say: 'Your PC isn’t answering yet.', help: 'Wait a little. If it stays like this, close XT and open it again.' },
      open: { say: 'Open Tlamatini on your PC and sign in.' },
      wake: { say: 'Turn on your PC. Open Tlamatini. Open XT.' },
      pc: { say: 'Go to your PC and open xaiht.org there.', help: 'Sign in with this same Google account and touch the moon.' },
      done: { say: 'Done! Talk to Tlamatini.', go: 'Talk to Tlamatini' },
    },
    did: 'I did it', lost: 'I don’t see that window', again: 'Copy the key again', emptyList: 'My list is empty',
    otherEdition: 'I use Tlamatini in Spanish', openTlamatini: 'Open Tlamatini',
    getTlamatini: 'Download Tlamatini', getTlachihuani: 'Download Tlachihuani', howInstall: 'How do I install it?',
    onPc: 'I’m on my PC', another: 'Connect a different PC', manual: 'Page with all the options',
    keyName: 'My PC', keyByHand: 'I couldn’t copy it. Select the key and press Ctrl and C.',
    failed: 'That didn’t work.', retry: 'Try again',
    phoneTitle: 'On your phone: open the camera and point it here. Use the same Google account.',
    privacy: 'Your messages go through xaiht.org over HTTPS. This is not end-to-end encryption.',
    ask: { say: 'First, ask for permission to come in.', go: 'Ask for permission' },
    asked: { say: 'I asked for you. Now we wait.', help: 'A person has to say yes. This page will change by itself.' },
    closed: { say: 'Your access is paused.', help: 'Talk to the person who runs xaiht.org.' },
    old: {
      title: count => count === 1 ? 'There is 1 old PC here' : `There are ${count} old PCs here`,
      seen: 'last seen', never: 'never connected', erase: 'Erase the old ones',
      sure: 'They and their messages on xaiht.org will be erased. This cannot be undone.', yes: 'Yes, erase them', no: 'No', erasing: 'Erasing…',
    },
    pictures: { you: 'you · english · ready', sleeping: 'old · english · offline', password: 'Tlamatini password', enable: 'Enable this account', tray: '10:30' },
  },
  es: {
    rule: 'Toca el botón amarillo.',
    rulePicture: 'Haz en la ventana de tu PC lo que está amarillo en la imagen. Luego toca el botón verde.',
    ruleWatch: 'Haz en la ventana de tu PC lo que está amarillo en la imagen. Yo me doy cuenta sola.',
    notHere: 'Esto es solo una imagen. Hazlo en la ventana de verdad, en tu PC.',
    title: 'Conecta tu PC y tu teléfono', description: 'Una guía con imágenes, paso a paso, para hablar con Tlamatini en tu PC desde tu teléfono.',
    stages: ['Programas', 'Encender', 'Conectar', 'Permitir', 'Hablar'],
    stage: now => `Parte ${now} de 5`,
    open: 'Guíame', banner: 'Te ayudo a conectarte, una imagen a la vez.', waiting: 'Estoy mirando. Sigo yo sola.',
    loading: 'Un momento…', listen: 'Léemelo',
    steps: {
      programs: { say: '¿Tienes estos dos programas en esta PC?', help: 'Si falta uno, descárgalo e instálalo primero.', go: 'Sí, tengo los dos' },
      xt: { say: 'Busca XT junto al reloj. Haz clic derecho. Elige «Show panel».', help: '¿No ves XT? Toca la flechita ^ junto al reloj. Si no está ahí, abre Tlachihuani desde el menú Inicio.' },
      services: { say: 'En esa ventana, toca «Services…».' },
      runtime: { say: 'Arriba, toca «Runtime».' },
      server: { say: 'Junto a «Remote-Controller», toca «Start».', help: 'Si «Start» está gris, ya está encendido. Así está bien.' },
      account: { say: 'Escribe tu contraseña de Tlamatini. Toca «Habilitar esta cuenta».', help: 'Si ya dice «Acceso remoto habilitado», ya está listo.' },
      key: { say: 'Ahora voy a hacer una llave para esta PC.', help: 'No tienes que anotarla.', go: 'Hacer mi llave' },
      copy: { say: 'Copia la llave.', go: 'Copiar' },
      link: { say: 'En la ventana de XT, toca «xaiht.org» arriba.' },
      connect: { say: 'Toca «Connect…».' },
      paste: { say: 'Haz clic en el cuadro «Computer key». Presiona Ctrl y V juntas. Luego toca «Connect».' },
      accounts: { say: 'Toca «Accounts…».' },
      tick: { say: 'Marca la que dice «ready». Toca «Save account access».', help: '¿Hay varias? Solo la que dice «ready».' },
      checking: { say: 'Le estoy preguntando a tu PC…' },
      silent: { say: 'Tu PC todavía no contesta.', help: 'Espera un poco. Si sigue igual, cierra XT y ábrelo otra vez.' },
      open: { say: 'Abre Tlamatini en tu PC e inicia sesión.' },
      wake: { say: 'Enciende tu PC. Abre Tlamatini. Abre XT.' },
      pc: { say: 'Ve a tu PC y abre xaiht.org ahí.', help: 'Entra con esta misma cuenta de Google y toca la luna.' },
      done: { say: '¡Listo! Habla con Tlamatini.', go: 'Hablar con Tlamatini' },
    },
    did: 'Ya lo hice', lost: 'No veo esa ventana', again: 'Copiar la llave otra vez', emptyList: 'Mi lista está vacía',
    otherEdition: 'Uso Tlamatini en inglés', openTlamatini: 'Abrir Tlamatini',
    getTlamatini: 'Descargar Tlamatini', getTlachihuani: 'Descargar Tlachihuani', howInstall: '¿Cómo lo instalo?',
    onPc: 'Estoy en mi PC', another: 'Conectar otra PC', manual: 'Página con todas las opciones',
    keyName: 'Mi PC', keyByHand: 'No pude copiarla. Selecciona la llave y presiona Ctrl y C.',
    failed: 'No funcionó.', retry: 'Intentar otra vez',
    phoneTitle: 'En tu teléfono: abre la cámara y apunta aquí. Usa la misma cuenta de Google.',
    privacy: 'Tus mensajes pasan por xaiht.org mediante HTTPS. No es cifrado de extremo a extremo.',
    ask: { say: 'Primero, pide permiso para entrar.', go: 'Pedir permiso' },
    asked: { say: 'Ya lo pedí por ti. Ahora esperamos.', help: 'Una persona tiene que decir que sí. Esta página cambiará sola.' },
    closed: { say: 'Tu acceso está en pausa.', help: 'Habla con la persona que administra xaiht.org.' },
    old: {
      title: count => count === 1 ? 'Aquí hay 1 PC vieja' : `Aquí hay ${count} PC viejas`,
      seen: 'vista por última vez', never: 'nunca se conectó', erase: 'Borrar las viejas',
      sure: 'Se borrarán junto con sus mensajes en xaiht.org. No se puede deshacer.', yes: 'Sí, bórralas', no: 'No', erasing: 'Borrando…',
    },
    pictures: { you: 'tú · spanish · ready', sleeping: 'vieja · spanish · offline', password: 'Contraseña de Tlamatini', enable: 'Habilitar esta cuenta', tray: '10:30' },
  },
};
