// Hosted RC onboarding — Angela López Mendoza · XAIHT
import { useLanguage } from '@/i18n/context';
import { tlachihuaniRelease } from '@/lib/tlachihuani-release';

export default function RcSetupGuide() {
  const { lang } = useLanguage();
  const es = lang === 'es';
  const steps = es ? [
    ['Prepara tu computadora', `Instala Tlachihuani ${tlachihuaniRelease.version} y Tlamatini English o Tlamatini-Spanish. Abre XT desde Inicio y abre Tlamatini desde su acceso directo; inicia sesión con tu cuenta local.`],
    ['Activa Remote-Controller', 'En XT, abre Services → Remote-Controller y selecciona Start server. En Tlamatini, abre Paneles → Tlachihuani · Remote-Controller y autoriza tu cuenta local si aún no está vinculada.'],
    ['Conecta esta computadora', 'Agrega un nombre aquí. Copia la clave que aparece una sola vez y pégala en XT → Services → xaiht.org → Connect. Usa https://xaiht.org como sitio. La clave es privada y pertenece a tu cuenta.'],
    ['Elige quién puede responder', 'En XT → Services → xaiht.org → Accounts, marca solamente tu cuenta local que aparezca lista y guarda. Regresa aquí desde tu celular, elige la computadora y la cuenta, y envía tu instrucción.'],
  ] : [
    ['Prepare your computer', `Install Tlachihuani ${tlachihuaniRelease.version} and Tlamatini English or Tlamatini-Spanish. Open XT from Start and Tlamatini from its shortcut, then sign in to your local account.`],
    ['Start Remote-Controller', 'In XT, open Services → Remote-Controller and choose Start server. In Tlamatini, open Panels → Tlachihuani · Remote-Controller and authorize your local account if it is not linked yet.'],
    ['Connect this computer', 'Add its name here. Copy the key shown once and paste it into XT → Services → xaiht.org → Connect. Use https://xaiht.org as the website. Keep this connection key private; it belongs to your account.'],
    ['Choose who can answer', 'In XT → Services → xaiht.org → Accounts, select only your ready local account and save. Return here on your phone, choose the computer and account, and send your prompt.'],
  ];
  return <details className="mb-6 rounded-lg border border-[#333] bg-[#111] p-5" data-testid="rc-setup">
    <summary className="cursor-pointer font-semibold text-[#c9a96e]">{es ? 'Conectar mi computadora · guía rápida' : 'Connect my computer · quick guide'}</summary>
    <ol className="mt-5 grid gap-5 md:grid-cols-2">
      {steps.map(([title, text], index) => <li key={title} className="min-w-0">
        <h3 className="font-medium">{index + 1}. {title}</h3><p className="mt-1 text-sm leading-relaxed text-[#bbb]">{text}</p>
      </li>)}
    </ol>
    <p className="mt-5 border-t border-[#333] pt-4 text-sm text-[#999]">{es
      ? 'Mantén la computadora encendida, con conexión a internet y Tlamatini abierta. El sitio transmite las instrucciones y respuestas por HTTPS; aún no ofrece cifrado de extremo a extremo. No se abren puertos en tu router.'
      : 'Keep your computer awake, online, and Tlamatini open. The website carries prompts and answers over HTTPS; this connection is not yet end-to-end encrypted. No router ports need to be opened.'}</p>
  </details>;
}
