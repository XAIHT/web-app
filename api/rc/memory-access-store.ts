// Test/local-preview store. Production never imports this module.
import type { RcAccessMember } from "../../db/schema";
import { memberLimit, normalizeEmail, RcAccessError, type AccessUser, type RcAccessStore } from "./access-store";

export function createMemoryRcAccessStore(knownUsers: AccessUser[] = [], approvedUsers: number[] = []): RcAccessStore {
  const users = new Map(knownUsers.map(user => [user.id, { ...user }]));
  const members: RcAccessMember[] = [];
  const computers = new Map<number, number>();
  let next = 1;
  function add(email: string, userId: number | null = null): RcAccessMember {
    const now = new Date();
    const row: RcAccessMember = { id: next++, email: normalizeEmail(email), userId,
      name: userId === null ? null : users.get(userId)?.name ?? null, status: "pending", revision: 0,
      requestedAt: null, decidedBy: null, createdAt: now, updatedAt: now };
    members.push(row);
    return row;
  }
  function capacity(current?: RcAccessMember) {
    if (current?.status !== "approved" && members.filter(member => member.status === "approved" &&
        (member.userId === null || users.get(member.userId)?.role !== "admin")).length >= memberLimit())
      throw new RcAccessError("capacity", "The approved-member limit has been reached.");
  }
  for (const id of approvedUsers) { const user = users.get(id); if (user) add(user.email ?? `qa-${id}@example.test`, id).status = "approved"; }
  return {
    async member(userId) { const row = members.find(member => member.userId === userId); return row && { ...row }; },
    async userAccess(userId) {
      const user = users.get(userId); const row = members.find(member => member.userId === userId);
      return { status: !user ? "revoked" : user.role === "admin" ? "approved" : row?.status ?? "pending",
        revision: row?.revision ?? 0, owner: { email: row?.email ?? null, name: row?.name ?? user?.name ?? null } };
    },
    async list() { return members.filter(row => row.userId === null || users.get(row.userId)?.role !== "admin")
      .map(row => ({ ...row })).sort((a, b) => a.email.localeCompare(b.email)); },
    async verifiedLogin(user, authoritativeEmail) {
      if (!user.email) throw new RcAccessError("sign_in", "A verified Google email is required.");
      users.set(user.id, { ...user });
      const email = normalizeEmail(user.email);
      const bound = members.find(row => row.userId === user.id);
      const byEmail = members.find(row => row.email === email);
      if (byEmail?.userId != null && byEmail.userId !== user.id)
        throw new RcAccessError("identity_conflict", "This invitation is already bound to a different Google account.");
      if (bound) { bound.name = user.name; if (!byEmail || byEmail.id === bound.id) bound.email = email; bound.updatedAt = new Date(); }
      else if (byEmail) { byEmail.userId = user.id; byEmail.name = user.name; byEmail.updatedAt = new Date(); if (!authoritativeEmail && byEmail.status === "approved") byEmail.status = "pending"; }
      else add(email, user.id);
    },
    async request(userId) {
      const row = members.find(member => member.userId === userId);
      if (!row) throw new RcAccessError("sign_in", "Sign out and sign in with Google again to verify your email before requesting access.");
      row.requestedAt = row.updatedAt = new Date(); return { ...row };
    },
    async invite(email, actorId) {
      const normalized = normalizeEmail(email);
      let row = members.find(member => member.email === normalized);
      if (row?.userId != null && users.get(row.userId)?.role === "admin")
        throw new RcAccessError("identity_conflict", "Administrator access is managed separately; no invitation is needed.");
      capacity(row); row ??= add(normalized);
      row.status = "approved"; row.decidedBy = actorId; row.updatedAt = new Date(); return { ...row };
    },
    async setStatus(id, status, actorId) {
      const row = members.find(member => member.id === id);
      if (!row) throw new RcAccessError("not_found", "Member not found.");
      if (row.userId !== null && users.get(row.userId)?.role === "admin") throw new RcAccessError("identity_conflict", "Administrator access is managed separately; it cannot be revoked here.");
      if (status === "approved") capacity(row);
      if (status === "revoked" && row.status !== "revoked") row.revision++;
      row.status = status; row.decidedBy = actorId; row.updatedAt = new Date(); return { ...row };
    },
    async stampComputer(id, revision) { computers.set(id, revision); },
    async computerRevision(id) { return computers.get(id) ?? 0; },
  };
}
