// Phone tutor — Angela López Mendoza · XAIHT
//
// One drawing per step. Yellow marks the exact place to press in the real
// window; the rest stays dim. The words on the buttons are the words XT and
// Tlamatini show.
import type { ReactNode } from 'react';
import type { Lang } from '@/i18n/editions';
import { tutorCopy } from '@/i18n/tutor';
import type { TutorStep } from '@/lib/tutor';
import TutorMoon from './TutorMoon';

function Here({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return <span className={`tp-here${wide ? ' tp-wide' : ''}`}>{children}
    <svg className="tp-cursor" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2l15 11.5-6.6.9 3.8 7-3.2 1.6-3.6-7.1L4 20z" fill="#fff" stroke="#111" strokeWidth="1.6" strokeLinejoin="round" /></svg>
  </span>;
}
const Dim = ({ children }: { children: ReactNode }) => <span className="tp-button">{children}</span>;

function Window({ title, children }: { title: string; children: ReactNode }) {
  return <div className="tp-window"><div className="tp-title"><span className="tp-xt">XT</span>{title}</div><div className="tp-body">{children}</div></div>;
}
function Services({ tab, children }: { tab: 'runtime' | 'link' | 'to-runtime' | 'to-link'; children?: ReactNode }) {
  const onLink = tab === 'link' || tab === 'to-runtime';
  return <Window title="Services">
    <div className="tp-tabs">
      {tab === 'to-runtime' ? <Here>Runtime</Here> : <span className={onLink ? 'tp-tab' : 'tp-tab tp-on'}>Runtime</span>}
      <span className="tp-tab">Access</span>
      {tab === 'to-link' ? <Here>xaiht.org</Here> : <span className={onLink ? 'tp-tab tp-on' : 'tp-tab'}>xaiht.org</span>}
    </div>
    {children ?? <><div className="tp-line" /><div className="tp-line" /><div className="tp-line" /></>}
  </Window>;
}

function Pc({ children }: { children?: ReactNode }) {
  return <div className="tp-pc"><div className="tp-screen">{children}</div><div className="tp-base" /></div>;
}
function Phone({ children }: { children?: ReactNode }) {
  return <div className="tp-phone">{children}</div>;
}

export default function TutorPicture({ step, lang }: { step: TutorStep; lang: Lang }) {
  const words = tutorCopy[lang].pictures;
  switch (step) {
    case 'xt': return <div className="tp-desk">
      <div className="tp-menu"><span>Remote-Controller…</span><span>Flow Pills…</span><Here wide>Show panel</Here><span>Start Services</span><span>Stop Services</span></div>
      <div className="tp-taskbar"><span>^</span><Here><b>XT</b></Here><span>{words.tray}</span></div>
    </div>;
    case 'services': return <Window title="Service overview">
      <div className="tp-right"><Here>Services…</Here></div><div className="tp-line" /><div className="tp-line tp-short" />
      <div className="tp-row"><Dim>Start</Dim><Dim>Stop</Dim><Dim>Restart</Dim></div>
    </Window>;
    case 'runtime': return <Services tab="to-runtime" />;
    case 'server': return <Services tab="runtime">
      <div className="tp-line" /><div className="tp-row tp-service"><span>Remote-Controller</span><Here>Start</Here><Dim>Stop</Dim></div><div className="tp-line" />
    </Services>;
    case 'account': return <div className="tp-window tp-web"><div className="tp-title">Tlamatini</div><div className="tp-body">
      <small>{words.password}</small><Here wide>••••••••</Here><Here wide>{words.enable}</Here></div></div>;
    case 'link': return <Services tab="to-link" />;
    case 'connect': return <Services tab="link">
      <span>xaiht.org link</span><div className="tp-row"><Here>Connect…</Here><Dim>Accounts…</Dim><Dim>Disconnect</Dim></div>
    </Services>;
    case 'paste': return <Window title="Connect to xaiht.org">
      <small>Website</small><div className="tp-field">https://xaiht.org</div>
      <small>Computer key</small><Here wide>xrc_… &nbsp;<kbd>Ctrl</kbd> + <kbd>V</kbd></Here>
      <div className="tp-right"><Here>Connect</Here></div>
    </Window>;
    case 'accounts': return <Services tab="link">
      <span>xaiht.org link · <b className="tp-green">Online</b></span><div className="tp-row"><Dim>Connect…</Dim><Here>Accounts…</Here><Dim>Disconnect</Dim></div>
    </Services>;
    case 'tick': return <Window title="Choose remote accounts">
      <div className="tp-choice"><i />{words.sleeping}</div><Here wide><i className="tp-ticked">✓</i>{words.you}</Here>
      <div className="tp-right"><Here>Save account access</Here></div>
    </Window>;
    case 'key': return <div className="tp-big">🔑</div>;
    case 'copy': return <div className="tp-big">🔑 → 📋</div>;
    case 'programs': return <div className="tp-pair"><img src="/images/tlamatini/torso-tlamatini.webp" alt="" /><img src="/images/tlachihuani/xt.webp" alt="" /></div>;
    case 'open': return <Pc><b>Tlamatini</b></Pc>;
    case 'wake': return <Pc><span className="tp-power">⏻</span></Pc>;
    case 'pc': return <div className="tp-pair"><Phone>✕</Phone><Pc><b>xaiht.org</b></Pc></div>;
    case 'done': return <div className="tp-pair"><Pc><TutorMoon lit={1} size={54} /></Pc><span className="tp-wire">•••</span><Phone><TutorMoon lit={1} size={40} /></Phone></div>;
    case 'checking': case 'silent': return <div className="tp-pair"><Pc /><span className="tp-wire tp-moving">•••</span><TutorMoon lit={0.6} size={64} /></div>;
  }
}
