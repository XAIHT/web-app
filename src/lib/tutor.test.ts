// Phone tutor — Angela López Mendoza · XAIHT
import { describe, expect, it } from 'vitest';
import { tutorCopy } from '@/i18n/tutor';
import { noMarks, oldPcs, readAnswer, tutorStage, tutorStep, tutorSteps, type Marks, type TutorPc, type TutorState } from './tutor';

const now = Date.UTC(2026, 11, 28);
const pc = (change: Partial<TutorPc> = {}): TutorPc => ({
  id: 1, name: 'My PC', hostName: 'ANGELA-LAPTOP', online: true, everConnected: true, accessRevoked: false, lastSeenAt: new Date(now), ...change,
});
const state = (change: Partial<Omit<TutorState, 'marks'>> & { marks?: Partial<Marks> } = {}): TutorState => ({
  phone: false, pcs: [], hasKey: false, answer: 'asking', ...change, marks: { ...noMarks, ...change.marks },
});
const ready = { programs: true, server: true, account: true };
const services = { panel: true, services: true };

describe('the next thing to do', () => {
  it('walks a new person from the programs to the key', () => {
    expect(tutorStep(state())).toBe('programs');
    expect(tutorStep(state({ marks: { programs: true } }))).toBe('xt');
    expect(tutorStep(state({ marks: { programs: true, panel: true } }))).toBe('services');
    expect(tutorStep(state({ marks: { programs: true, ...services } }))).toBe('server');
    expect(tutorStep(state({ marks: { programs: true, server: true } }))).toBe('account');
    expect(tutorStep(state({ marks: ready }))).toBe('key');
  });
  it('copies the key, then opens the place to paste it', () => {
    const waiting = [pc({ online: false, everConnected: false, lastSeenAt: null })];
    expect(tutorStep(state({ pcs: waiting, hasKey: true, marks: ready }))).toBe('copy');
    expect(tutorStep(state({ pcs: waiting, hasKey: true, marks: { ...ready, copied: true } }))).toBe('xt');
    expect(tutorStep(state({ pcs: waiting, hasKey: true, marks: { ...ready, ...services, copied: true } }))).toBe('link');
    expect(tutorStep(state({ pcs: waiting, hasKey: true, marks: { ...ready, ...services, copied: true, link: true } }))).toBe('connect');
    expect(tutorStep(state({ pcs: waiting, hasKey: true, marks: { ...ready, ...services, copied: true, link: true, connect: true } }))).toBe('paste');
  });
  it('follows what the connected PC answers', () => {
    const marks = { ...ready, ...services, link: true };
    expect(tutorStep(state({ pcs: [pc()], marks }))).toBe('checking');
    expect(tutorStep(state({ pcs: [pc()], marks, answer: 'silent' }))).toBe('silent');
    expect(tutorStep(state({ pcs: [pc()], marks, answer: 'none' }))).toBe('accounts');
    expect(tutorStep(state({ pcs: [pc()], marks: { ...marks, accounts: true }, answer: 'none' }))).toBe('tick');
    expect(tutorStep(state({ pcs: [pc()], marks: { ...marks, accounts: true, empty: true }, answer: 'none' }))).toBe('account');
    expect(tutorStep(state({ pcs: [pc()], marks, answer: 'server-off' }))).toBe('runtime');
    expect(tutorStep(state({ pcs: [pc()], marks: { ...marks, link: false }, answer: 'server-off' }))).toBe('server');
    expect(tutorStep(state({ pcs: [pc()], marks, answer: 'sleeping' }))).toBe('open');
    expect(tutorStep(state({ pcs: [pc()], answer: 'ready' }))).toBe('done');
  });
  it('asks to wake a known PC and lets the person connect another one', () => {
    const asleep = [pc({ online: false })];
    expect(tutorStep(state({ pcs: asleep }))).toBe('wake');
    expect(tutorStep(state({ pcs: asleep, marks: { another: true } }))).toBe('programs');
  });
  it('never sends a phone into the windows of a PC', () => {
    for (const answer of ['asking', 'silent', 'server-off', 'none', 'sleeping', 'ready'] as const) for (const pcs of [[], [pc()], [pc({ online: false })]]) {
      expect(['pc', 'wake', 'checking', 'open', 'done']).toContain(tutorStep(state({ phone: true, pcs, answer })));
    }
    expect(tutorStep(state({ phone: true, pcs: [pc()], answer: 'ready' }))).toBe('done');
  });
  it('keeps the moon between the first and the last part', () => {
    expect(tutorStage(state())).toBe(0);
    expect(tutorStage(state({ marks: ready }))).toBe(2);
    expect(tutorStage(state({ pcs: [pc()], answer: 'none' }))).toBe(3);
    expect(tutorStage(state({ pcs: [pc()], answer: 'ready' }))).toBe(4);
  });
});

describe('what the PC answers', () => {
  it('reads the accounts without trusting their shape', () => {
    expect(readAnswer({ accounts: [{ application_state: 'offline' }, { application_state: 'ready' }] })).toBe('ready');
    expect(readAnswer({ accounts: [{ application_state: 'offline' }] })).toBe('sleeping');
    for (const other of [null, 'x', {}, { accounts: [] }, { accounts: 'x' }]) expect(readAnswer(other)).toBe('none');
  });
});

describe('old PCs', () => {
  const week = 7 * 24 * 60 * 60 * 1000;
  it('never offers the live PC, a PC that is only asleep or the key being pasted', () => {
    expect(oldPcs([pc(), pc({ id: 2, hostName: 'OFFICE', online: false, lastSeenAt: new Date(now - week + 1000) })], now)).toEqual([]);
    expect(oldPcs([pc({ id: 3, online: false, everConnected: false, lastSeenAt: null })], now, 3)).toEqual([]);
  });
  it('offers replaced, revoked, unused and abandoned ones', () => {
    const list = [pc(), pc({ id: 2, online: false, hostName: 'angela-laptop' }), pc({ id: 3, accessRevoked: true }),
      pc({ id: 4, online: false, everConnected: false, lastSeenAt: null }), pc({ id: 5, online: false, hostName: 'OFFICE', lastSeenAt: new Date(now - week - 1000) })];
    expect(oldPcs(list, now).map(item => item.id)).toEqual([2, 3, 4, 5]);
  });
});

describe('the words', () => {
  it('gives every step short words in both languages', () => {
    for (const lang of ['en', 'es'] as const) for (const step of tutorSteps) {
      expect(tutorCopy[lang].steps[step].say.length, `${lang} ${step}`).toBeLessThanOrEqual(95);
      expect(`${tutorCopy[lang].steps[step].say} ${tutorCopy[lang].steps[step].help ?? ''}`, `${lang} ${step}`).not.toMatch(/\b(server|servidor|service|servicio|relay|binding|port|puerto|token)\b/i);
    }
  });
});
