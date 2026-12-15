import { ErrorMessages } from "@contracts/constants";
import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import type { TrpcContext } from "./context";
import { env } from "./lib/env";
import { accessForUser } from "./rc/access-store";

const t = initTRPC.context<TrpcContext>().create({
  transformer: superjson,
});

export const createRouter = t.router;
export const publicQuery = t.procedure;

const requireAuth = t.middleware(async (opts) => {
  const { ctx, next } = opts;

  if (!ctx.user) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: ErrorMessages.unauthenticated,
    });
  }

  return next({ ctx: { ...ctx, user: ctx.user } });
});

function requireRole(role: string) {
  return t.middleware(async (opts) => {
    const { ctx, next } = opts;

    if (!ctx.user || ctx.user.role !== role) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: ErrorMessages.insufficientRole,
      });
    }

    return next({ ctx: { ...ctx, user: ctx.user } });
  });
}

export const authedQuery = t.procedure.use(requireAuth);
export const adminQuery = authedQuery.use(requireRole("admin"));

/** The one test for "is this the site's owner". The owner lock and the menu link both use it. */
export function isSiteOwner(user: { role: string; unionId: string } | null | undefined): boolean {
  return !!user && user.role === "admin" && !!env.ownerUnionId && user.unionId === env.ownerUnionId;
}

/**
 * Only the site's owner: an administrator whose Google account is the one named
 * in OWNER_GOOGLE_SUB. Another administrator, if one ever exists, is refused,
 * and so is everyone when OWNER_GOOGLE_SUB is not set.
 */
export const ownerQuery = adminQuery.use(async ({ ctx, next }) => {
  if (!isSiteOwner(ctx.user)) {
    throw new TRPCError({ code: "FORBIDDEN", message: ErrorMessages.insufficientRole });
  }
  ctx.resHeaders.set("Cache-Control", "no-store");
  return next();
});

export const requireSameOrigin = t.middleware(async ({ ctx, next }) => {
  const expected = new URL(env.publicBaseUrl || ctx.req.url).origin;
  if (ctx.req.method !== "POST" || ctx.req.headers.get("origin") !== expected || ctx.req.headers.get("sec-fetch-site") === "cross-site")
    throw new TRPCError({ code: "FORBIDDEN", message: "Use this website's signed-in page for this action." });
  return next();
});

export const rcQuery = authedQuery.use(async ({ ctx, next }) => {
  ctx.resHeaders.set("Cache-Control", "no-store");
  const access = await accessForUser(ctx.user);
  if (access.status !== "approved") throw new TRPCError({ code: "FORBIDDEN", message: access.status === "revoked"
    ? "Remote access has been revoked. Contact the administrator."
    : "Administrator approval is required for Tlamatini-RC." });
  return next({ ctx: { ...ctx, rcAccess: access } });
});
export const rcMutation = rcQuery.use(requireSameOrigin);
