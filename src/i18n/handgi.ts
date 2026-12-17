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
    tour: string;
    steps: Record<'ready' | 'grip' | 'spread' | 'release', { label: string; caption: string }>;
    alt: Record<'ready' | 'grip' | 'spread' | 'release' | 'reverse', string>;
    link: string;
    title: string;
    intro: string;
    pairs: string;
    grip: string;
    reverse: string;
    preset: string;
    action: string;
    left: string;
    right: string;
    start: string;
    finish: string;
    corners: Record<'grip' | 'reverse', [string, string]>;
    save: string;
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
    tagline: 'Resize a window with both hands.',
    intro: 'Frame opposite corners of the active window. Spread your hands to enlarge it, bring them closer to shrink it, or move both in the same direction to reposition it.',
    get: 'Get Tlachihuani',
    language: 'Tlachihuani and HandGI are available only in English.',
    editions: 'Tlamatini has English and Spanish editions.',
    example: 'Custom example · Right hand',
    equation: '3 signs → 1 gesture',
    capacity: 'Up to 1,000 gestures · 100 stages per gesture',
    result: 'Minimize the active window',
    photos: 'AI-generated portraits. The Windows dialogs show still images with the camera off.',
    signs: { open: 'Open hand', peace: 'Peace sign', fist: 'Closed fist' },
    guide: 'Create a one-hand shortcut',
    path: 'From the XT tray',
    privacy: 'Hand control starts paused. HandGI processes camera images on your PC and requires a camera and compatible hardware.',
    twoHands: {
      tour: 'Resize Window in four photos',
      steps: {
        ready: { label: 'Start', caption: 'Bring both hands into view. Once HandGI sees them, you have two seconds to form the corners in the default gesture.' },
        grip: { label: 'Grip', caption: 'Point your index fingers inward. Fold the other three fingers on each hand. Left thumb down, right thumb up. A lock marks each corner.' },
        spread: { label: 'Resize', caption: 'Pull the corners apart. Keep one hand still to stretch the window from just the other corner. Fixed-size dialogs can only move.' },
        release: { label: 'Release', caption: 'Open either hand. The window stays at the size and position it had when you started to let go.' },
      },
      alt: {
        ready: 'A woman holds both hands up, palms facing the camera.',
        grip: 'Her left palm faces the camera with the thumb down. The back of her right hand faces the camera with the thumb up. Both index fingers point inward.',
        spread: 'She keeps the two corner shapes and spreads her hands farther apart.',
        release: 'She opens her left hand while the right still frames the lower corner.',
        reverse: 'She holds the lower left corner with her left thumb up and the upper right with her right thumb down.',
      },
      link: 'Build a two-hand gesture',
      title: 'Give each hand a corner.',
      intro: 'New profiles include Resize Window. Open it in Gestures → Dynamics to see how each stage pairs the two hands. To create a variation, choose New gesture, select Resize window and use Add stage for each pair.',
      pairs: 'Choose which corners to hold',
      grip: 'Default grip',
      reverse: 'Other diagonal',
      preset: 'Want both diagonals in one gesture? In Dynamics, choose ⋯ → Add preset · Move and resize with both hands. It starts off.',
      action: 'Action',
      left: 'Left hand',
      right: 'Right hand',
      start: '01 · Start',
      finish: '02 · Finish',
      corners: {
        grip: ['Upper left. Palm forward, thumb down.', 'Lower right. Back of hand forward, thumb up.'],
        reverse: ['Lower left. Back of hand forward, thumb up.', 'Upper right. Palm forward, thumb down.'],
      },
      save: 'Check both locks on the finish stage. Select Accept, then Practice. When ready, switch your gesture On and select Turn on hand control.',
      credit: 'AI-generated portraits. This guide never uses your camera.',
    },
    dialogs: {
      library: {
        title: 'Start a new gesture',
        alt: 'HandGI Gestures window with sound controls above the Dynamics library and a portrait in the preview.',
        notes: {
          Statics: 'Use one sign for sound or page keys. You can teach HandGI a new sign here.',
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
    tagline: 'Cambia el tamaño de una ventana con las dos manos.',
    intro: 'Enmarca dos esquinas opuestas de la ventana activa. Separa las manos para ampliarla, acércalas para reducirla o mueve ambas en la misma dirección para desplazarla.',
    get: 'Descarga Tlachihuani',
    language: 'La interfaz de Tlachihuani y HandGI solo está en inglés.',
    editions: 'Tlamatini sí tiene ediciones en español e inglés.',
    example: 'Ejemplo personalizado · Mano derecha',
    equation: '3 señas → 1 gesto',
    capacity: 'Hasta 1,000 gestos · Hasta 100 etapas por gesto',
    result: 'Minimizar la ventana activa',
    photos: 'Retratos generados con IA. Las ventanas de Windows muestran imágenes fijas con la cámara apagada.',
    signs: { open: 'Mano abierta', peace: 'Seña de paz', fist: 'Puño cerrado' },
    guide: 'Crea un atajo con una sola mano',
    path: 'Desde el icono XT de la bandeja',
    privacy: 'El control por gestos empieza en pausa. HandGI procesa las imágenes en tu computadora y requiere cámara y hardware compatible.',
    twoHands: {
      tour: 'Resize Window en cuatro imágenes',
      steps: {
        ready: { label: 'Inicio', caption: 'Muestra ambas manos. En el gesto predeterminado, tienes dos segundos para formar las esquinas desde que HandGI detecta las dos manos.' },
        grip: { label: 'Sujeta', caption: 'Apunta los índices hacia el centro y dobla los otros tres dedos. Pulgar izquierdo hacia abajo y derecho hacia arriba. Un candado marca cada esquina.' },
        spread: { label: 'Amplía', caption: 'Separa las manos. Deja una quieta para mover solo la esquina opuesta. Los cuadros de diálogo de tamaño fijo solo se desplazan.' },
        release: { label: 'Suelta', caption: 'Abre cualquiera de las manos. La ventana conserva el tamaño y la posición que tenía cuando empezaste a soltarla.' },
      },
      alt: {
        ready: 'Una mujer levanta las dos manos con las palmas hacia la cámara.',
        grip: 'La palma izquierda mira a la cámara con el pulgar hacia abajo. Se ve el dorso de la mano derecha con el pulgar hacia arriba. Los índices apuntan al centro.',
        spread: 'Separa las manos sin perder la forma de las esquinas.',
        release: 'Abre la mano izquierda y mantiene la derecha en la esquina inferior.',
        reverse: 'El pulgar izquierdo apunta hacia arriba en la esquina inferior izquierda y el derecho hacia abajo en la superior derecha.',
      },
      link: 'Crea un gesto con las dos manos',
      title: 'Una esquina para cada mano.',
      intro: 'Los perfiles nuevos incluyen Resize Window. Ábrelo en Gestures → Dynamics para ver cómo se coordinan las dos manos en cada etapa. Para crear una variante, elige New gesture, selecciona Resize window y añade cada par con Add stage.',
      pairs: 'Elige las esquinas que quieres sujetar',
      grip: 'Gesto inicial',
      reverse: 'Otra diagonal',
      preset: '¿Quieres usar ambas diagonales con el mismo gesto? En Dynamics, elige ⋯ → Add preset · Move and resize with both hands. El gesto empieza desactivado.',
      action: 'Acción',
      left: 'Mano izquierda',
      right: 'Mano derecha',
      start: '01 · Inicio',
      finish: '02 · Final',
      corners: {
        grip: ['Superior izquierda. Palma hacia la cámara, pulgar abajo.', 'Inferior derecha. Dorso hacia la cámara, pulgar arriba.'],
        reverse: ['Inferior izquierda. Dorso hacia la cámara, pulgar arriba.', 'Superior derecha. Palma hacia la cámara, pulgar abajo.'],
      },
      save: 'Marca los dos bloqueos en la etapa final. Guarda con Accept y ensaya con Practice. Para usar el gesto, marca On y pulsa Turn on hand control.',
      credit: 'Retratos generados con IA. Esta guía no usa tu cámara.',
    },
    dialogs: {
      library: {
        title: 'Crea un gesto nuevo',
        alt: 'Ventana Gestures de HandGI con los controles de sonido, la biblioteca Dynamics y un retrato en la vista de cámara.',
        notes: {
          Statics: 'Controla el sonido o cambia de página con una sola seña. Aquí puedes enseñarle una seña nueva a HandGI.',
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
