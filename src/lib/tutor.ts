// Phone tutor — Angela López Mendoza · XAIHT
//
// Decides the ONE thing a signed-in person has to do next to use Tlamatini from
// a phone. The website sees most of it by itself: whether the PC is connected,
// whether Remote-Controller answers and whether an account is ready. Only what
// happens inside a program on the PC is confirmed by the person (Marks).
import { object, text } from './untrusted';

export type TutorPc = {
  id: number; name: string; hostName: string | null; online: boolean; everConnected: boolean;
  accessRevoked: boolean; lastSeenAt: Date | string | null;
};

/** What the connected PC answered when the website asked for its accounts. */
export type PcAnswer = 'asking' | 'silent' | 'server-off' | 'none' | 'sleeping' | 'ready';

export type Marks = {
  /** Both programs are installed. */ programs: boolean;
  /** Remote-Controller was started. */ server: boolean;
  /** The account was enabled in Tlamatini. */ account: boolean;
  /** The key is on the clipboard. */ copied: boolean;
  /** XT windows the person has open. */ panel: boolean; services: boolean; link: boolean; connect: boolean; accounts: boolean;
  /** XT showed an empty account list. */ empty: boolean;
  /** The person wants to connect a PC other than the sleeping one. */ another: boolean;
};
export const noMarks: Marks = {
  programs: false, server: false, account: false, copied: false, panel: false, services: false,
  link: false, connect: false, accounts: false, empty: false, another: false,
};

export const tutorSteps = [
  'programs', 'xt', 'services', 'runtime', 'server', 'account', 'key', 'copy', 'link', 'connect', 'paste',
  'accounts', 'tick', 'checking', 'silent', 'open', 'wake', 'pc', 'done',
] as const;
export type TutorStep = (typeof tutorSteps)[number];

export type TutorState = { phone: boolean; pcs: readonly TutorPc[]; hasKey: boolean; answer: PcAnswer; marks: Marks };

export function livePc(pcs: readonly TutorPc[]): TutorPc | undefined {
  return pcs.find(pc => pc.online && !pc.accessRevoked);
}
const oldAfterMs = 7 * 24 * 60 * 60 * 1000;
/**
 * Connections that no longer work: replaced, never finished or unused for a
 * week. A PC that is only asleep is not old. `making` is the PC whose key is
 * being pasted right now.
 */
export function oldPcs(pcs: readonly TutorPc[], now: number, making: number | null = null): TutorPc[] {
  const live = livePc(pcs);
  return pcs.filter(pc => pc.id !== making && pc.id !== live?.id && (pc.accessRevoked || (!pc.online && (
    !pc.everConnected || !pc.lastSeenAt || now - new Date(pc.lastSeenAt).getTime() > oldAfterMs
    || (!!live?.hostName && pc.hostName?.toLowerCase() === live.hostName.toLowerCase())))));
}

export function readAnswer(result: unknown): PcAnswer {
  const accounts = object(result).accounts;
  if (!Array.isArray(accounts) || accounts.length === 0) return 'none';
  return accounts.some(account => text(object(account).application_state) === 'ready') ? 'ready' : 'sleeping';
}

export function tutorStep({ phone, pcs, hasKey, answer, marks }: TutorState): TutorStep {
  const live = livePc(pcs);
  if (live && answer === 'ready') return 'done';
  const known = pcs.some(pc => pc.everConnected && !pc.accessRevoked);
  // Every other step happens on the PC. A phone only says so and waits.
  if (phone) return live && answer === 'asking' ? 'checking' : live && answer === 'sleeping' ? 'open' : known && !live ? 'wake' : 'pc';

  // XT's windows open one inside the other: tray icon, panel, Services, tab.
  const inServices = (step: TutorStep): TutorStep => !marks.panel ? 'xt' : !marks.services ? 'services' : step;
  const inRuntime = (step: TutorStep) => inServices(marks.link ? 'runtime' : step);
  const inLink = (step: TutorStep) => inServices(marks.link ? step : 'link');

  if (live) {
    if (answer === 'asking') return 'checking';
    if (answer === 'silent') return 'silent';
    if (answer === 'server-off') return inRuntime('server');
    if (answer === 'sleeping') return 'open';
    if (marks.empty) return 'account';
    return inLink(marks.accounts ? 'tick' : 'accounts');
  }
  if (hasKey) return !marks.copied ? 'copy' : inLink(marks.connect ? 'paste' : 'connect');
  if (known && !marks.another) return 'wake';
  if (!marks.programs) return 'programs';
  if (!marks.server) return inRuntime('server');
  if (!marks.account) return 'account';
  return 'key';
}

/** Five stages for the row under the moon: programs, turn on, connect, allow, talk. */
export function tutorStage(state: TutorState): number {
  const step = tutorStep(state);
  if (step === 'done') return 4;
  if (step === 'programs' || step === 'pc') return 0;
  if (livePc(state.pcs)) return state.answer === 'server-off' || step === 'open' ? 1 : 3;
  if (step === 'wake') return 1;
  return state.hasKey || step === 'key' ? 2 : 1;
}
