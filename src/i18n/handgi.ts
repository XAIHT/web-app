import type { Lang } from './editions';
import type { dialogGuide, exampleSigns } from '@/lib/handgi';

type GuideCopy = {
  tagline: string;
  intro: string;
  get: string;
  language: string;
  editions: string;
  example: string;
  equation: string;
  capacity: string;
  result: string;
  photos: string;
  signs: Record<typeof exampleSigns[number]['id'], string>;
  guide: string;
  path: string;
  privacy: string;
  twoHands: {
    kicker: string;
    title: string;
    intro: string;
    heroAlt: string;
    howAlt: string;
    signsAlt: string;
    credit: string;
  };
  dialogs: {
    [D in typeof dialogGuide[number] as D['id']]: {
      title: string;
      alt: string;
      notes: Record<D['labels'][number][0], string>;
    };
  };
};

export const handgiCopy: Record<Lang, GuideCopy> = {
  en: {
    tagline: 'Create your own gestures.',
    intro: 'A sign is one hand position. This custom example adds a peace sign to minimize a window. You can combine signs from either hand or both.',
    get: 'Get Tlachihuani',
    language: 'Tlachihuani and HandGI are available only in English.',
    editions: 'Tlamatini has English and Spanish editions.',
    example: 'Example · Right hand',
    equation: '3 signs → 1 gesture',
    capacity: 'Up to 1,000 gestures · Up to 100 stages each',
    result: 'Minimize the active window',
    photos: 'AI-generated portraits. The Windows dialogs show still images with the camera off.',
    signs: { open: 'Open hand', peace: 'Peace sign', fist: 'Closed fist' },
    guide: 'How to build this gesture in HandGI',
    path: 'From the XT tray',
    privacy: 'Hand control starts paused. HandGI processes camera images on your PC and requires a camera and compatible hardware.',
    twoHands: {
      kicker: 'New in Tlachihuani 1.8.0',
      title: 'Hold a window with both hands.',
      intro: 'Frame two opposite corners of the active window. Move your hands together to move it, apart or closer to resize it, and open either hand to let it go.',
      heroAlt: 'Two hands. One window. A smiling woman raises an open hand beside the three steps of the Resize Window gesture: frame two opposite corners, pull apart or closer to resize, open a hand to let go.',
      howAlt: 'How Resize Window works, in five drawings: show both hands, frame two opposite corners, move them together, pull apart or closer, open a hand.',
      signsAlt: 'Four frame signs hold the four corners of a window: Front Left Hand Frame the upper left, Back Left the lower left, Front Right the upper right and Back Right the lower right.',
      credit: 'AI-generated portrait. The hands are drawn from joints, the way HandGI shows them.',
    },
    dialogs: {
      library: {
        title: 'Start a new gesture',
        alt: 'HandGI Gestures window with sound controls above the Dynamics library and a portrait in the preview.',
        notes: {
          Statics: 'Use a single sign for sound. You can teach HandGI a new sign here.',
          Dynamics: 'Choose New gesture to combine signs into a desktop shortcut.',
        },
      },
      editor: {
        title: 'Put the signs in order',
        alt: 'Quick minimize in the gesture editor. Three connected stages use the right hand. The left hand is ignored.',
        notes: {
          'Gesture name · Action': 'Name it Quick minimize and choose Minimize window.',
          'Add stage': 'Left hand stays at Indifferent. For Right hand, choose Open hand → Peace and love → Closed fist. Click Add stage after each sign.',
          Accept: 'Save the sequence. Your new gesture stays off until you enable it.',
        },
      },
      practice: {
        title: 'Practice with a sample window',
        alt: 'Practice for Quick minimize. The open palm matches the first sign listed under Next stage.',
        notes: {
          'Next stage': 'Select Quick minimize in Dynamics and choose Practice. Start the camera when ready and follow the prompts.',
          Done: 'Only the sample window responds. Select Done to return to your gestures.',
        },
      },
      saved: {
        title: 'Use it in Windows',
        alt: 'The saved Quick minimize gesture has three stages. Its On box is unchecked and hand control is paused.',
        notes: {
          On: 'Check On next to Quick minimize in Dynamics.',
          'Turn on hand control': 'Enable hand control, focus the window you want to minimize and make the three signs in order.',
        },
      },
    },
  },
  es: {
    tagline: 'Crea tus propios gestos.',
    intro: 'Una seña es una posición de la mano. Este ejemplo personalizado incluye la seña de paz para minimizar una ventana. Puedes combinar señas de una mano o de ambas.',
    get: 'Descarga Tlachihuani',
    language: 'La interfaz de Tlachihuani y HandGI solo está en inglés.',
    editions: 'Tlamatini sí tiene ediciones en español e inglés.',
    example: 'Ejemplo · Mano derecha',
    equation: '3 señas → 1 gesto',
    capacity: 'Hasta 1,000 gestos · Hasta 100 etapas por gesto',
    result: 'Minimizar la ventana activa',
    photos: 'Retratos generados con IA. Las ventanas de Windows muestran imágenes fijas con la cámara apagada.',
    signs: { open: 'Mano abierta', peace: 'Seña de paz', fist: 'Puño cerrado' },
    guide: 'Cómo crear este gesto en HandGI',
    path: 'Desde el icono XT de la bandeja',
    privacy: 'El control por gestos empieza en pausa. HandGI procesa las imágenes en tu computadora y requiere cámara y hardware compatible.',
    twoHands: {
      kicker: 'Nuevo en Tlachihuani 1.8.0',
      title: 'Sujeta una ventana con las dos manos.',
      intro: 'Enmarca dos esquinas opuestas de la ventana activa. Mueve las manos juntas para moverla, sepáralas o acércalas para cambiar su tamaño y abre cualquiera para soltarla.',
      heroAlt: 'Dos manos. Una ventana. Una mujer sonriente levanta la mano abierta junto a los tres pasos del gesto Resize Window: enmarca dos esquinas opuestas, sepáralas o acércalas para cambiar el tamaño y abre una mano para soltarla.',
      howAlt: 'Así funciona Resize Window, en cinco dibujos: muestra las dos manos, enmarca dos esquinas opuestas, muévelas juntas, sepáralas o acércalas y abre una mano.',
      signsAlt: 'Cuatro señas sujetan las cuatro esquinas de una ventana: Front Left Hand Frame la superior izquierda, Back Left la inferior izquierda, Front Right la superior derecha y Back Right la inferior derecha.',
      credit: 'Retrato generado con IA. Las manos están dibujadas a partir de sus articulaciones, como las muestra HandGI.',
    },
    dialogs: {
      library: {
        title: 'Crea un gesto nuevo',
        alt: 'Ventana Gestures de HandGI con los controles de sonido, la biblioteca Dynamics y un retrato en la vista de cámara.',
        notes: {
          Statics: 'Controla el sonido con una sola seña. Aquí puedes enseñarle una seña nueva a HandGI.',
          Dynamics: 'Elige New gesture para combinar señas y crear un atajo de escritorio.',
        },
      },
      editor: {
        title: 'Ordena las señas',
        alt: 'El editor muestra las tres etapas conectadas de Quick minimize. Solo participa la mano derecha.',
        notes: {
          'Gesture name · Action': 'Llama al gesto Quick minimize y elige Minimize window para minimizar la ventana.',
          'Add stage': 'Deja Left hand en Indifferent. En Right hand elige Open hand → Peace and love → Closed fist. Pulsa Add stage después de cada seña.',
          Accept: 'Guarda la secuencia. El gesto queda desactivado hasta que lo habilites.',
        },
      },
      practice: {
        title: 'Practica con una ventana de prueba',
        alt: 'En Practice, la mano abierta coincide con la primera seña indicada en Next stage.',
        notes: {
          'Next stage': 'Selecciona Quick minimize en Dynamics y pulsa Practice. Enciende la cámara cuando quieras empezar y sigue las indicaciones.',
          Done: 'Solo responde la ventana de prueba. Pulsa Done para volver a tus gestos.',
        },
      },
      saved: {
        title: 'Úsalo en Windows',
        alt: 'Quick minimize aparece guardado con tres etapas. La casilla On sigue sin marcar y el control está en pausa.',
        notes: {
          On: 'En Dynamics, marca la casilla On junto a Quick minimize.',
          'Turn on hand control': 'Activa el control por gestos, selecciona la ventana que quieres minimizar y haz las tres señas en orden.',
        },
      },
    },
  },
};
