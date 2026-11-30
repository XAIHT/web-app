// Tlamatini-RC — Angela López Mendoza · XAIHT
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { createRouter, authedQuery, adminQuery, requireSameOrigin } from "./middleware";
import { accessForUser, getRcAccessStore, RcAccessError } from "./rc/access-store";
import { getRcStore } from "./rc/store";
import { notifyComputer } from "./rc/hub";
import type { RcAccessMember } from "../db/schema";

function describe(member: RcAccessMember) {
  return { id: member.id, email: member.email, name: member.name, status: member.status,
    googleSubBound: member.userId !== null, requestedAt: member.requestedAt, updatedAt: member.updatedAt };
}
async function perform<T>(action: () => Promise<T>): Promise<T> {
  try { return await action(); }
  catch (error) {
    if (error instanceof RcAccessError) throw new TRPCError({
      code: error.code === "capacity" ? "TOO_MANY_REQUESTS" : error.code === "not_found" ? "NOT_FOUND" : "FORBIDDEN",
      message: error.message,
    });
    throw error;
  }
}
const mutation = authedQuery.use(requireSameOrigin);
const adminMutation = adminQuery.use(requireSameOrigin);
export const rcAccessRouter = createRouter({
  status: authedQuery.query(async ({ ctx }) => {
    ctx.resHeaders.set("Cache-Control", "no-store");
    return accessForUser(ctx.user);
  }),
  requestAccess: mutation.mutation(async ({ ctx }) => describe(await perform(() => getRcAccessStore().request(ctx.user.id)))),
  members: adminQuery.query(async ({ ctx }) => {
    ctx.resHeaders.set("Cache-Control", "no-store");
    return (await getRcAccessStore().list()).map(describe);
  }),
  invite: adminMutation.input(z.object({ email: z.string().trim().email().max(320) }).strict())
    .mutation(async ({ ctx, input }) => describe(await perform(() => getRcAccessStore().invite(input.email, ctx.user.id)))),
  setStatus: adminMutation.input(z.object({ id: z.number().int().positive().safe(), status: z.enum(["approved", "revoked"]) }).strict())
    .mutation(async ({ ctx, input }) => {
      const member = await perform(() => getRcAccessStore().setStatus(input.id, input.status, ctx.user.id));
      if (member.userId != null) for (const computer of await getRcStore().listComputers(member.userId)) notifyComputer(computer.id);
      return describe(member);
    }),
});
