import { requireAdmin, resolveAdminAccess } from "./adminAuth";
import { authComponent } from "./betterAuth/auth";
import { internal } from "./_generated/api";
import { internalMutation, mutation, query } from "./_generated/server";
import {
  paginationOptsValidator,
  paginationResultValidator,
} from "convex/server";
import { ConvexError, v } from "convex/values";

const profileStatus = v.union(
  v.literal("active"),
  v.literal("suspended"),
  v.literal("deleted"),
);

const subscriptionStatus = v.union(
  v.literal("active"),
  v.literal("grace"),
  v.literal("expired"),
  v.literal("canceled"),
);

const membershipTier = v.union(v.literal("free"), v.literal("premium"));

const adminPermission = v.union(
  v.literal("articles"),
  v.literal("categories"),
  v.literal("tags"),
  v.literal("pages"),
  v.literal("breakingNews"),
  v.literal("videos"),
  v.literal("advertisements"),
  v.literal("magazines"),
  v.literal("profiles"),
  v.literal("roles"),
  v.literal("subscriptions"),
);

const assignedRole = v.object({
  _id: v.id("roles"),
  key: v.string(),
  name: v.string(),
});

const profileRow = v.object({
  _id: v.id("profiles"),
  userId: v.string(),
  email: v.union(v.string(), v.null()),
  name: v.string(),
  status: profileStatus,
  membershipTier,
  membershipTierExpiresAt: v.union(v.number(), v.null()),
  adminPermissions: v.array(adminPermission),
  createdAt: v.number(),
  roles: v.array(assignedRole),
});

const roleRow = v.object({
  _id: v.id("roles"),
  key: v.string(),
  name: v.string(),
  description: v.union(v.string(), v.null()),
  permissions: v.array(v.string()),
  isSystem: v.boolean(),
});

const subscriptionRow = v.object({
  _id: v.id("subscriptions"),
  userId: v.string(),
  email: v.union(v.string(), v.null()),
  name: v.string(),
  planName: v.union(v.string(), v.null()),
  status: subscriptionStatus,
  startsAt: v.number(),
  endsAt: v.number(),
  source: v.union(
    v.literal("pawapay"),
    v.literal("manual"),
    v.literal("complimentary"),
  ),
  updatedAt: v.number(),
});

const normalizeRoleKey = (key: string) =>
  key
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const listProfiles = query({
  args: {
    searchTerm: v.string(),
    paginationOpts: paginationOptsValidator,
  },
  returns: paginationResultValidator(profileRow),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "profiles");
    const searchTerm = args.searchTerm.trim();
    const profilesQuery =
      searchTerm.length >= 2 && !searchTerm.includes("@")
        ? ctx.db
            .query("profiles")
            .withSearchIndex("search_name", (q) => q.search("name", searchTerm))
        : ctx.db.query("profiles").order("desc");
    const page = await profilesQuery.paginate(args.paginationOpts);
    const enrichedProfiles = await Promise.all(
      page.page.map(async (profile) => {
        const [authUser, assignments] = await Promise.all([
          authComponent.getAnyUserById(ctx, profile.userId),
          ctx.db
            .query("profileRoles")
            .withIndex("by_profile", (q) => q.eq("profileId", profile._id))
            .take(20),
        ]);
        const roles = await Promise.all(
          assignments.map(async (assignment) => {
            const role = await ctx.db.get(assignment.roleId);
            return role
              ? { _id: role._id, key: role.key, name: role.name }
              : null;
          }),
        );

        return {
          _id: profile._id,
          userId: profile.userId,
          email: profile.email ?? authUser?.email ?? null,
          name: profile.name || authUser?.name || "Profil sans nom",
          status: profile.status,
          membershipTier: profile.membershipTier ?? "free",
          membershipTierExpiresAt: profile.membershipTierExpiresAt ?? null,
          adminPermissions: profile.adminPermissions ?? [],
          createdAt: profile.createdAt,
          roles: roles.filter((role) => role !== null),
        };
      }),
    );

    return { ...page, page: enrichedProfiles };
  },
});

export const listRoles = query({
  args: {
    searchTerm: v.string(),
    paginationOpts: paginationOptsValidator,
  },
  returns: paginationResultValidator(roleRow),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "roles");
    const searchTerm = args.searchTerm.trim();
    const rolesQuery =
      searchTerm.length >= 2
        ? ctx.db
            .query("roles")
            .withSearchIndex("search_name", (q) => q.search("name", searchTerm))
        : ctx.db.query("roles").order("desc");
    const page = await rolesQuery.paginate(args.paginationOpts);

    return {
      ...page,
      page: page.page.map((role) => ({
        _id: role._id,
        key: role.key,
        name: role.name,
        description: role.description ?? null,
        permissions: role.permissions,
        isSystem: role.isSystem,
      })),
    };
  },
});

export const listRoleOptions = query({
  args: {},
  returns: v.array(
    v.object({
      _id: v.id("roles"),
      key: v.string(),
      name: v.string(),
    }),
  ),
  handler: async (ctx) => {
    await requireAdmin(ctx, "profiles");
    const roles = await ctx.db.query("roles").order("asc").take(100);
    return roles.map(({ _id, key, name }) => ({ _id, key, name }));
  },
});

export const listSubscriptions = query({
  args: { paginationOpts: paginationOptsValidator },
  returns: paginationResultValidator(subscriptionRow),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "subscriptions");
    const page = await ctx.db
      .query("subscriptions")
      .order("desc")
      .paginate(args.paginationOpts);
    const subscriptions = await Promise.all(
      page.page.map(async (subscription) => {
        const [authUser, plan, profile] = await Promise.all([
          authComponent.getAnyUserById(ctx, subscription.userId),
          ctx.db.get(subscription.planId),
          ctx.db
            .query("profiles")
            .withIndex("by_user", (q) =>
              q.eq("userId", subscription.userId),
            )
            .unique(),
        ]);

        return {
          _id: subscription._id,
          userId: subscription.userId,
          email: profile?.email ?? authUser?.email ?? null,
          name: profile?.name || authUser?.name || "Compte introuvable",
          planName: plan?.name ?? null,
          status: subscription.status,
          startsAt: subscription.startsAt,
          endsAt: subscription.endsAt,
          source: subscription.source,
          updatedAt: subscription.updatedAt,
        };
      }),
    );

    return { ...page, page: subscriptions };
  },
});

export const updateProfileAccess = mutation({
  args: {
    profileId: v.id("profiles"),
    status: profileStatus,
    membershipTier,
    membershipTierExpiresAt: v.union(v.number(), v.null()),
    adminPermissions: v.optional(v.array(adminPermission)),
    roleIds: v.optional(v.array(v.id("roles"))),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const access = await resolveAdminAccess(ctx);
    if (
      !access.isAdmin ||
      !access.user ||
      (!access.isSuperAdmin && !access.permissions.includes("profiles"))
    ) {
      throw new ConvexError("Forbidden");
    }
    const profile = await ctx.db.get(args.profileId);
    if (!profile) {
      throw new ConvexError("Profil introuvable.");
    }
    if (args.adminPermissions !== undefined && !access.isSuperAdmin) {
      throw new ConvexError(
        "Seul le super-administrateur peut modifier les droits d’administration.",
      );
    }
    if (
      args.roleIds !== undefined &&
      !access.isSuperAdmin &&
      !access.permissions.includes("roles")
    ) {
      throw new ConvexError(
        "Le droit de gestion des rôles est requis pour modifier les rôles attribués.",
      );
    }
    const now = Date.now();
    const adminPermissions =
      args.adminPermissions === undefined
        ? undefined
        : [...new Set(args.adminPermissions)];
    const membershipTierExpiresAt =
      args.membershipTier === "premium"
        ? args.membershipTierExpiresAt
        : null;
    if (
      args.membershipTier === "premium" &&
      (membershipTierExpiresAt === null || membershipTierExpiresAt <= now)
    ) {
      throw new ConvexError(
        "Choisissez une date de fin future pour l’offre Premium.",
      );
    }
    await ctx.db.patch(profile._id, {
      status: args.status,
      membershipTier: args.membershipTier,
      membershipTierExpiresAt: membershipTierExpiresAt ?? undefined,
      adminPermissions:
        adminPermissions === undefined
          ? profile.adminPermissions
          : adminPermissions.length > 0
            ? adminPermissions
            : undefined,
      updatedAt: now,
    });
    if (membershipTierExpiresAt !== null) {
      await ctx.scheduler.runAt(
        membershipTierExpiresAt,
        internal.adminAccounts.expirePremiumAccess,
        {
          profileId: profile._id,
          expiresAt: membershipTierExpiresAt,
        },
      );
    }
    if (args.roleIds !== undefined) {
      const roleIds = [...new Set(args.roleIds)];
      if (roleIds.length > 20) {
        throw new ConvexError("Un profil ne peut pas recevoir plus de 20 rôles.");
      }
      const roles = await Promise.all(roleIds.map((roleId) => ctx.db.get(roleId)));
      if (roles.some((role) => role === null)) {
        throw new ConvexError("Un des rôles sélectionnés n’existe plus.");
      }

      const currentAssignments = await ctx.db
        .query("profileRoles")
        .withIndex("by_profile", (q) => q.eq("profileId", profile._id))
        .take(20);
      const selectedRoleIds = new Set(roleIds);
      const currentRoleIds = new Set(currentAssignments.map((item) => item.roleId));

      for (const assignment of currentAssignments) {
        if (!selectedRoleIds.has(assignment.roleId)) {
          await ctx.db.delete(assignment._id);
        }
      }
      for (const roleId of roleIds) {
        if (!currentRoleIds.has(roleId)) {
          await ctx.db.insert("profileRoles", {
            profileId: profile._id,
            roleId,
            assignedBy: access.user.appUserId,
            assignedAt: Date.now(),
          });
        }
      }
    }
    return null;
  },
});

export const expirePremiumAccess = internalMutation({
  args: {
    profileId: v.id("profiles"),
    expiresAt: v.number(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const profile = await ctx.db.get(args.profileId);
    if (
      !profile ||
      profile.membershipTier !== "premium" ||
      profile.membershipTierExpiresAt !== args.expiresAt
    ) {
      return null;
    }

    const now = Date.now();
    if (args.expiresAt > now) {
      await ctx.scheduler.runAt(
        args.expiresAt,
        internal.adminAccounts.expirePremiumAccess,
        args,
      );
      return null;
    }

    await ctx.db.patch(profile._id, {
      membershipTier: "free",
      membershipTierExpiresAt: undefined,
      updatedAt: now,
    });
    return null;
  },
});

export const createRole = mutation({
  args: {
    key: v.string(),
    name: v.string(),
    description: v.string(),
    permissions: v.array(v.string()),
  },
  returns: v.id("roles"),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "roles");
    const name = args.name.trim();
    const key = normalizeRoleKey(args.key);
    if (!name || !key) {
      throw new ConvexError("Le nom et la clé du rôle sont requis.");
    }
    if (
      await ctx.db
        .query("roles")
        .withIndex("by_key", (q) => q.eq("key", key))
        .unique()
    ) {
      throw new ConvexError("Cette clé de rôle est déjà utilisée.");
    }

    return await ctx.db.insert("roles", {
      key,
      name,
      description: args.description.trim() || undefined,
      permissions: [...new Set(args.permissions.map((item) => item.trim()).filter(Boolean))],
      isSystem: false,
    });
  },
});

export const updateRole = mutation({
  args: {
    roleId: v.id("roles"),
    key: v.string(),
    name: v.string(),
    description: v.string(),
    permissions: v.array(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "roles");
    const role = await ctx.db.get(args.roleId);
    if (!role) {
      throw new ConvexError("Rôle introuvable.");
    }
    const name = args.name.trim();
    const key = normalizeRoleKey(args.key);
    if (!name || !key) {
      throw new ConvexError("Le nom et la clé du rôle sont requis.");
    }
    const existing = await ctx.db
      .query("roles")
      .withIndex("by_key", (q) => q.eq("key", key))
      .unique();
    if (existing && existing._id !== role._id) {
      throw new ConvexError("Cette clé de rôle est déjà utilisée.");
    }

    await ctx.db.patch(role._id, {
      key,
      name,
      description: args.description.trim() || undefined,
      permissions: [...new Set(args.permissions.map((item) => item.trim()).filter(Boolean))],
    });
    return null;
  },
});

export const deleteRole = mutation({
  args: { roleId: v.id("roles") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "roles");
    const role = await ctx.db.get(args.roleId);
    if (!role) {
      throw new ConvexError("Rôle introuvable.");
    }
    if (role.isSystem) {
      throw new ConvexError("Un rôle système ne peut pas être supprimé.");
    }
    const assignedProfile = await ctx.db
      .query("profileRoles")
      .withIndex("by_role", (q) => q.eq("roleId", role._id))
      .first();
    if (assignedProfile) {
      throw new ConvexError("Retirez ce rôle des profils avant de le supprimer.");
    }

    await ctx.db.delete(role._id);
    return null;
  },
});

export const updateSubscriptionStatus = mutation({
  args: { subscriptionId: v.id("subscriptions"), status: subscriptionStatus },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "subscriptions");
    const subscription = await ctx.db.get(args.subscriptionId);
    if (!subscription) {
      throw new ConvexError("Abonnement introuvable.");
    }
    await ctx.db.patch(subscription._id, {
      status: args.status,
      updatedAt: Date.now(),
    });
    return null;
  },
});
