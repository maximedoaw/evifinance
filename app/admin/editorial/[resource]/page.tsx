import { notFound } from "next/navigation";

import { EditorialManager } from "@/components/admin/editorial-manager";

const editorialResources = [
  "articles",
  "categories",
  "tags",
  "pages",
  "breaking-news",
] as const;

type EditorialResource = (typeof editorialResources)[number];

export function generateStaticParams() {
  return editorialResources.map((resource) => ({ resource }));
}

export default async function EditorialResourcePage({
  params,
}: {
  params: Promise<{ resource: string }>;
}) {
  const { resource } = await params;
  if (!editorialResources.includes(resource as EditorialResource)) {
    notFound();
  }

  return <EditorialManager resource={resource as EditorialResource} />;
}
