import { mutation, query } from "./_generated/server";
import { ConvexError, v } from "convex/values";
import { getCurrentAppUser } from "./auth";

export const getMyAuthorSettings = query({
  args: {},
  returns: v.union(
    v.object({
      authorName: v.string(),
      isCustomName: v.boolean(),
    }),
    v.null(),
  ),
  handler: async (ctx) => {
    const user = await getCurrentAppUser(ctx);
    if (!user) {
      return null;
    }

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", user.appUserId))
      .unique();
    const accountName =
      profile?.name.trim() ||
      user.identity.name?.trim() ||
      user.identity.email?.split("@")[0] ||
      "Rédaction Axe Capital";
    const customName = profile?.authorName?.trim();

    return {
      authorName: customName || accountName,
      isCustomName: Boolean(customName),
    };
  },
});

export const updateMyAuthorName = mutation({
  args: { authorName: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await getCurrentAppUser(ctx);
    if (!user) {
      throw new ConvexError("Connectez-vous pour modifier votre nom d’auteur.");
    }

    const authorName = args.authorName.trim();
    if (!authorName || authorName.length > 80) {
      throw new ConvexError(
        "Le nom d’auteur doit contenir entre 1 et 80 caractères.",
      );
    }

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", user.appUserId))
      .unique();
    const now = Date.now();

    if (profile) {
      await ctx.db.patch(profile._id, { authorName, updatedAt: now });
      return null;
    }

    const accountName =
      user.identity.name?.trim() ||
      [user.identity.givenName, user.identity.familyName]
        .filter(Boolean)
        .join(" ")
        .trim() ||
      user.identity.email?.split("@")[0] ||
      "Rédaction Axe Capital";
    await ctx.db.insert("profiles", {
      userId: user.appUserId,
      ...(user.identity.email ? { email: user.identity.email } : {}),
      name: accountName,
      authorName,
      status: "active",
      membershipTier: "free",
      createdAt: now,
      updatedAt: now,
    });
    return null;
  },
});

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
