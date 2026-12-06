import { authComponent } from "./betterAuth/auth";
import { query } from "./_generated/server";
import { env } from "./_generated/server";
import { ConvexError, v } from "convex/values";

export const isCurrentUserAdmin = query({
  args: {},
  returns: v.boolean(),
  handler: async (ctx) => {
    const adminEmail = env.ADMIN_EMAIL?.trim().toLowerCase();
    if (!adminEmail) {
      throw new ConvexError("ADMIN_EMAIL is not configured.");
    }

    const user = await authComponent.safeGetAuthUser(ctx);
    return Boolean(
      user?.emailVerified &&
        user.email.trim().toLowerCase() === adminEmail,
    );
  },
});
