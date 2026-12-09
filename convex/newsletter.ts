import { ConvexError, v } from "convex/values";

import { mutation } from "./_generated/server";

export const subscribe = mutation({
  args: {
    email: v.string(),
  },
  returns: v.union(v.literal("subscribed"), v.literal("already_subscribed")),
  handler: async (ctx, args) => {
    const email = args.email.trim().toLowerCase();
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new ConvexError("Veuillez saisir une adresse e-mail valide.");
    }

    const existing = await ctx.db
      .query("newsletterSubscribers")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();

    if (existing?.status === "subscribed") {
      return "already_subscribed" as const;
    }

    const now = Date.now();
    if (existing) {
      await ctx.db.patch(existing._id, {
        status: "subscribed",
        consentedAt: now,
        unsubscribedAt: undefined,
      });
    } else {
      await ctx.db.insert("newsletterSubscribers", {
        email,
        status: "subscribed",
        consentedAt: now,
      });
    }

    return "subscribed" as const;
  },
});
