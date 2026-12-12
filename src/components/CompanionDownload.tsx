import { useId } from 'react';
import Link from '@/components/LocalizedLink';
import { useLanguage } from '@/i18n/context';

const copy = {
  en: {
    label: 'Optional Windows companion · English interface',
    title: 'Add Tlachihuani to your Tlamatini setup.',
    description: 'Create gestures with HandGI, connect your phone, keep downloads running and launch Flow Pills from XT. Tlachihuani installs separately and requires administrator permission for Windows services.',
    action: 'Explore Tlachihuani',
  },
  es: {
    label: 'Complemento opcional para Windows · Interfaz solo en inglés',
    title: 'Agrega Tlachihuani a tu instalación de Tlamatini.',
    description: 'Crea gestos con HandGI, conecta tu celular, mantén las descargas activas y ejecuta Flow Pills desde XT. Tlachihuani se instala por separado y requiere permiso de administrador para los servicios de Windows.',
    action: 'Conoce Tlachihuani',
  },
};

export default function CompanionDownload() {
  const { lang } = useLanguage();
  const c = copy[lang];
  const heading = useId();
  return (
    <aside aria-labelledby={heading} className="companion-download my-8 max-w-3xl mx-auto rounded-lg border border-[#34534b] bg-[#101b18] p-6 text-left">
      <div className="flex items-start gap-4">
        <img src="/images/tlachihuani/xt.webp" width="44" height="44" alt="" loading="lazy" decoding="async" className="shrink-0" />
        <div className="min-w-0">
          <p className="text-sm text-[#7ddfcf] mb-2">{c.label}</p>
          <h3 id={heading} className="text-lg font-semibold text-[#f0f0f0]">{c.title}</h3>
          <p className="text-base leading-relaxed text-[#b8c1bc] mt-3 mb-5">{c.description}</p>
          <Link to="/tlachihuani" className="xaiht-btn xaiht-btn-outline">{c.action}</Link>
        </div>
      </div>
    </aside>
  );
}
