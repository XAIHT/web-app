import { ErrorMessages } from "@contracts/constants";
import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import type { TrpcContext } from "./context";
import { env } from "./lib/env";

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

// A state-changing call must come from this website's own signed-in page: a
// POST carrying this site's Origin, never a cross-site request. Browsers send
// Origin on every POST, and a cross-site page cannot forge it.
export function sameSiteOnly(message: string) {
  return t.middleware(async (opts) => {
    const { ctx, next } = opts;
    const expected = new URL(env.publicBaseUrl || ctx.req.url).origin;
    if (
      ctx.req.method !== "POST" ||
      ctx.req.headers.get("origin") !== expected ||
      ctx.req.headers.get("sec-fetch-site") === "cross-site"
    ) {
      throw new TRPCError({ code: "FORBIDDEN", message });
    }
    return next();
  });
}

export const adminMutation = adminQuery.use(
  sameSiteOnly("Make administrator changes from this website's signed-in page."),
);
