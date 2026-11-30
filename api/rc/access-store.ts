// Tlamatini-RC — Angela López Mendoza · XAIHT
import { and, eq, sql } from "drizzle-orm";
import { getDb } from "../queries/connection";
import { rcAccessMembers, rcComputerAccess, users, type RcAccessMember, type User } from "../../db/schema";

export type AccessStatus = "pending" | "approved" | "revoked";
export type AccessUser = Pick<User, "id" | "role" | "email" | "name">;
export type UserAccess = { status: AccessStatus; revision: number; owner: { email: string | null; name: string | null } };
export class RcAccessError extends Error {
  readonly code: "capacity" | "not_found" | "sign_in" | "identity_conflict";
  constructor(code: RcAccessError["code"], message: string) { super(message); this.name = "RcAccessError"; this.code = code; }
}
export const normalizeEmail = (email: string) => email.trim().toLowerCase();
export function memberLimit(): number {
  const raw = process.env.RC_MAX_MEMBERS ?? "20";
  const value = Number(raw);
  if (!/^\d+$/.test(raw) || !Number.isInteger(value) || value < 1 || value > 100)
    throw new Error("RC_MAX_MEMBERS must be an integer between 1 and 100.");
  return value;
}
export interface RcAccessStore {
  member(userId: number): Promise<RcAccessMember | undefined>;
  userAccess(userId: number): Promise<UserAccess>;
  list(): Promise<RcAccessMember[]>;
  verifiedLogin(user: AccessUser, authoritativeEmail: boolean): Promise<void>;
  request(userId: number): Promise<RcAccessMember>;
  invite(email: string, actorId: number): Promise<RcAccessMember>;
  setStatus(id: number, status: "approved" | "revoked", actorId: number): Promise<RcAccessMember>;
  stampComputer(computerId: number, revision: number): Promise<void>;
  computerRevision(computerId: number): Promise<number>;
}

// Additive migration, matching db/schema.ts. No existing account or queue is erased.
const DDL = [
  `CREATE TABLE IF NOT EXISTS rc_access_members (
    id serial AUTO_INCREMENT NOT NULL PRIMARY KEY,
    email varchar(320) NOT NULL UNIQUE, userId bigint unsigned UNIQUE,
    name varchar(255), status enum('pending','approved','revoked') NOT NULL DEFAULT 'pending',
    revision int unsigned NOT NULL DEFAULT 0, requestedAt timestamp NULL,
    decidedBy bigint unsigned, createdAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS rc_computer_access (computerId bigint unsigned NOT NULL PRIMARY KEY, revision int unsigned NOT NULL)`,
  // A row lock serializes admission across server instances, not just one process.
  `CREATE TABLE IF NOT EXISTS rc_access_policy (id int NOT NULL PRIMARY KEY)`,
  `INSERT IGNORE INTO rc_access_policy (id) VALUES (1)`,
];
let ready: Promise<void> | null = null;
export function ensureAccessTables(): Promise<void> {
  ready ??= (async () => { for (const statement of DDL) await getDb().execute(sql.raw(statement)); })()
    .catch(error => { ready = null; throw error; });
  return ready;
}

export function createMysqlRcAccessStore(): RcAccessStore {
  const database = async () => { await ensureAccessTables(); return getDb(); };
  const countedApproval = and(eq(rcAccessMembers.status, "approved"),
    sql`NOT EXISTS (SELECT 1 FROM ${users} WHERE ${users.id} = ${rcAccessMembers.userId} AND ${users.role} = 'admin')`);
  return {
    async member(userId) {
      const db = await database();
      return (await db.select().from(rcAccessMembers).where(eq(rcAccessMembers.userId, userId)).limit(1))[0];
    },
    async userAccess(userId) {
      const db = await database();
      const user = (await db.select().from(users).where(eq(users.id, userId)).limit(1))[0];
      if (!user) return { status: "revoked", revision: 0, owner: { email: null, name: null } };
      const member = await this.member(userId);
      return {
        status: user.role === "admin" ? "approved" : member?.status ?? "pending",
        revision: member?.revision ?? 0,
        owner: { email: member?.email ?? null, name: member?.name ?? user.name },
      };
    },
    async list() {
      const db = await database();
      const [members, administrators] = await Promise.all([
        db.select().from(rcAccessMembers).orderBy(rcAccessMembers.email),
        db.select({ id: users.id }).from(users).where(eq(users.role, "admin")),
      ]);
      const adminIds = new Set(administrators.map(user => user.id));
      return members.filter(member => member.userId === null || !adminIds.has(member.userId));
    },
    async verifiedLogin(user, authoritativeEmail) {
      if (!user.email) throw new RcAccessError("sign_in", "A verified Google email is required.");
      const email = normalizeEmail(user.email);
      const db = await database();
      await db.transaction(async tx => {
        await tx.execute(sql`SELECT id FROM rc_access_policy WHERE id = 1 FOR UPDATE`);
        const bound = (await tx.select().from(rcAccessMembers).where(eq(rcAccessMembers.userId, user.id)).limit(1))[0];
        const byEmail = (await tx.select().from(rcAccessMembers).where(eq(rcAccessMembers.email, email)).limit(1))[0];
        if (byEmail?.userId != null && byEmail.userId !== user.id)
          throw new RcAccessError("identity_conflict", "This invitation is already bound to a different Google account.");
        if (bound) {
          // Subject identity is stable even after an email change. Never merge identities.
          await tx.update(rcAccessMembers).set({ name: user.name, ...(byEmail && byEmail.id !== bound.id ? {} : { email }), updatedAt: new Date() })
            .where(eq(rcAccessMembers.id, bound.id));
        } else if (byEmail) {
          await tx.update(rcAccessMembers).set({ userId: user.id, name: user.name, updatedAt: new Date(),
            // Google is authoritative for Gmail/Workspace. Other emails require explicit approval after binding.
            ...(!authoritativeEmail && byEmail.status === "approved" ? { status: "pending" as const } : {}),
          }).where(eq(rcAccessMembers.id, byEmail.id));
        } else {
          await tx.insert(rcAccessMembers).values({ email, userId: user.id, name: user.name });
        }
      });
    },
    async request(userId) {
      const db = await database();
      const member = await this.member(userId);
      if (!member) throw new RcAccessError("sign_in", "Sign out and sign in with Google again to verify your email before requesting access.");
      await db.update(rcAccessMembers).set({ requestedAt: new Date(), updatedAt: new Date() }).where(eq(rcAccessMembers.id, member.id));
      return (await this.member(userId))!;
    },
    async invite(rawEmail, actorId) {
      const db = await database();
      const email = normalizeEmail(rawEmail);
      return db.transaction(async tx => {
        await tx.execute(sql`SELECT id FROM rc_access_policy WHERE id = 1 FOR UPDATE`);
        const current = (await tx.select().from(rcAccessMembers).where(eq(rcAccessMembers.email, email)).limit(1))[0];
        if (current?.userId != null) {
          const target = (await tx.select({ role: users.role }).from(users).where(eq(users.id, current.userId)).limit(1))[0];
          if (target?.role === "admin") throw new RcAccessError("identity_conflict", "Administrator access is managed separately; no invitation is needed.");
        }
        if (current?.status !== "approved") {
          const approved = await tx.select({ id: rcAccessMembers.id }).from(rcAccessMembers).where(countedApproval);
          if (approved.length >= memberLimit()) throw new RcAccessError("capacity", "The approved-member limit has been reached. Revoke a member before inviting another.");
        }
        if (current) await tx.update(rcAccessMembers).set({ status: "approved", decidedBy: actorId, updatedAt: new Date() }).where(eq(rcAccessMembers.id, current.id));
        else await tx.insert(rcAccessMembers).values({ email, status: "approved", decidedBy: actorId });
        return (await tx.select().from(rcAccessMembers).where(eq(rcAccessMembers.email, email)).limit(1))[0];
      });
    },
    async setStatus(id, status, actorId) {
      const db = await database();
      return db.transaction(async tx => {
        await tx.execute(sql`SELECT id FROM rc_access_policy WHERE id = 1 FOR UPDATE`);
        const current = (await tx.select().from(rcAccessMembers).where(eq(rcAccessMembers.id, id)).limit(1))[0];
        if (!current) throw new RcAccessError("not_found", "Member not found.");
        if (current.userId != null) {
          const target = (await tx.select({ role: users.role }).from(users).where(eq(users.id, current.userId)).limit(1))[0];
          if (target?.role === "admin") throw new RcAccessError("identity_conflict", "Administrator access is managed separately; it cannot be revoked here.");
        }
        if (status === "approved" && current.status !== "approved") {
          const approved = await tx.select({ id: rcAccessMembers.id }).from(rcAccessMembers).where(countedApproval);
          if (approved.length >= memberLimit()) throw new RcAccessError("capacity", "The approved-member limit has been reached.");
        }
        const revision = current.revision + (status === "revoked" && current.status !== "revoked" ? 1 : 0);
        await tx.update(rcAccessMembers).set({ status, revision, decidedBy: actorId, updatedAt: new Date() }).where(eq(rcAccessMembers.id, id));
        return (await tx.select().from(rcAccessMembers).where(eq(rcAccessMembers.id, id)).limit(1))[0];
      });
    },
    async stampComputer(computerId, revision) {
      const db = await database();
      await db.insert(rcComputerAccess).values({ computerId, revision }).onDuplicateKeyUpdate({ set: { revision } });
    },
    async computerRevision(computerId) {
      const db = await database();
      return (await db.select().from(rcComputerAccess).where(eq(rcComputerAccess.computerId, computerId)).limit(1))[0]?.revision ?? 0;
    },
  };
}
let active: RcAccessStore | null = null;
export function getRcAccessStore(): RcAccessStore { return active ??= createMysqlRcAccessStore(); }
export function setRcAccessStore(value: RcAccessStore | null): void { active = value; }

export async function accessForUser(user: AccessUser) {
  const member = await getRcAccessStore().member(user.id);
  return { userId: user.id, status: user.role === "admin" ? "approved" as const : member?.status ?? "pending" as const,
    isAdmin: user.role === "admin", email: member?.email ?? user.email,
    requiresSignIn: user.role !== "admin" && !member,
    requestedAt: member?.requestedAt ?? null, revision: member?.revision ?? 0, maxMembers: memberLimit() };
}
