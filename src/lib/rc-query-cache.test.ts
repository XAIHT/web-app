import { describe, expect, it } from 'vitest';
import { isRcPrivateQuery } from './rc-query-cache';

describe('RC identity cache isolation', () => {
  it.each([['rc', 'computers'], ['rc', 'messages'], ['rcCommands', 'recent'], ['rcCommands', 'get'], ['rcAccess', 'members']])('clears private RPC %s/%s', (router, operation) => {
    expect(isRcPrivateQuery({ queryKey: [[router, operation], { input: { computerId: 1 } }] })).toBe(true);
  });
  it('clears approved local accounts fetched outside tRPC', () => {
    expect(isRcPrivateQuery({ queryKey: ['rcApprovedAccounts', 1] })).toBe(true);
  });
  it('retains the identity probe and unrelated public data', () => {
    for (const key of [[['rcAccess', 'status']], [['auth', 'me']], ['public'], []]) {
      expect(isRcPrivateQuery({ queryKey: key })).toBe(false);
    }
  });
});
