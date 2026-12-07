import { authComponent } from "./betterAuth/auth";
import { mutation } from "./_generated/server";
import { ConvexError, v } from "convex/values";

export const ensureCurrentUser = mutation({
  args: {},
  returns: v.id("profiles"),
  handler: async (ctx) => {
    const user = await authComponent.safeGetAuthUser(ctx);
    if (!user) {
      throw new ConvexError("Unauthenticated");
    }

    const existingProfile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .unique();

    if (existingProfile) {
      return existingProfile._id;
    }

    const now = Date.now();
    return await ctx.db.insert("profiles", {
      userId: user._id,
      name: user.name,
      status: "active",
      membershipTier: "free",
      createdAt: now,
      updatedAt: now,
    });
  },
});
