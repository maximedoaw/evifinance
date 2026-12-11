import { ConvexError } from "convex/values";

import { getCurrentAppUser } from "./auth";
import { env, type MutationCtx, type QueryCtx } from "./_generated/server";

export async function requireAdmin(ctx: QueryCtx | MutationCtx) {
  const adminEmail = env.ADMIN_EMAIL?.trim().toLowerCase();
  const user = await getCurrentAppUser(ctx);

  if (
    !adminEmail ||
    !user ||
    user.identity.emailVerified !== true ||
    user.identity.email?.trim().toLowerCase() !== adminEmail
  ) {
    throw new ConvexError("Forbidden");
  }

  return user;
}
