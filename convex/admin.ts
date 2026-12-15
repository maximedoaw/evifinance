import { query } from "./_generated/server";
import { v } from "convex/values";
import { resolveAdminAccess } from "./adminAuth";

export const isCurrentUserAdmin = query({
  args: {},
  returns: v.boolean(),
  handler: async (ctx) => {
    const access = await resolveAdminAccess(ctx);
    return access.isAdmin;
  },
});

export const getCurrentUserAccess = query({
  args: {},
  returns: v.object({
    isAdmin: v.boolean(),
    isSuperAdmin: v.boolean(),
    permissions: v.array(
      v.union(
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
      ),
    ),
  }),
  handler: async (ctx) => {
    const access = await resolveAdminAccess(ctx);
    return {
      isAdmin: access.isAdmin,
      isSuperAdmin: access.isSuperAdmin,
      permissions: access.permissions,
    };
  },
});
