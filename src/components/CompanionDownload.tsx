import { useId } from 'react';
import Link from '@/components/LocalizedLink';
import { useLanguage } from '@/i18n/context';

const copy = {
  en: {
    label: 'Optional Windows companion',
    title: 'Add Tlachihuani to your Tlamatini setup.',
    description: 'Phone access, background downloads, Flow Pills and XT service controls. Installed separately; administrator permission is required for its Windows services.',
    action: 'Explore Tlachihuani',
  },
  es: {
    label: 'Complemento opcional para Windows',
    title: 'Agrega Tlachihuani a tu instalación de Tlamatini.',
    description: 'Acceso desde el celular, descargas en segundo plano, Flow Pills y control de servicios desde XT. Se instala por separado; sus servicios de Windows requieren permiso de administrador.',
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
