// Tlamatini-RC — Angela López Mendoza · XAIHT
//
// A memory copy of the allowlist store, for vitest and the local check harness
// only. Production code never imports this file.
import { RC_TERMS_VERSION } from "@contracts/rc";
import type { RcAccess, RcAccessStore, RcAccount } from "./access";
import { RcAccessError } from "./access";

export type MemoryRcAccessStore = RcAccessStore & {
  // Stands in for a row of the users table.
  putAccount(account: RcAccount): void;
};

export function createMemoryRcAccessStore(): MemoryRcAccessStore {
  const rows: RcAccess[] = [];
  const people = new Map<number, RcAccount>();
  let next = 1;
  const copy = (row: RcAccess | undefined) => (row ? { ...row } : undefined);
  return {
    putAccount(account) {
      people.set(account.id, { ...account });
    },
    async list() {
      return rows.map((row) => ({ ...row }));
    },
    async get(id) {
      return copy(rows.find((row) => row.id === id));
    },
    async findByUser(userId) {
      return copy(rows.find((row) => row.userId === userId));
    },
    async add(email, note, addedBy, at) {
      if (rows.some((row) => row.email === email)) throw new RcAccessError("duplicate", "That email is already on the list.");
      const row: RcAccess = {
        id: next++, email, status: "active", note, addedBy, userId: null, termsVersion: null, consentedAt: null,
        createdAt: at, updatedAt: at,
      };
      rows.push(row);
      return { ...row };
    },
    async update(id, changes, at) {
      const row = rows.find((r) => r.id === id);
      if (!row) return undefined;
      if (changes.status !== undefined) row.status = changes.status;
      if (changes.note !== undefined) row.note = changes.note;
      row.updatedAt = at;
      return { ...row };
    },
    async remove(id) {
      const index = rows.findIndex((row) => row.id === id);
      if (index < 0) return false;
      rows.splice(index, 1);
      return true;
    },
    async claim(id, userId, at) {
      const row = rows.find((r) => r.id === id);
      if (!row) return false;
      if (row.userId === null) {
        row.userId = userId;
        row.updatedAt = at;
      }
      return row.userId === userId;
    },
    async consent(id, termsVersion, at) {
      const row = rows.find((r) => r.id === id);
      if (!row) return;
      row.termsVersion = termsVersion;
      row.consentedAt = at;
      row.updatedAt = at;
    },
    async account(userId) {
      const account = people.get(userId);
      return account ? { ...account } : undefined;
    },
    async accounts(ids) {
      return ids.flatMap((id) => {
        const account = people.get(id);
        return account ? [{ ...account }] : [];
      });
    },
  };
}

// Makes an account an invited member, as if the administrator had added its
// email, it had signed in, and (unless consent is false) it had accepted the
// current terms. Test addresses use a reserved domain, never a real person's.
export async function admitMember(
  store: MemoryRcAccessStore,
  account: RcAccount,
  options: { email?: string; consent?: boolean; at?: Date } = {},
): Promise<RcAccess> {
  const at = options.at ?? new Date();
  const email = options.email ?? account.email ?? `member-${account.id}@example.test`;
  store.putAccount({ ...account, email });
  const row = await store.add(email, null, null, at);
  await store.claim(row.id, account.id, at);
  if (options.consent !== false) await store.consent(row.id, RC_TERMS_VERSION, at);
  const admitted = await store.get(row.id);
  if (!admitted) throw new Error("The test invitation could not be read back.");
  return admitted;
}
