// Tlamatini-RC — Angela López Mendoza · XAIHT
//
// Who may use Tlamatini-RC.
//
// The administrator keeps a short list of Google email addresses (rc_access).
// A row is claimed by the first account that signs in with a Google-verified
// email matching it; from then on it belongs to that account's user id, so a
// later change of address at Google never moves the access to someone else.
// Administrators (users.role = "admin") need no row.
//
//   admitted  Tlachihuani on this owner's computers may receive work.
//   ready     the Tlamatini-RC page may send work: admitted, and the owner
//             agreed to the current terms (RC_TERMS_VERSION). Admins are ready.
//
// Nothing here trusts an email the browser sends: the only address that can
// claim a row is the one Google reported as verified at a sign-in.
import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import { getDb } from "../queries/connection";
import { rcAccess, users, type RcAccess, type User } from "../../db/schema";
import { RC_ACCESS_LIMITS, RC_TERMS_VERSION, type RcAccessStatus } from "@contracts/rc";

export type { RcAccess };

export type RcAccount = Pick<User, "id" | "name" | "email" | "role" | "lastSignInAt">;

export type RcAccessDecision = {
  status: RcAccessStatus;
  admitted: boolean;
  ready: boolean;
  admin: boolean;
  invitation: RcAccess | null;
};

export class RcAccessError extends Error {
  readonly code: "invalid" | "duplicate" | "full" | "not_found";
  constructor(code: "invalid" | "duplicate" | "full" | "not_found", message: string) {
    super(message);
    this.code = code;
  }
}

export interface RcAccessStore {
  list(): Promise<RcAccess[]>;
  get(id: number): Promise<RcAccess | undefined>;
  findByUser(userId: number): Promise<RcAccess | undefined>;
  add(email: string, note: string | null, addedBy: number | null, at: Date): Promise<RcAccess>;
  update(id: number, changes: { status?: "active" | "suspended"; note?: string | null }, at: Date): Promise<RcAccess | undefined>;
  remove(id: number): Promise<boolean>;
  // Gives an unclaimed row to userId. False when the row is gone or another
  // account claimed it first.
  claim(id: number, userId: number, at: Date): Promise<boolean>;
  consent(id: number, termsVersion: string, at: Date): Promise<void>;
  account(userId: number): Promise<RcAccount | undefined>;
  accounts(ids: number[]): Promise<RcAccount[]>;
}

// ── Email handling ─────────────────────────────────────────────────────

// Lower case, trimmed, one "@", a dot in the domain, no spaces. Null if not.
export function normalizeEmail(value: string | null | undefined): string | null {
  const email = (value ?? "").trim().toLowerCase();
  if (email.length < 6 || email.length > RC_ACCESS_LIMITS.email) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return email;
}

// The mailbox an address names. Gmail ignores dots and "+tags" in the part
// before the @ and treats googlemail.com as gmail.com, so john.doe@gmail.com and
// johndoe@gmail.com are one Google account. Other domains (Google Workspace
// included) compare exactly.
export function emailKey(value: string | null | undefined): string | null {
  const email = normalizeEmail(value);
  if (!email) return null;
  const at = email.lastIndexOf("@");
  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  if (domain !== "gmail.com" && domain !== "googlemail.com") return email;
  const mailbox = local.split("+")[0].replaceAll(".", "");
  return mailbox ? `${mailbox}@gmail.com` : null;
}

// What Tlachihuani may show about the owner of a key: the first character of
// the part before the @, then •••@ and the domain. One- or two-character names
// show only •••@domain.
export function maskEmail(value: string | null | undefined): string | null {
  const email = normalizeEmail(value);
  if (!email) return null;
  const at = email.lastIndexOf("@");
  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  return local.length <= 2 ? `•••@${domain}` : `${local[0]}•••@${domain}`;
}

// Characters that are invisible or change the direction of the text around
// them: C0/C1 controls, soft hyphen, Arabic letter mark, zero-width and
// directional marks, line/paragraph separators, embeddings, word joiner,
// isolates and the byte-order mark. They could make a name read differently.
function hiddenCodePoint(cp: number): boolean {
  return cp <= 0x1f || (cp >= 0x7f && cp <= 0x9f) || cp === 0xad || cp === 0x61c ||
    (cp >= 0x200b && cp <= 0x200f) || (cp >= 0x2028 && cp <= 0x202e) ||
    (cp >= 0x2060 && cp <= 0x2069) || cp === 0xfeff;
}

// The Google profile name as Tlachihuani may show it: no hidden characters,
// single spaces, at most 60 characters. Null when nothing readable is left.
export function ownerName(value: string | null | undefined): string | null {
  const clean = [...(value ?? "")]
    .filter((ch) => !hiddenCodePoint(ch.codePointAt(0) ?? 0))
    .join("")
    .replace(/\s+/g, " ")
    .trim();
  if (!clean) return null;
  return [...clean].slice(0, RC_ACCESS_LIMITS.displayName).join("").trim() || null;
}

// ── Decisions ──────────────────────────────────────────────────────────

const refused = { admitted: false, ready: false, admin: false } as const;

export function decide(
  account: Pick<User, "id" | "role"> | null | undefined,
  invitation: RcAccess | null | undefined,
): RcAccessDecision {
  if (!account) return { status: "not_invited", ...refused, invitation: null };
  if (account.role === "admin") return { status: "active", admitted: true, ready: true, admin: true, invitation: invitation ?? null };
  if (!invitation || invitation.userId !== account.id) return { status: "not_invited", ...refused, invitation: null };
  if (invitation.status === "suspended") return { status: "suspended", ...refused, invitation };
  const consented = invitation.termsVersion === RC_TERMS_VERSION && invitation.consentedAt !== null;
  return { status: consented ? "active" : "needs_consent", admitted: true, ready: consented, admin: false, invitation };
}

// Claims the unclaimed row whose address names the same mailbox as this
// account's email. At sign-in Google has just verified that email. Otherwise
// the stored email counts only if it was verified at a sign-in that happened
// after the row was added: a stale address must not claim a new invitation.
async function claimMatching(
  store: RcAccessStore,
  account: RcAccount,
  now: Date,
  atSignIn: boolean,
): Promise<RcAccess | undefined> {
  const key = emailKey(account.email);
  if (!key) return undefined;
  const row = (await store.list()).find((r) => r.userId === null && emailKey(r.email) === key);
  if (!row) return undefined;
  if (!atSignIn && account.lastSignInAt.getTime() < row.createdAt.getTime()) return undefined;
  if (!(await store.claim(row.id, account.id, now))) return undefined;
  return (await store.get(row.id)) ?? undefined;
}

// Right after a sign-in whose email Google verified.
export async function claimAtSignIn(account: RcAccount, now = new Date()): Promise<void> {
  if (account.role === "admin" || !account.email) return;
  const store = getRcAccessStore();
  if (await store.findByUser(account.id)) return;
  await claimMatching(store, account, now, true);
}

// For the signed-in person on the website.
export async function resolveAccess(account: RcAccount, now = new Date()): Promise<RcAccessDecision> {
  if (account.role === "admin") return decide(account, null);
  const store = getRcAccessStore();
  const own = (await store.findByUser(account.id)) ?? (await claimMatching(store, account, now, false));
  return decide(account, own ?? null);
}

// For a computer key: may this computer's owner receive work? Never claims.
export async function ownerAccess(userId: number): Promise<{ account: RcAccount | undefined; decision: RcAccessDecision }> {
  const store = getRcAccessStore();
  const account = await store.account(userId);
  if (!account) return { account, decision: decide(null, null) };
  if (account.role === "admin") return { account, decision: decide(account, null) };
  return { account, decision: decide(account, (await store.findByUser(userId)) ?? null) };
}

// ── Database store ─────────────────────────────────────────────────────

// The same columns as db/schema.ts, written the way drizzle-kit writes them.
const CREATE_ACCESS = `CREATE TABLE IF NOT EXISTS \`rc_access\` (
  \`id\` serial AUTO_INCREMENT NOT NULL,
  \`email\` varchar(320) NOT NULL,
  \`status\` enum('active','suspended') NOT NULL DEFAULT 'active',
  \`note\` varchar(200),
  \`addedBy\` bigint unsigned,
  \`userId\` bigint unsigned,
  \`termsVersion\` varchar(16),
  \`consentedAt\` timestamp NULL,
  \`createdAt\` timestamp NOT NULL DEFAULT (now()),
  \`updatedAt\` timestamp NOT NULL DEFAULT (now()),
  CONSTRAINT \`rc_access_id\` PRIMARY KEY(\`id\`),
  CONSTRAINT \`rc_access_email_unique\` UNIQUE(\`email\`),
  INDEX \`rc_access_user_idx\` (\`userId\`)
)`;

let tableReady: Promise<void> | null = null;

export function ensureAccessTable(): Promise<void> {
  tableReady ??= (async () => {
    await getDb().execute(sql.raw(CREATE_ACCESS));
  })().catch((error) => {
    tableReady = null;
    throw error;
  });
  return tableReady;
}

function duplicateEntry(error: unknown): boolean {
  for (let e: unknown = error; e && typeof e === "object"; e = (e as { cause?: unknown }).cause) {
    const { code, errno } = e as { code?: unknown; errno?: unknown };
    if (code === "ER_DUP_ENTRY" || errno === 1062) return true;
  }
  return false;
}

export function createMysqlRcAccessStore(): RcAccessStore {
  const db = async () => {
    await ensureAccessTable();
    return getDb();
  };
  const get = async (id: number) => {
    const d = await db();
    return (await d.select().from(rcAccess).where(eq(rcAccess.id, id)).limit(1)).at(0);
  };
  const accountColumns = {
    id: users.id, name: users.name, email: users.email, role: users.role, lastSignInAt: users.lastSignInAt,
  };
  return {
    async list() {
      const d = await db();
      return d.select().from(rcAccess).orderBy(rcAccess.createdAt, rcAccess.id).limit(RC_ACCESS_LIMITS.invitations * 2);
    },
    get,
    async findByUser(userId) {
      const d = await db();
      return (await d.select().from(rcAccess).where(eq(rcAccess.userId, userId)).orderBy(rcAccess.id).limit(1)).at(0);
    },
    async add(email, note, addedBy, at) {
      const d = await db();
      try {
        const [created] = await d.insert(rcAccess).values({ email, note, addedBy, createdAt: at, updatedAt: at }).$returningId();
        const row = await get(created.id);
        if (!row) throw new RcAccessError("not_found", "The new invitation could not be read back.");
        return row;
      } catch (error) {
        if (duplicateEntry(error)) throw new RcAccessError("duplicate", "That email is already on the list.");
        throw error;
      }
    },
    async update(id, changes, at) {
      const d = await db();
      const set: Partial<typeof rcAccess.$inferInsert> = { updatedAt: at };
      if (changes.status !== undefined) set.status = changes.status;
      if (changes.note !== undefined) set.note = changes.note;
      await d.update(rcAccess).set(set).where(eq(rcAccess.id, id));
      return get(id);
    },
    async remove(id) {
      const d = await db();
      if (!(await get(id))) return false;
      await d.delete(rcAccess).where(eq(rcAccess.id, id));
      return true;
    },
    async claim(id, userId, at) {
      const d = await db();
      await d.update(rcAccess).set({ userId, updatedAt: at }).where(and(eq(rcAccess.id, id), isNull(rcAccess.userId)));
      return (await get(id))?.userId === userId;
    },
    async consent(id, termsVersion, at) {
      const d = await db();
      await d.update(rcAccess).set({ termsVersion, consentedAt: at, updatedAt: at }).where(eq(rcAccess.id, id));
    },
    async account(userId) {
      const d = await db();
      return (await d.select(accountColumns).from(users).where(eq(users.id, userId)).limit(1)).at(0);
    },
    async accounts(ids) {
      if (ids.length === 0) return [];
      const d = await db();
      return d.select(accountColumns).from(users).where(inArray(users.id, ids));
    },
  };
}

let current: RcAccessStore | null = null;

export function getRcAccessStore(): RcAccessStore {
  current ??= createMysqlRcAccessStore();
  return current;
}

// Tests and the local check harness replace the database with a memory store.
export function setRcAccessStore(store: RcAccessStore | null): void {
  current = store;
}
