import { internal } from "./_generated/api";
import {
  internalAction,
  internalMutation,
  internalQuery,
} from "./_generated/server";
import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";

const demoImages = [
  {
    categorySlug: "business",
    fileName: "demo-business-office.jpg",
    url: "https://live.staticflickr.com/3328/3521170397_4b98010637_b.jpg",
    title: "Nimbuzz Argentina - Office",
    creator: "Nimbuzz",
    source: "https://www.flickr.com/photos/9078261@N07/3521170397",
    licenseVersion: "2.0",
    alt: "Espace de travail dans un bureau d’entreprise.",
  },
  {
    categorySlug: "banque-bourses-assurances",
    fileName: "demo-finance-savings.jpg",
    url: "https://live.staticflickr.com/5235/5857006789_6b6f05eb5f_b.jpg",
    title: "Piggy Bank Looking at Laptop",
    creator: "Images_of_Money",
    source: "https://www.flickr.com/photos/59937401@N07/5857006789",
    licenseVersion: "2.0",
    alt: "Tirelire devant un ordinateur portable, illustration de l’épargne.",
  },
  {
    categorySlug: "politiques-publiques",
    fileName: "demo-public-policy-city-hall.jpg",
    url: "https://live.staticflickr.com/7154/6496355073_b7d4e5d358_b.jpg",
    title: "The West Virginia State Capitol Building in Charleston, WV",
    creator: "o palsson",
    source: "https://www.flickr.com/photos/45713725@N00/6496355073",
    licenseVersion: "2.0",
    alt: "Bâtiment du capitole de Virginie-Occidentale, illustration d’une institution publique.",
  },
  {
    categorySlug: "transports-et-logistique",
    fileName: "demo-logistics-container-trucks.jpg",
    url: "https://live.staticflickr.com/185/422603859_a9535adc2a_b.jpg",
    title: "Container trucks on an American highway",
    creator: "futureatlas.com",
    source: "https://www.flickr.com/photos/87913776@N00/422603859",
    licenseVersion: "2.0",
    alt: "Camions porte-conteneurs circulant sur une autoroute.",
  },
  {
    categorySlug: "mines-et-energies",
    fileName: "demo-energy-solar-panels.jpg",
    url: "https://live.staticflickr.com/3736/9425363662_9390cd346b_b.jpg",
    title: "Black Rock Solar photovoltaic array at Pyramid Lake High School",
    creator: "Black Rock Solar",
    source: "https://www.flickr.com/photos/39145569@N07/9425363662",
    licenseVersion: "2.0",
    alt: "Champ de panneaux solaires photovoltaïques.",
  },
  {
    categorySlug: "telecoms",
    fileName: "demo-telecom-network-towers.jpg",
    url: "https://live.staticflickr.com/7927/46686385054_616b0a84e3.jpg",
    title: "Network Web in the world and Telecom Network towers",
    creator: "Cerillion",
    source: "https://www.flickr.com/photos/156175444@N02/46686385054",
    licenseVersion: "2.0",
    alt: "Illustration de réseaux de télécommunication et de tours réseau.",
  },
] as const;

const imageArgs = v.array(
  v.object({
    categorySlug: v.string(),
    fileName: v.string(),
    storageId: v.id("_storage"),
    contentType: v.string(),
    size: v.number(),
    alt: v.string(),
    caption: v.string(),
  }),
);

type ExistingDemoImage = {
  fileName: string;
  storageId: Id<"_storage">;
  contentType: string;
  size: number;
  alt: string;
};

type AttachResult = {
  articlesFound: number;
  articlesUpdated: number;
  imagesCreated: number;
};

type SeedResult = AttachResult & {
  imagesReused: number;
};

export const listExisting = internalQuery({
  args: {},
  returns: v.array(
    v.object({
      fileName: v.string(),
      storageId: v.id("_storage"),
      contentType: v.string(),
      size: v.number(),
      alt: v.string(),
    }),
  ),
  handler: async (ctx) => {
    const media = await ctx.db
      .query("media")
      .withIndex("by_uploader", (q) => q.eq("uploadedBy", "Axe Capital-demo"))
      .take(20);

    return media
      .filter((item) => demoImages.some((image) => image.fileName === item.fileName))
      .map((item) => ({
        fileName: item.fileName,
        storageId: item.storageId,
        contentType: item.contentType,
        size: item.size,
        alt: item.alt,
      }));
  },
});

export const attach = internalMutation({
  args: { images: imageArgs },
  returns: v.object({
    articlesFound: v.number(),
    articlesUpdated: v.number(),
    imagesCreated: v.number(),
  }),
  handler: async (ctx, args) => {
    const existingMedia = await ctx.db
      .query("media")
      .withIndex("by_uploader", (q) => q.eq("uploadedBy", "Axe Capital-demo"))
      .take(20);
    const mediaByName = new Map(
      existingMedia.map((item) => [item.fileName, item] as const),
    );
    let imagesCreated = 0;
    let articlesFound = 0;
    let articlesUpdated = 0;

    for (const image of args.images) {
      const existing = mediaByName.get(image.fileName);
      const mediaId =
        existing?._id ??
        (await ctx.db.insert("media", {
          storageId: image.storageId,
          fileName: image.fileName,
          contentType: image.contentType,
          size: image.size,
          alt: image.alt,
          uploadedBy: "Axe Capital-demo",
          createdAt: Date.now(),
        }));

      if (!existing) {
        imagesCreated += 1;
      }

      const category = await ctx.db
        .query("categories")
        .withIndex("by_slug", (q) => q.eq("slug", image.categorySlug))
        .unique();
      if (!category) {
        throw new Error(`Missing demo image category: ${image.categorySlug}`);
      }

      const articles = await ctx.db
        .query("articles")
        .withIndex("by_category", (q) => q.eq("categoryId", category._id))
        .take(20);
      const demoArticles = articles.filter(
        (article) => article.authorId === "Axe Capital-demo",
      );
      if (demoArticles.length === 0) {
        throw new Error(`No demo articles found for: ${image.categorySlug}`);
      }

      articlesFound += demoArticles.length;
      for (const article of demoArticles) {
        if (article.coverImageId) {
          continue;
        }
        await ctx.db.patch(article._id, {
          coverImageId: mediaId,
          coverCaption: image.caption,
          updatedAt: Date.now(),
        });
        articlesUpdated += 1;
      }
    }

    return { articlesFound, articlesUpdated, imagesCreated };
  },
});

export const seed = internalAction({
  args: {},
  returns: v.object({
    articlesFound: v.number(),
    articlesUpdated: v.number(),
    imagesCreated: v.number(),
    imagesReused: v.number(),
  }),
  handler: async (ctx): Promise<SeedResult> => {
    const existing: ExistingDemoImage[] = await ctx.runQuery(
      internal.seedDemoImages.listExisting,
      {},
    );
    const existingByName = new Map(
      existing.map((image) => [image.fileName, image] as const),
    );
    const images: {
      categorySlug: string;
      fileName: string;
      storageId: Id<"_storage">;
      contentType: string;
      size: number;
      alt: string;
      caption: string;
    }[] = [];
    const pendingImages: {
      image: (typeof demoImages)[number];
      blob: Blob;
      contentType: string;
    }[] = [];

    for (const image of demoImages) {
      const storedImage = existingByName.get(image.fileName);
      if (storedImage) {
        images.push({
          categorySlug: image.categorySlug,
          fileName: image.fileName,
          storageId: storedImage.storageId,
          contentType: storedImage.contentType,
          size: storedImage.size,
          alt: storedImage.alt,
          caption: getAttribution(image),
        });
        continue;
      }

      const response = await fetch(image.url, {
        headers: { Accept: "image/jpeg,image/png,image/webp" },
      });
      if (!response.ok) {
        throw new Error(
          `Unable to download demo image ${image.fileName}: ${response.status}`,
        );
      }

      const blob = await response.blob();
      const contentType = (
        response.headers.get("content-type") ?? blob.type
      )
        .split(";")[0]
        .trim()
        .toLowerCase();
      if (!["image/jpeg", "image/png", "image/webp"].includes(contentType)) {
        throw new Error(
          `Unsupported content type for ${image.fileName}: ${contentType || "missing"}`,
        );
      }
      if (blob.size > 10 * 1024 * 1024) {
        throw new Error(`Demo image exceeds 10 MB: ${image.fileName}`);
      }

      pendingImages.push({
        image,
        blob,
        contentType,
      });
    }

    for (const { image, blob, contentType } of pendingImages) {
      images.push({
        categorySlug: image.categorySlug,
        fileName: image.fileName,
        storageId: await ctx.storage.store(blob),
        contentType,
        size: blob.size,
        alt: image.alt,
        caption: getAttribution(image),
      });
    }

    const result: AttachResult = await ctx.runMutation(
      internal.seedDemoImages.attach,
      { images },
    );

    return {
      ...result,
      imagesReused: demoImages.length - result.imagesCreated,
    };
  },
});

function getAttribution(image: (typeof demoImages)[number]) {
  const licenseUrl = `https://creativecommons.org/licenses/by/${image.licenseVersion}/`;
  return `Photo « ${image.title} » — ${image.creator}, CC BY ${image.licenseVersion}. Source : ${image.source} · Licence : ${licenseUrl}`;
}
