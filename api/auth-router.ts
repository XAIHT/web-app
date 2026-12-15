import * as cookie from "cookie";
import { Session } from "@contracts/constants";
import { getSessionCookieOptions } from "./lib/cookies";
import { createRouter, authedQuery, isSiteOwner } from "./middleware";

export const authRouter = createRouter({
  // isOwner only decides whether the menu shows the Visits link. The data itself is locked by ownerQuery.
  me: authedQuery.query(({ ctx }) => ({ ...ctx.user, isOwner: isSiteOwner(ctx.user) })),
  logout: authedQuery.mutation(async ({ ctx }) => {
    const opts = getSessionCookieOptions(ctx.req.headers);
    ctx.resHeaders.append(
      "set-cookie",
      cookie.serialize(Session.cookieName, "", {
        httpOnly: opts.httpOnly,
        path: opts.path,
        sameSite: opts.sameSite?.toLowerCase() as "lax" | "none",
        secure: opts.secure,
        maxAge: 0,
      }),
    );
    return { success: true };
  }),
});
