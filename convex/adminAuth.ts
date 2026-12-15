import { ConvexError } from "convex/values";

import { getCurrentAppUser } from "./auth";
import { env, type MutationCtx, type QueryCtx } from "./_generated/server";

export const adminPermissionValues = [
  "articles",
  "categories",
  "tags",
  "pages",
  "breakingNews",
  "videos",
  "advertisements",
  "magazines",
  "profiles",
  "roles",
  "subscriptions",
] as const;

export type AdminPermission = (typeof adminPermissionValues)[number];

export async function resolveAdminAccess(ctx: QueryCtx | MutationCtx) {
  const adminEmail = env.ADMIN_EMAIL?.trim().toLowerCase();
  const user = await getCurrentAppUser(ctx);
  const isVerified = user?.identity.emailVerified === true;
  const isSuperAdmin = Boolean(
    isVerified &&
      adminEmail &&
      user?.identity.email?.trim().toLowerCase() === adminEmail,
  );

  if (!user || !isVerified) {
    return {
      user,
      isAdmin: false,
      isSuperAdmin: false,
      permissions: [] as AdminPermission[],
    };
  }

  if (isSuperAdmin) {
    return {
      user,
      isAdmin: true,
      isSuperAdmin: true,
      permissions: [...adminPermissionValues],
    };
  }

  const profile = await ctx.db
    .query("profiles")
    .withIndex("by_user", (q) => q.eq("userId", user.appUserId))
    .unique();
  const permissions = profile?.status === "active"
    ? (profile.adminPermissions ?? [])
    : [];

  return {
    user,
    isAdmin: permissions.length > 0,
    isSuperAdmin: false,
    permissions,
  };
}

export async function requireAdmin(
  ctx: QueryCtx | MutationCtx,
  permission?: AdminPermission | readonly AdminPermission[],
) {
  const access = await resolveAdminAccess(ctx);
  if (!access.isAdmin || !access.user) {
    throw new ConvexError("Forbidden");
  }

  if (!access.isSuperAdmin) {
    const requiredPermissions = permission
      ? Array.isArray(permission)
        ? permission
        : [permission]
      : [];
    if (
      requiredPermissions.length === 0 ||
      !requiredPermissions.some((item) => access.permissions.includes(item))
    ) {
      throw new ConvexError("Forbidden");
    }
  }

  return access.user;
}
