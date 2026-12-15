import { editions, type Lang } from './editions';

export type NoticeItem = string | { text: string; href: string; label: string };

export interface AnalyticsCopy {
  banner: {
    label: string;
    title: string;
    body: string;
    accept: string;
    decline: string;
    privacy: string;
    keep: string;
    current: { granted: string; denied: string };
  };
  footer: { cookies: string; privacy: string };
  notice: {
    title: string;
    intro: string;
    sections: { heading: string; items: NoticeItem[] }[];
    updated: string;
    close: string;
  };
}

const GOOGLE_PARTNER_SITES = 'https://policies.google.com/technologies/partner-sites';

export const analyticsCopy: Record<Lang, AnalyticsCopy> = {
  en: {
    banner: {
      label: 'Analytics choice',
      title: 'Can we measure your visit?',
      body: 'With your permission, Google Analytics counts page visits, where visitors come from and download clicks. We never send your name or email, and nothing is measured if you decline.',
      accept: 'Accept',
      decline: 'Decline',
      privacy: 'Privacy notice',
      keep: 'Keep my choice',
      current: {
        granted: 'Right now you accept analytics.',
        denied: 'Right now you decline analytics.',
      },
    },
    footer: { cookies: 'Cookie settings', privacy: 'Privacy' },
    notice: {
      title: 'Privacy notice',
      intro: 'xaiht.org is run by XAIHT. This notice explains the optional Google Analytics measurement and the server records of this website.',
      sections: [
        {
          heading: 'What is measured, only after you accept',
          items: [
            'The pages you visit and how long they stay open.',
            'Your approximate location (country and city), which Google estimates from your connection.',
            'Your type of device, browser and screen size.',
            'The website or search that brought you here.',
            'Clicks on download buttons and on links to GitHub.',
            'The language you use on this website.',
          ],
        },
        {
          heading: 'What is never sent',
          items: [
            'Your name, email address or Google sign-in.',
            'Advertising or personalisation data: Google signals and advertising features are turned off.',
          ],
        },
        {
          heading: 'Cookies',
          items: [
            'Google Analytics stores two cookies, _ga and _ga_<ID>, for up to 13 months.',
            'Your choice is remembered in this browser for 13 months.',
            'If you decline, Google Analytics is not loaded and no analytics cookie is set.',
            'The sign-in cookie of Tlamatini-RC is separate and only keeps you signed in.',
          ],
        },
        {
          heading: 'Where the data goes',
          items: [
            {
              text: 'Google processes this data, possibly in other countries including the United States.',
              href: GOOGLE_PARTNER_SITES,
              label: 'How Google uses data from sites that use its services',
            },
            'Reports are kept for the period chosen in Google Analytics, at most 14 months.',
          ],
        },
        {
          heading: 'Server records',
          items: [
            'Like every web server, ours writes one line for each request: the internet address (IP), the time, the page asked for, the answer and the browser name. This happens whether or not you accept analytics.',
            'These records are kept for 14 days and only the site administrator can read them. They are used to count visits and to keep the site secure.',
            'They are not shared with Google or with anyone else.',
          ],
        },
        {
          heading: 'Your choice',
          items: [
            'Change it at any time with Cookie settings at the bottom of the page. Declining deletes the analytics cookies.',
            'If your browser sends Global Privacy Control, analytics stays off.',
            { text: 'Questions about this notice:', href: editions.en.issuesUrl, label: 'open an issue on GitHub' },
          ],
        },
      ],
      updated: 'Last updated: 14 December 2026',
      close: 'Close',
    },
  },
  es: {
    banner: {
      label: 'Elección de analítica',
      title: '¿Podemos medir tu visita?',
      body: 'Con tu permiso, Google Analytics cuenta las visitas a las páginas, de dónde vienen los visitantes y los clics de descarga. Nunca enviamos tu nombre ni tu correo, y si rechazas no se mide nada.',
      accept: 'Aceptar',
      decline: 'Rechazar',
      privacy: 'Aviso de privacidad',
      keep: 'Mantener mi elección',
      current: {
        granted: 'Ahora mismo aceptas la analítica.',
        denied: 'Ahora mismo rechazas la analítica.',
      },
    },
    footer: { cookies: 'Configuración de cookies', privacy: 'Privacidad' },
    notice: {
      title: 'Aviso de privacidad',
      intro: 'xaiht.org es operado por XAIHT. Este aviso explica la medición opcional con Google Analytics y los registros del servidor de este sitio web.',
      sections: [
        {
          heading: 'Qué se mide, solo si aceptas',
          items: [
            'Las páginas que visitas y cuánto tiempo permanecen abiertas.',
            'Tu ubicación aproximada (país y ciudad), que Google estima a partir de tu conexión.',
            'Tu tipo de dispositivo, navegador y tamaño de pantalla.',
            'El sitio web o la búsqueda que te trajo aquí.',
            'Los clics en los botones de descarga y en los enlaces a GitHub.',
            'El idioma que usas en este sitio web.',
          ],
        },
        {
          heading: 'Qué nunca se envía',
          items: [
            'Tu nombre, tu correo electrónico ni tu inicio de sesión de Google.',
            'Datos de publicidad o personalización: las señales de Google y las funciones publicitarias están desactivadas.',
          ],
        },
        {
          heading: 'Cookies',
          items: [
            'Google Analytics guarda dos cookies, _ga y _ga_<ID>, durante un máximo de 13 meses.',
            'Tu elección se recuerda en este navegador durante 13 meses.',
            'Si rechazas, Google Analytics no se carga y no se crea ninguna cookie de analítica.',
            'La cookie de inicio de sesión de Tlamatini-RC es independiente y solo mantiene tu sesión abierta.',
          ],
        },
        {
          heading: 'Adónde van los datos',
          items: [
            {
              text: 'Google procesa estos datos, posiblemente en otros países, incluidos los Estados Unidos.',
              href: GOOGLE_PARTNER_SITES,
              label: 'Cómo usa Google los datos de los sitios que usan sus servicios',
            },
            'Los informes se conservan durante el periodo elegido en Google Analytics, como máximo 14 meses.',
          ],
        },
        {
          heading: 'Registros del servidor',
          items: [
            'Como todo servidor web, el nuestro escribe una línea por cada solicitud: la dirección de internet (IP), la hora, la página solicitada, la respuesta y el nombre del navegador. Esto ocurre aceptes o no la analítica.',
            'Estos registros se conservan 14 días y solo el administrador del sitio puede leerlos. Se usan para contar las visitas y mantener seguro el sitio.',
            'No se comparten con Google ni con nadie más.',
          ],
        },
        {
          heading: 'Tu elección',
          items: [
            'Cámbiala cuando quieras con Configuración de cookies al final de la página. Si rechazas, se borran las cookies de analítica.',
            'Si tu navegador envía Global Privacy Control, la analítica permanece desactivada.',
            { text: 'Preguntas sobre este aviso:', href: editions.es.issuesUrl, label: 'abre un reporte en GitHub' },
          ],
        },
      ],
      updated: 'Última actualización: 14 de diciembre de 2026',
      close: 'Cerrar',
    },
  },
};
