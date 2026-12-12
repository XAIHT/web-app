import { describe, expect, it } from 'vitest';
import { translations } from '@/i18n/translations';
import { localizePath } from '@/i18n/editions';
import { migrationGuidance, presentAgents } from './kyber';

describe('Kyber file protection', () => {
  it.each(['en', 'es'] as const)('features each agent once with its own %s description', lang => {
    const catalog = translations[lang].tlamatini.agents;
    // New names or a reordered family must never change the six selected tools.
    const { featured, groups } = presentAgents({
      ...catalog, groups: catalog.groups.map(g => ({ ...g, agents: [...g.agents].reverse() })),
    });
    expect(featured.map(pair => [pair.task, ...pair.agents.map(a => a.name)])).toEqual([
      ['keys', 'KyberKeyGen', 'KyberCertIssuer'],
      ['encryption', 'KyberEncryptor', 'KyberDecryptor'],
      ['signatures', 'KyberSigner', 'KyberVerifSign'],
    ]);
    const ordinary = groups.flatMap(group => group.agents);
    const displayed = [...featured.flatMap(pair => pair.agents), ...ordinary];
    expect(ordinary).toHaveLength(87);
    expect(new Set(displayed.map(agent => agent.name)).size).toBe(93);
    expect(displayed).toEqual(expect.arrayContaining(catalog.groups.flatMap(group => group.agents)));
    const legacy = groups.find(group => group.category === catalog.kyber.legacy);
    expect(legacy?.agents.map(a => a.name).sort()).toEqual(['Kyber-Cipher', 'Kyber-DeCipher', 'LegacyBufferKeys']);
    expect(localizePath('/tlamatini#kyber', lang)).toBe(`/tlamatini?lang=${lang}#kyber`);
    expect(catalog.kyber.NSA).toMatch(/U\.S\. national security systems|seguridad nacional de EE\. UU\./);
    expect(catalog.kyber.NIST).toMatch(/high-risk|alto riesgo/);
  });

  it('links directly to both December migration statements', () => {
    expect(migrationGuidance.NSA).toMatch(/^https:\/\/www\.nsa\.gov\/.*\/4662430\//);
    expect(migrationGuidance.NIST).toMatch(/^https:\/\/www\.nist\.gov\/pqc\/nist-statement-implications-/);
  });
});
