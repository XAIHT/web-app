// Tlamatini-RC — Angela López Mendoza · XAIHT
//
// The tRPC building blocks every Tlamatini-RC procedure is made of.
//
//   rcSignedIn        signed in; answers are never cached
//   rcMember          signed in, invited, and agreed to the current terms
//   rcMemberMutation  the same, sent as a POST from this website's own page
//
// Who counts as a member is decided in access.ts, on every call: a change the
// administrator makes takes effect on the next request.
import { TRPCError } from "@trpc/server";
import type { RcAccessStatus } from "@contracts/rc";
import type { User } from "../../db/schema";
import { authedQuery, sameSiteOnly } from "../middleware";
import { resolveAccess, type RcAccessDecision } from "./access";

export function accessMessage(status: RcAccessStatus): string {
  switch (status) {
    case "suspended":
      return "Your Tlamatini-RC access is paused. Ask the administrator of xaiht.org.";
    case "needs_consent":
      return "Read and accept the Tlamatini-RC terms on the Tlamatini-RC page first.";
    case "active":
      return "";
    default:
      return "Tlamatini-RC is by invitation. Ask the administrator of xaiht.org to add your Google email, then sign out and sign in again.";
  }
}

async function requireReady(user: User): Promise<RcAccessDecision> {
  const decision = await resolveAccess(user);
  if (!decision.ready) throw new TRPCError({ code: "FORBIDDEN", message: accessMessage(decision.status) });
  return decision;
}

export const rcSignedIn = authedQuery.use(async ({ ctx, next }) => {
  ctx.resHeaders.set("Cache-Control", "no-store");
  return next();
});

export const rcMember = rcSignedIn.use(async ({ ctx, next }) =>
  next({ ctx: { rcAccess: await requireReady(ctx.user) } }));

export const rcMemberMutation = rcSignedIn
  .use(sameSiteOnly("Send remote operations from this website's signed-in page."))
  .use(async ({ ctx, next }) => next({ ctx: { rcAccess: await requireReady(ctx.user) } }));
