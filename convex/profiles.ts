import { mutation } from "./_generated/server";
import { ConvexError, v } from "convex/values";

export const ensureCurrentUser = mutation({
  args: {
    email: v.string(),
    name: v.string(),
  },
  returns: v.id("profiles"),
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new ConvexError("Unauthenticated");
    }

    const providedEmail = args.email.trim().toLowerCase();
    const claimedEmail = identity.email?.trim().toLowerCase();
    const email = claimedEmail || providedEmail;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      throw new ConvexError("Une adresse e-mail valide est requise.");
    }
    if (claimedEmail && providedEmail !== claimedEmail) {
      throw new ConvexError(
        "L’adresse e-mail du profil ne correspond pas à l’identité Clerk.",
      );
    }

    const authLink = await ctx.db
      .query("authIdentities")
      .withIndex("by_clerkUserId", (q) =>
        q.eq("clerkUserId", identity.subject),
      )
      .unique();
    const appUserId = authLink?.appUserId ?? identity.subject;
    const now = Date.now();

    if (authLink) {
      if (authLink.email !== email) {
        await ctx.db.patch(authLink._id, { email });
      }
    } else {
      await ctx.db.insert("authIdentities", {
        clerkUserId: identity.subject,
        appUserId,
        email,
        createdAt: now,
      });
    }

    const existingProfile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", appUserId))
      .unique();

    const name =
      identity.name?.trim() ||
      [identity.givenName, identity.familyName]
        .filter(Boolean)
        .join(" ")
        .trim() ||
      args.name.trim() ||
      email.split("@")[0];

    if (existingProfile) {
      await ctx.db.patch(existingProfile._id, {
        email,
        name,
        updatedAt: now,
      });
      return existingProfile._id;
    }

    return await ctx.db.insert("profiles", {
      userId: appUserId,
      email,
      name,
      status: "active",
      membershipTier: "free",
      createdAt: now,
      updatedAt: now,
    });
  },
});
