// Tlamatini-RC — Angela López Mendoza · XAIHT
//
// The administrator's list of who may use Tlamatini-RC: one Google email per
// person, added before that person signs in (rc/access.ts explains how an
// email becomes an account's access). Only an account with users.role =
// "admin" reaches these procedures, and every change must come from this
// website's own signed-in page.
//
// The list shows each member's name, address and computers so the
// administrator can help them connect. It never shows keys or messages.
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { RC_ACCESS_LIMITS, RC_LIMITS, RC_TERMS_VERSION } from "@contracts/rc";
import { adminMutation, adminQuery, createRouter } from "./middleware";
import {
  emailKey, getRcAccessStore, normalizeEmail, RcAccessError, type RcAccess, type RcAccount,
} from "./rc/access";
import { isPolling, notifyComputer } from "./rc/hub";
import { getRcStore, type RcComputer } from "./rc/store";

const noteInput = z.string().trim().max(RC_ACCESS_LIMITS.note);

type Computers = { count: number; online: number; lastSeenAt: Date | null };

function summarize(computers: RcComputer[], now: number): Computers {
  let online = 0;
  let lastSeenAt: Date | null = null;
  for (const computer of computers) {
    const seen = computer.lastSeenAt?.getTime() ?? null;
    if (isPolling(computer.id) || (seen !== null && now - seen <= RC_LIMITS.onlineWindowMs)) online++;
    if (computer.lastSeenAt && (!lastSeenAt || computer.lastSeenAt > lastSeenAt)) lastSeenAt = computer.lastSeenAt;
  }
  return { count: computers.length, online, lastSeenAt };
}

function describe(row: RcAccess, account: RcAccount | undefined, computers: Computers | undefined) {
  const consent = row.consentedAt === null ? "none" : row.termsVersion === RC_TERMS_VERSION ? "current" : "outdated";
  return {
    id: row.id,
    email: row.email,
    status: row.status,
    note: row.note,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    // Null until the person signs in with this address.
    member: row.userId === null ? null : {
      id: row.userId,
      name: account?.name ?? null,
      email: account?.email ?? null,
      lastSignInAt: account?.lastSignInAt ?? null,
    },
    consent,
    consentedAt: row.consentedAt,
    computers: computers ?? { count: 0, online: 0, lastSeenAt: null },
  };
}

// A change of access takes effect within one check of a waiting request;
// waking the member's computers makes it immediate.
async function wakeComputers(userId: number | null) {
  if (userId === null) return;
  for (const computer of await getRcStore().listComputers(userId)) notifyComputer(computer.id);
}

function translate(error: unknown): never {
  if (error instanceof RcAccessError) {
    throw new TRPCError({
      code: error.code === "duplicate" ? "CONFLICT" : error.code === "not_found" ? "NOT_FOUND" : "BAD_REQUEST",
      message: error.message,
    });
  }
  throw error;
}

const notFound = () => new TRPCError({ code: "NOT_FOUND", message: "That invitation is no longer on the list." });

export const rcAdminRouter = createRouter({
  list: adminQuery.query(async ({ ctx }) => {
    ctx.resHeaders.set("Cache-Control", "no-store");
    const store = getRcAccessStore();
    const rows = await store.list();
    const ids = [...new Set(rows.flatMap((row) => (row.userId === null ? [] : [row.userId])))];
    const accounts = new Map((await store.accounts(ids)).map((account) => [account.id, account]));
    const now = Date.now();
    const computers = new Map<number, Computers>();
    for (const id of ids) computers.set(id, summarize(await getRcStore().listComputers(id), now));
    return {
      invitations: rows.map((row) => describe(
        row,
        row.userId === null ? undefined : accounts.get(row.userId),
        row.userId === null ? undefined : computers.get(row.userId),
      )),
      limit: RC_ACCESS_LIMITS.invitations,
      termsVersion: RC_TERMS_VERSION,
    };
  }),

  add: adminMutation
    .input(z.object({ email: z.string().max(RC_ACCESS_LIMITS.email + 50), note: noteInput.optional() }).strict())
    .mutation(async ({ ctx, input }) => {
      const email = normalizeEmail(input.email);
      if (!email) throw new TRPCError({ code: "BAD_REQUEST", message: "Enter a complete email address, such as name@gmail.com." });
      const store = getRcAccessStore();
      const rows = await store.list();
      if (rows.length >= RC_ACCESS_LIMITS.invitations) {
        throw new TRPCError({ code: "BAD_REQUEST", message: `The list holds up to ${RC_ACCESS_LIMITS.invitations} people. Remove someone first.` });
      }
      // john.doe@gmail.com and johndoe+rc@gmail.com are the same Google account.
      const key = emailKey(email);
      const same = rows.find((row) => emailKey(row.email) === key);
      if (same) {
        throw new TRPCError({
          code: "CONFLICT",
          message: same.email === email
            ? "That email is already on the list."
            : `That is the same Gmail account as ${same.email}, which is already on the list.`,
        });
      }
      try {
        const created = await store.add(email, input.note || null, ctx.user.id, new Date());
        return describe(created, undefined, undefined);
      } catch (error) {
        return translate(error);
      }
    }),

  update: adminMutation
    .input(z.object({
      id: z.number().int().positive(),
      status: z.enum(["active", "suspended"]).optional(),
      note: noteInput.nullable().optional(),
    }).strict())
    .mutation(async ({ input }) => {
      const store = getRcAccessStore();
      const row = await store.update(input.id, {
        status: input.status,
        note: input.note === undefined ? undefined : input.note || null,
      }, new Date());
      if (!row) throw notFound();
      await wakeComputers(row.userId);
      const account = row.userId === null ? undefined : await store.account(row.userId);
      return describe(row, account, undefined);
    }),

  // The person keeps their account and computers, but their computers receive
  // nothing until they are invited again and sign in with that address.
  remove: adminMutation
    .input(z.object({ id: z.number().int().positive() }).strict())
    .mutation(async ({ input }) => {
      const store = getRcAccessStore();
      const row = await store.get(input.id);
      if (!row || !(await store.remove(input.id))) throw notFound();
      await wakeComputers(row.userId);
      return { removed: true };
    }),
});
