import { internalMutation } from "./_generated/server";
import { v } from "convex/values";

const categories = [
  { name: "Business", slug: "business", order: 1 },
  {
    name: "Banque / Bourses / Assurances",
    slug: "banque-bourses-assurances",
    order: 2,
  },
  {
    name: "Politiques publiques",
    slug: "politiques-publiques",
    order: 3,
  },
  {
    name: "Transports et Logistique",
    slug: "transports-et-logistique",
    order: 4,
  },
  {
    name: "Mines et Énergies",
    slug: "mines-et-energies",
    order: 5,
  },
  { name: "Télécoms", slug: "telecoms", order: 6 },
] as const;

export const upsertDefaultCategories = internalMutation({
  args: {},
  returns: v.object({
    created: v.number(),
    updated: v.number(),
    total: v.number(),
  }),
  handler: async (ctx) => {
    let created = 0;
    let updated = 0;

    for (const category of categories) {
      const existing = await ctx.db
        .query("categories")
        .withIndex("by_slug", (q) => q.eq("slug", category.slug))
        .unique();
      const values = {
        name: category.name,
        order: category.order,
        showInMenu: true,
        showOnHome: true,
        status: "published" as const,
      };

      if (existing) {
        const hasChanges =
          existing.name !== values.name ||
          existing.order !== values.order ||
          !existing.showInMenu ||
          !existing.showOnHome ||
          existing.status !== values.status;
        if (hasChanges) {
          await ctx.db.patch(existing._id, values);
          updated += 1;
        }
      } else {
        await ctx.db.insert("categories", {
          ...values,
          slug: category.slug,
        });
        created += 1;
      }
    }

    return { created, updated, total: categories.length };
  },
});
