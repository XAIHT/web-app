import type { Translations } from '@/i18n/translations';

type Catalog = Translations['tlamatini']['agents'];

export const migrationGuidance = {
  NSA: 'https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/NSA-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/',
  NIST: 'https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security',
};

const pairs = [
  { task: 'keys', names: ['KyberKeyGen', 'KyberCertIssuer'] },
  { task: 'encryption', names: ['KyberEncryptor', 'KyberDecryptor'] },
  { task: 'signatures', names: ['KyberSigner', 'KyberVerifSign'] },
] as const;

// Match exact names. The older Kyber-Cipher and Kyber-DeCipher work on test buffers.
export function presentAgents(catalog: Catalog) {
  const remaining = new Map(catalog.groups.flatMap(group =>
    group.agents.map(agent => [agent.name, agent] as const),
  ));
  const featured = pairs.map(({ task, names }) => ({
    task,
    agents: names.map(name => {
      const agent = remaining.get(name);
      if (!agent) throw new Error(`Missing catalog agent: ${name}`);
      remaining.delete(name);
      return agent;
    }),
  }));
  const groups = catalog.groups.map(group => ({
    category: group.agents.some(agent => agent.name === 'LegacyBufferKeys')
      ? catalog.kyber.legacy : group.category,
    agents: group.agents.filter(agent => remaining.has(agent.name)),
  }));
  return { featured, groups };
}
