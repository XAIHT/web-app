// Private remote data must not survive a change of website identity.
export function isRcPrivateQuery(query: { queryKey: readonly unknown[] }): boolean {
  const path = Array.isArray(query.queryKey[0]) ? query.queryKey[0] : query.queryKey;
  return path[0] === 'rc' || path[0] === 'rcCommands' || path[0] === 'rcApprovedAccounts'
    || (path[0] === 'rcAccess' && path[1] === 'members');
}
