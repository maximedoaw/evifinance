import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const articleStatus = v.union(
  v.literal("draft"),
  v.literal("review"),
  v.literal("scheduled"),
  v.literal("published"),
  v.literal("archived"),
);

const publicationStatus = v.union(
  v.literal("draft"),
  v.literal("published"),
  v.literal("archived"),
);

const advertisementStatus = v.union(
  v.literal("draft"),
  v.literal("active"),
  v.literal("paused"),
  v.literal("archived"),
);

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

const seoFields = {
  title: v.optional(v.string()),
  description: v.optional(v.string()),
  canonicalUrl: v.optional(v.string()),
  noIndex: v.optional(v.boolean()),
};

const schema = defineSchema({
  profiles: defineTable({
    userId: v.string(),
    email: v.optional(v.string()),
    name: v.string(),
    authorName: v.optional(v.string()),
    phone: v.optional(v.string()),
    avatarId: v.optional(v.id("media")),
    bio: v.optional(v.string()),
    socials: v.optional(
      v.object({
        website: v.optional(v.string()),
        facebook: v.optional(v.string()),
        x: v.optional(v.string()),
        linkedin: v.optional(v.string()),
        instagram: v.optional(v.string()),
      }),
    ),
    status: v.union(
      v.literal("active"),
      v.literal("suspended"),
      v.literal("deleted"),
    ),
    membershipTier: v.optional(
      v.union(v.literal("free"), v.literal("premium")),
    ),
    membershipTierExpiresAt: v.optional(v.number()),
    adminPermissions: v.optional(v.array(adminPermission)),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .searchIndex("search_name", { searchField: "name" }),

  authIdentities: defineTable({
    clerkUserId: v.string(),
    appUserId: v.string(),
    email: v.string(),
    createdAt: v.number(),
  })
    .index("by_clerkUserId", ["clerkUserId"])
    .index("by_appUserId", ["appUserId"]),

  roles: defineTable({
    key: v.string(),
    name: v.string(),
    description: v.optional(v.string()),
    permissions: v.array(v.string()),
    isSystem: v.boolean(),
  })
    .index("by_key", ["key"])
    .searchIndex("search_name", { searchField: "name" }),

  profileRoles: defineTable({
    profileId: v.id("profiles"),
    roleId: v.id("roles"),
    assignedBy: v.string(),
    assignedAt: v.number(),
  })
    .index("by_profile", ["profileId"])
    .index("by_role", ["roleId"])
    .index("by_profile_and_role", ["profileId", "roleId"]),

  articles: defineTable({
    title: v.string(),
    searchText: v.string(),
    slug: v.string(),
    excerpt: v.string(),
    excerptContent: v.optional(v.any()),
    content: v.any(),
    coverImageId: v.optional(v.id("media")),
    coverCaption: v.optional(v.string()),
    categoryId: v.id("categories"),
    authorId: v.string(),
    status: articleStatus,
    isPremium: v.boolean(),
    isFeatured: v.boolean(),
    isPinned: v.boolean(),
    publishedAt: v.optional(v.number()),
    scheduledAt: v.optional(v.number()),
    readingTime: v.number(),
    views: v.number(),
    seo: v.optional(v.object(seoFields)),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_createdAt", ["createdAt"])
    .index("by_status_publishedAt", ["status", "publishedAt"])
    .index("by_status_and_isFeatured_and_publishedAt", [
      "status",
      "isFeatured",
      "publishedAt",
    ])
    .index("by_category", ["categoryId", "publishedAt"])
    .index("by_category_and_createdAt", ["categoryId", "createdAt"])
    .index("by_category_status_publishedAt", [
      "categoryId",
      "status",
      "publishedAt",
    ])
    .index("by_author", ["authorId", "publishedAt"])
    .searchIndex("search_title", {
      searchField: "searchText",
      filterFields: ["categoryId", "status", "isPremium"],
    }),

  categories: defineTable({
    name: v.string(),
    slug: v.string(),
    description: v.optional(v.string()),
    parentId: v.optional(v.id("categories")),
    order: v.number(),
    color: v.optional(v.string()),
    showInMenu: v.boolean(),
    showOnHome: v.boolean(),
    status: publicationStatus,
  })
    .index("by_slug", ["slug"])
    .index("by_parent_and_order", ["parentId", "order"])
    .index("by_status_showInMenu_order", [
      "status",
      "showInMenu",
      "order",
    ])
    .index("by_status_showOnHome_order", [
      "status",
      "showOnHome",
      "order",
    ])
    .searchIndex("search_name", {
      searchField: "name",
      filterFields: ["status"],
    }),

  tags: defineTable({
    name: v.string(),
    slug: v.string(),
    description: v.optional(v.string()),
  })
    .index("by_slug", ["slug"])
    .searchIndex("search_name", { searchField: "name" }),

  countries: defineTable({
    name: v.string(),
    slug: v.string(),
    isoCode: v.optional(v.string()),
  })
    .index("by_slug", ["slug"])
    .index("by_isoCode", ["isoCode"]),

  articleCategories: defineTable({
    articleId: v.id("articles"),
    categoryId: v.id("categories"),
  })
    .index("by_article", ["articleId"])
    .index("by_category", ["categoryId"])
    .index("by_article_and_category", ["articleId", "categoryId"]),

  articleTags: defineTable({
    articleId: v.id("articles"),
    tagId: v.id("tags"),
  })
    .index("by_article", ["articleId"])
    .index("by_tag", ["tagId"])
    .index("by_article_and_tag", ["articleId", "tagId"]),

  articleCountries: defineTable({
    articleId: v.id("articles"),
    countryId: v.id("countries"),
  })
    .index("by_article", ["articleId"])
    .index("by_country", ["countryId"])
    .index("by_article_and_country", ["articleId", "countryId"]),

  media: defineTable({
    storageId: v.id("_storage"),
    fileName: v.string(),
    contentType: v.string(),
    size: v.number(),
    alt: v.string(),
    width: v.optional(v.number()),
    height: v.optional(v.number()),
    uploadedBy: v.string(),
    createdAt: v.number(),
  })
    .index("by_uploader", ["uploadedBy"])
    .index("by_storageId", ["storageId"]),

  homeLayout: defineTable({
    key: v.string(),
    blocks: v.array(
      v.object({
        key: v.string(),
        type: v.union(
          v.literal("hero"),
          v.literal("latest"),
          v.literal("category"),
          v.literal("magazine"),
          v.literal("breakingNews"),
        ),
        title: v.optional(v.string()),
        categoryId: v.optional(v.id("categories")),
        articleIds: v.optional(v.array(v.id("articles"))),
        order: v.number(),
        enabled: v.boolean(),
      }),
    ),
    updatedBy: v.string(),
    updatedAt: v.number(),
  }).index("by_key", ["key"]),

  breakingNews: defineTable({
    title: v.string(),
    articleId: v.optional(v.id("articles")),
    url: v.optional(v.string()),
    startsAt: v.number(),
    endsAt: v.optional(v.number()),
    status: v.union(
      v.literal("scheduled"),
      v.literal("active"),
      v.literal("archived"),
    ),
    createdBy: v.string(),
  })
    .index("by_status_and_startsAt", ["status", "startsAt"])
    .index("by_article", ["articleId"])
    .searchIndex("search_title", { searchField: "title", filterFields: ["status"] }),

  videos: defineTable({
    title: v.string(),
    description: v.optional(v.string()),
    youtubeUrl: v.string(),
    videoId: v.string(),
    status: publicationStatus,
    createdBy: v.string(),
    updatedBy: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_videoId", ["videoId"])
    .index("by_createdAt", ["createdAt"])
    .index("by_status_and_createdAt", ["status", "createdAt"])
    .searchIndex("search_title", {
      searchField: "title",
      filterFields: ["status"],
    }),

  advertisements: defineTable({
    title: v.string(),
    imageId: v.id("media"),
    destinationUrl: v.string(),
    status: advertisementStatus,
    startsAt: v.optional(v.number()),
    endsAt: v.optional(v.number()),
    seedKey: v.optional(v.string()),
    createdBy: v.string(),
    updatedBy: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_createdAt", ["createdAt"])
    .index("by_status_and_createdAt", ["status", "createdAt"])
    .index("by_status_and_endsAt", ["status", "endsAt"])
    .index("by_seedKey", ["seedKey"])
    .searchIndex("search_title", {
      searchField: "title",
      filterFields: ["status"],
    }),

  pages: defineTable({
    title: v.string(),
    slug: v.string(),
    content: v.any(),
    status: publicationStatus,
    seo: v.optional(v.object(seoFields)),
    publishedAt: v.optional(v.number()),
    updatedBy: v.string(),
    updatedAt: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_status_and_publishedAt", ["status", "publishedAt"])
    .searchIndex("search_title", {
      searchField: "title",
      filterFields: ["status"],
    }),

  settings: defineTable({
    key: v.string(),
    value: v.any(),
    isPublic: v.boolean(),
    updatedBy: v.string(),
    updatedAt: v.number(),
  }).index("by_key", ["key"]),

  magazines: defineTable({
    type: v.union(v.literal("biweekly"), v.literal("special")),
    issueNumber: v.string(),
    title: v.string(),
    slug: v.string(),
    issueDate: v.number(),
    coverImageId: v.optional(v.id("media")),
    pdfStorageId: v.optional(v.id("_storage")),
    isPremium: v.optional(v.boolean()),
    summary: v.optional(v.string()),
    price: v.optional(v.number()),
    currency: v.optional(v.string()),
    status: publicationStatus,
    createdAt: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_createdAt", ["createdAt"])
    .index("by_pdfStorageId", ["pdfStorageId"])
    .index("by_status_and_issueDate", ["status", "issueDate"]),

  folders: defineTable({
    title: v.string(),
    slug: v.string(),
    coverImageId: v.optional(v.id("media")),
    description: v.string(),
    status: publicationStatus,
    publishedAt: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_status_and_publishedAt", ["status", "publishedAt"]),

  folderArticles: defineTable({
    folderId: v.id("folders"),
    articleId: v.id("articles"),
    order: v.number(),
  })
    .index("by_folder_and_order", ["folderId", "order"])
    .index("by_article", ["articleId"])
    .index("by_folder_and_article", ["folderId", "articleId"]),

  contactPeople: defineTable({
    name: v.string(),
    position: v.string(),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
    order: v.number(),
    isVisible: v.boolean(),
  }).index("by_order", ["order"]),

  plans: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    price: v.number(),
    currency: v.string(),
    interval: v.union(v.literal("month"), v.literal("year")),
    durationDays: v.number(),
    benefits: v.array(v.string()),
    isActive: v.boolean(),
    order: v.number(),
  })
    .index("by_active_and_order", ["isActive", "order"])
    .index("by_interval", ["interval"]),

  subscriptions: defineTable({
    userId: v.string(),
    planId: v.id("plans"),
    status: v.union(
      v.literal("active"),
      v.literal("grace"),
      v.literal("expired"),
      v.literal("canceled"),
    ),
    startsAt: v.number(),
    endsAt: v.number(),
    graceEndsAt: v.optional(v.number()),
    source: v.union(
      v.literal("pawapay"),
      v.literal("manual"),
      v.literal("complimentary"),
    ),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_status_end", ["status", "endsAt"]),

  payments: defineTable({
    depositId: v.string(),
    userId: v.string(),
    planId: v.id("plans"),
    amount: v.number(),
    currency: v.string(),
    provider: v.union(v.literal("pawapay"), v.literal("manual")),
    phoneMasked: v.optional(v.string()),
    status: v.union(
      v.literal("pending"),
      v.literal("succeeded"),
      v.literal("failed"),
      v.literal("canceled"),
      v.literal("refunded"),
    ),
    failureCode: v.optional(v.string()),
    providerReference: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
    completedAt: v.optional(v.number()),
  })
    .index("by_depositId", ["depositId"])
    .index("by_user", ["userId"])
    .index("by_status_and_createdAt", ["status", "createdAt"]),

  userSessions: defineTable({
    userId: v.string(),
    sessionId: v.string(),
    device: v.optional(v.string()),
    lastSeen: v.number(),
    revokedAt: v.optional(v.number()),
  })
    .index("by_user", ["userId"])
    .index("by_sessionId", ["sessionId"]),

  newsletterSubscribers: defineTable({
    email: v.string(),
    userId: v.optional(v.string()),
    status: v.union(
      v.literal("pending"),
      v.literal("subscribed"),
      v.literal("unsubscribed"),
    ),
    source: v.optional(v.string()),
    consentedAt: v.number(),
    unsubscribedAt: v.optional(v.number()),
  })
    .index("by_email", ["email"])
    .index("by_user", ["userId"])
    .index("by_status", ["status"]),

  contactMessages: defineTable({
    category: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    subscriptionNumber: v.optional(v.string()),
    subject: v.string(),
    message: v.string(),
    isProcessed: v.boolean(),
    processedAt: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_processed_and_createdAt", ["isProcessed", "createdAt"])
    .index("by_email", ["email"]),
});

export default schema;
