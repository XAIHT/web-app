import { editions, type Lang } from './editions';
import { tlachihuaniCopy } from './tlachihuani';
import { tutorCopy } from './tutor';

// Every page address of the site. The server answers each of them with the app
// shell for every client, so a chat app can build a link preview.
export const sitePages = [
  '/', '/tlamatini', '/tlachihuani', '/launch', '/login', '/tlamatini-rc', '/guide', '/stats', '/visits',
] as const;
export type SitePage = (typeof sitePages)[number];

/** The page behind an address. Letter case and a trailing slash do not matter, as in the router. */
export function sitePageFor(pathname: string): SitePage | undefined {
  let address = pathname.toLowerCase();
  while (address.length > 1 && address.endsWith('/')) address = address.slice(0, -1);
  return sitePages.find(page => page === address);
}

/** The tab title and description of a page. The browser and link previews show the same text. */
export function pageMeta(pathname: string, lang: Lang): { title: string; description: string } {
  if (sitePageFor(pathname) === '/tlachihuani') {
    return {
      title: `XAIHT | Tlachihuani | ${tlachihuaniCopy[lang].label}`,
      description: tlachihuaniCopy[lang].intro,
    };
  }
  if (sitePageFor(pathname) === '/guide') {
    return { title: `XAIHT | ${tutorCopy[lang].title}`, description: tutorCopy[lang].description };
  }
  return {
    title: `XAIHT | Tlamatini | ${editions[lang].label}`,
    description: lang === 'es'
      ? `Tlamatini ${editions.es.tag} en español. Compila y verifica firmware para STM32 y ESP32, controla Unreal Engine y Blender o conversa con ella en el Modo de voz.`
      : `Tlamatini ${editions.en.tag} in English. Build and verify STM32 and ESP32 firmware, control Unreal Engine and Blender, or talk with her in Voice Mode.`,
  };
}
