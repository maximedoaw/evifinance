"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  useMutation,
  usePaginatedQuery,
  useQuery,
} from "convex/react";
import {
  Archive,
  FileText,
  LoaderCircle,
  Megaphone,
  Pencil,
  Plus,
  Search,
  Tags,
  Trash2,
  X,
} from "lucide-react";
import type { FunctionReturnType } from "convex/server";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import { slugify } from "@/lib/categories";
import { ArticleRichTextEditor } from "@/components/admin/article-rich-text-editor";
import { CategoryOrderManager } from "@/components/admin/category-order-manager";
import { ImageCropField } from "@/components/admin/image-crop-field";
import {
  AdminListViewToggle,
  useAdminListView,
} from "@/components/admin/list-view-toggle";

type EditorialResource =
  | "articles"
  | "categories"
  | "tags"
  | "pages"
  | "breaking-news";
type ArticleSummary = FunctionReturnType<
  typeof api.adminEditorial.listArticles
>["page"][number];
type CategorySummary = FunctionReturnType<
  typeof api.adminEditorial.listCategories
>["page"][number];
type TagSummary = FunctionReturnType<
  typeof api.adminEditorial.listTags
>["page"][number];
type SelectedArticleTag = {
  _id: Id<"tags">;
  name: string;
};
type ArticleKeyword = {
  name: string;
  tagId: Id<"tags"> | null;
};
type PageSummary = FunctionReturnType<
  typeof api.adminEditorial.listPages
>["page"][number];
type BreakingNewsSummary = FunctionReturnType<
  typeof api.adminEditorial.listBreakingNews
>["page"][number];

type FormItem = {
  article?: Doc<"articles">;
  category?: CategorySummary;
  tag?: TagSummary;
  page?: Doc<"pages">;
  breakingNews?: BreakingNewsSummary;
};

type PendingEditorialAction = {
  id: string;
  type: "archive" | "delete";
};

const resourceInfo: Record<
  EditorialResource,
  { title: string; description: string; noun: string; icon: typeof FileText }
> = {
  articles: {
    title: "Articles",
    description: "Rédigez, classez et publiez les articles Axe Eco.",
    noun: "article",
    icon: FileText,
  },
  categories: {
    title: "Catégories",
    description: "Organisez les articles et les rubriques du site.",
    noun: "catégorie",
    icon: FileText,
  },
  tags: {
    title: "Tags",
    description: "Gérez les mots-clés associés aux contenus éditoriaux.",
    noun: "tag",
    icon: Tags,
  },
  pages: {
    title: "Pages",
    description: "Gérez les pages institutionnelles et éditoriales.",
    noun: "page",
    icon: FileText,
  },
  "breaking-news": {
    title: "Brèves",
    description: "Programmez et archivez les actualités de la barre d’information.",
    noun: "brève",
    icon: Megaphone,
  },
};

const editorialNavigation: { label: string; href: string }[] = [
  { label: "Articles", href: "/admin/editorial/articles" },
  { label: "Catégories", href: "/admin/editorial/categories" },
  { label: "Tags", href: "/admin/editorial/tags" },
  { label: "Pages", href: "/admin/editorial/pages" },
  { label: "Brèves", href: "/admin/editorial/breaking-news" },
];

export function EditorialManager({
  resource,
}: {
  resource: EditorialResource;
}) {
  const [viewMode, setViewMode] = useAdminListView();
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editorSession, setEditorSession] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingAction, setPendingAction] =
    useState<PendingEditorialAction | null>(null);
  const [isActionPending, setIsActionPending] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] =
    useState<Id<"categories"> | null>(null);
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  const articlesPage = usePaginatedQuery(
    api.adminEditorial.listArticles,
    resource === "articles"
      ? {
          searchTerm: debouncedSearchTerm,
          categoryId: selectedCategoryId,
          featuredOnly,
          sortDirection,
        }
      : "skip",
    { initialNumItems: 20 },
  );
  const categoriesPage = usePaginatedQuery(
    api.adminEditorial.listCategories,
    resource === "categories" ? { searchTerm: debouncedSearchTerm } : "skip",
    { initialNumItems: 20 },
  );
  const tagsPage = usePaginatedQuery(
    api.adminEditorial.listTags,
    resource === "tags" ? { searchTerm: debouncedSearchTerm } : "skip",
    { initialNumItems: 20 },
  );
  const pagesPage = usePaginatedQuery(
    api.adminEditorial.listPages,
    resource === "pages" ? { searchTerm: debouncedSearchTerm } : "skip",
    { initialNumItems: 20 },
  );
  const breakingNewsPage = usePaginatedQuery(
    api.adminEditorial.listBreakingNews,
    resource === "breaking-news"
      ? { searchTerm: debouncedSearchTerm }
      : "skip",
    { initialNumItems: 20 },
  );
  const categoryOptions = useQuery(api.adminEditorial.listCategoryOptions, {});
  const articleTagOptions = useQuery(
    api.adminEditorial.listArticleTagOptions,
    resource === "articles" ? {} : "skip",
  );
  const selectedArticle = articlesPage.results.find(
    (item) => item._id === editingId,
  );
  const selectedPage = pagesPage.results.find((item) => item._id === editingId);
  const articleDetail = useQuery(
    api.adminEditorial.getArticleForEdit,
    resource === "articles" && selectedArticle
      ? { articleId: selectedArticle._id }
      : "skip",
  );
  const articleTagsForEdit = useQuery(
    api.adminEditorial.getArticleTagsForEdit,
    resource === "articles" && selectedArticle
      ? { articleId: selectedArticle._id }
      : "skip",
  );
  const pageDetail = useQuery(
    api.adminEditorial.getPageForEdit,
    resource === "pages" && selectedPage ? { pageId: selectedPage._id } : "skip",
  );
  const articleImage = useQuery(
    api.adminEditorial.getImageUrlForEdit,
    resource === "articles" && articleDetail?.coverImageId
      ? { mediaId: articleDetail.coverImageId }
      : "skip",
  );

  const generateImageUploadUrl = useMutation(
    api.adminEditorial.generateImageUploadUrl,
  );
  const registerUploadedImage = useMutation(
    api.adminEditorial.registerUploadedImage,
  );
  const createArticle = useMutation(api.adminEditorial.createArticle);
  const updateArticle = useMutation(api.adminEditorial.updateArticle);
  const archiveArticle = useMutation(api.adminEditorial.archiveArticle);
  const deleteArticle = useMutation(api.adminEditorial.deleteArticle);
  const createCategory = useMutation(api.adminEditorial.createCategory);
  const updateCategory = useMutation(api.adminEditorial.updateCategory);
  const archiveCategory = useMutation(api.adminEditorial.archiveCategory);
  const createTag = useMutation(api.adminEditorial.createTag);
  const updateTag = useMutation(api.adminEditorial.updateTag);
  const deleteTag = useMutation(api.adminEditorial.deleteTag);
  const createPage = useMutation(api.adminEditorial.createPage);
  const updatePage = useMutation(api.adminEditorial.updatePage);
  const archivePage = useMutation(api.adminEditorial.archivePage);
  const createBreakingNews = useMutation(
    api.adminEditorial.createBreakingNews,
  );
  const updateBreakingNews = useMutation(
    api.adminEditorial.updateBreakingNews,
  );
  const archiveBreakingNews = useMutation(
    api.adminEditorial.archiveBreakingNews,
  );

  useEffect(() => {
    const timeout = window.setTimeout(
      () => setDebouncedSearchTerm(searchTerm.trim()),
      250,
    );
    return () => window.clearTimeout(timeout);
  }, [searchTerm]);

  const info = resourceInfo[resource];
  const rows = getRows(resource, {
    articles: articlesPage.results,
    categories: categoriesPage.results,
    tags: tagsPage.results,
    pages: pagesPage.results,
    breakingNews: breakingNewsPage.results,
  });
  const categories =
    categoryOptions?.filter((category) => category.status !== "archived") ?? [];
  const displayCategories = (categoryOptions ?? [])
    .filter(
      (category) =>
        category.status === "published" &&
        (category.showInMenu || category.showOnHome),
    )
    .sort(
      (left, right) =>
        left.order - right.order || left.name.localeCompare(right.name, "fr"),
    );
  const displayCategoryOrderKey = displayCategories
    .map((category) => category._id)
    .join("|");
  const currentPageStatus =
    resource === "articles"
      ? articlesPage.status
      : resource === "categories"
        ? categoriesPage.status
        : resource === "tags"
          ? tagsPage.status
          : resource === "pages"
            ? pagesPage.status
            : breakingNewsPage.status;

  function openCreateDialog() {
    setEditingId(null);
    setEditorSession((session) => session + 1);
    setErrorMessage(null);
    setIsEditorOpen(true);
  }

  function openEditDialog(id: string) {
    setEditingId(id);
    setEditorSession((session) => session + 1);
    setErrorMessage(null);
    setIsEditorOpen(true);
  }

  function closeEditor() {
    setIsEditorOpen(false);
    setEditingId(null);
    setErrorMessage(null);
  }

  async function saveEditorialEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setIsSaving(true);
    const formData = new FormData(event.currentTarget);
    const value = (name: string) => String(formData.get(name) ?? "");
    const checked = (name: string) => formData.get(name) === "on";

    try {
      if (resource === "articles") {
        if (formData.get("coverImageCropPending") === "true") {
          throw new Error("Validez ou annulez le recadrage de l’image avant d’enregistrer.");
        }
        const category = categories.find(
          (item) => item._id === value("categoryId"),
        );
        if (!category) {
          throw new Error("Choisissez une catégorie active.");
        }
        let coverImageId: Id<"media"> | null =
          selectedArticle && articleDetail?.coverImageId
            ? articleDetail.coverImageId
            : null;
        const selectedImage = formData.get("coverImage");
        if (selectedImage instanceof File && selectedImage.size > 0) {
          const allowedTypes = [
            "image/avif",
            "image/gif",
            "image/jpeg",
            "image/png",
            "image/webp",
          ];
          if (!allowedTypes.includes(selectedImage.type)) {
            throw new Error("Format refusé. Utilisez JPEG, PNG, WebP, GIF ou AVIF.");
          }
          if (selectedImage.size > 10 * 1024 * 1024) {
            throw new Error("L’image ne doit pas dépasser 10 Mo.");
          }

          const uploadUrl = await generateImageUploadUrl({});
          const uploadResponse = await fetch(uploadUrl, {
            method: "POST",
            headers: { "Content-Type": selectedImage.type },
            body: selectedImage,
          });
          if (!uploadResponse.ok) {
            throw new Error("Le téléversement de l’image a échoué.");
          }

          const uploadResult: unknown = await uploadResponse.json();
          if (
            typeof uploadResult !== "object" ||
            uploadResult === null ||
            !("storageId" in uploadResult) ||
            typeof uploadResult.storageId !== "string"
          ) {
            throw new Error("Convex n’a pas retourné l’identifiant de l’image.");
          }
          coverImageId = await registerUploadedImage({
            storageId: uploadResult.storageId as Id<"_storage">,
            fileName: selectedImage.name,
            alt: value("coverAlt"),
          });
        }

        const articleData = {
          title: value("title"),
          excerpt: value("excerpt"),
          excerptContent: value("excerptContent"),
          content: value("content"),
          coverImageId,
          coverCaption: value("coverCaption"),
          categoryId: category._id,
          status: value("status") as
            | "draft"
            | "review"
            | "scheduled"
            | "published"
            | "archived",
          isPremium: checked("isPremium"),
          isFeatured: checked("isFeatured"),
          isPinned: checked("isPinned"),
          readingTime: Number(value("readingTime")),
          tagIds: formData
            .getAll("tagIds")
            .filter((tagId): tagId is string => typeof tagId === "string")
            .map((tagId) => tagId as Id<"tags">),
          tagNames: formData
            .getAll("tagNames")
            .filter((tagName): tagName is string => typeof tagName === "string"),
        };
        if (selectedArticle) {
          await updateArticle({
            articleId: selectedArticle._id,
            ...articleData,
          });
        } else {
          await createArticle(articleData);
        }
      } else if (resource === "categories") {
        const selected = categoriesPage.results.find(
          (item) => item._id === editingId,
        );
        const nextCategoryOrder =
          Math.max(0, ...(categoryOptions ?? []).map(({ order }) => order)) + 1;
        const categoryData = {
          name: value("name"),
          description: value("description"),
          order: selected?.order ?? nextCategoryOrder,
          showInMenu: checked("showInMenu"),
          showOnHome: checked("showOnHome"),
          status: value("status") as "draft" | "published" | "archived",
        };
        if (selected) {
          await updateCategory({ categoryId: selected._id, ...categoryData });
        } else {
          await createCategory(categoryData);
        }
      } else if (resource === "tags") {
        const tagData = {
          name: value("name"),
          slug: value("slug"),
          description: value("description"),
        };
        const selected = tagsPage.results.find((item) => item._id === editingId);
        if (selected) {
          await updateTag({ tagId: selected._id, ...tagData });
        } else {
          await createTag(tagData);
        }
      } else if (resource === "pages") {
        const pageData = {
          title: value("title"),
          slug: value("slug"),
          content: value("content"),
          status: value("status") as "draft" | "published" | "archived",
        };
        if (selectedPage) {
          await updatePage({ pageId: selectedPage._id, ...pageData });
        } else {
          await createPage(pageData);
        }
      } else {
        const startsAt = new Date(value("startsAt")).getTime();
        const endsAtValue = value("endsAt");
        const newsData = {
          title: value("title"),
          url: value("url"),
          startsAt,
          endsAt: endsAtValue ? new Date(endsAtValue).getTime() : null,
          status: value("status") as
            | "scheduled"
            | "active"
            | "archived",
        };
        const selected = breakingNewsPage.results.find(
          (item) => item._id === editingId,
        );
        if (selected) {
          await updateBreakingNews({ newsId: selected._id, ...newsData });
        } else {
          await createBreakingNews(newsData);
        }
      }

      closeEditor();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : `Impossible d’enregistrer cette ${info.noun}.`,
      );
    } finally {
      setIsSaving(false);
    }
  }

  function requestEntryAction(id: string, type: PendingEditorialAction["type"]) {
    setActionError(null);
    setPendingAction({ id, type });
  }

  async function executePendingAction() {
    if (!pendingAction || isActionPending) {
      return;
    }

    setIsActionPending(true);
    setActionError(null);
    try {
      if (pendingAction.type === "delete") {
        if (resource === "articles") {
          const selected = articlesPage.results.find(
            (item) => item._id === pendingAction.id,
          );
          if (selected) await deleteArticle({ articleId: selected._id });
        } else if (resource === "tags") {
          const selected = tagsPage.results.find(
            (item) => item._id === pendingAction.id,
          );
          if (selected) await deleteTag({ tagId: selected._id });
        }
      } else {
        if (resource === "articles") {
          const selected = articlesPage.results.find(
            (item) => item._id === pendingAction.id,
          );
          if (selected) await archiveArticle({ articleId: selected._id });
        } else if (resource === "categories") {
          const selected = categoriesPage.results.find(
            (item) => item._id === pendingAction.id,
          );
          if (selected) await archiveCategory({ categoryId: selected._id });
        } else if (resource === "pages") {
          const selected = pagesPage.results.find(
            (item) => item._id === pendingAction.id,
          );
          if (selected) await archivePage({ pageId: selected._id });
        } else if (resource === "breaking-news") {
          const selected = breakingNewsPage.results.find(
            (item) => item._id === pendingAction.id,
          );
          if (selected) await archiveBreakingNews({ newsId: selected._id });
        }
      }
      setPendingAction(null);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : pendingAction.type === "delete"
            ? `Impossible de supprimer ce ${info.noun}.`
            : `Impossible d’archiver ce ${info.noun}.`,
      );
    } finally {
      setIsActionPending(false);
    }
  }

  const formItem: FormItem = {
    article: articleDetail ?? undefined,
    category: categoriesPage.results.find((item) => item._id === editingId),
    tag: tagsPage.results.find((item) => item._id === editingId),
    page: pageDetail ?? undefined,
    breakingNews: breakingNewsPage.results.find(
      (item) => item._id === editingId,
    ),
  };
  const isEditingDetailLoading =
    Boolean(editingId) &&
    ((resource === "articles" &&
      (articleDetail === undefined || articleTagsForEdit === undefined)) ||
      (resource === "pages" && pageDetail === undefined));
  const pendingActionTitle =
    rows.find((row) => row.id === pendingAction?.id)?.title ?? info.noun;

  function loadMore() {
    if (resource === "articles") articlesPage.loadMore(20);
    if (resource === "categories") categoriesPage.loadMore(20);
    if (resource === "tags") tagsPage.loadMore(20);
    if (resource === "pages") pagesPage.loadMore(20);
    if (resource === "breaking-news") breakingNewsPage.loadMore(20);
  }

  return (
    <section aria-labelledby="editorial-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-editorial-accent">
            Axe Eco · Administration
          </p>
          <h1
            className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl"
            id="editorial-title"
          >
            {info.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-meta">
            {info.description}
          </p>
        </div>
        <Badge className="gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-emerald-800">
          <span className="size-2 rounded-full bg-emerald-500" />
          Temps réel
        </Badge>
      </div>

      <nav
        aria-label="Pages éditoriales"
        className="mt-6 flex gap-1 overflow-x-auto border-b border-border"
      >
        {editorialNavigation.map((item) => {
          const active = item.href.endsWith(
            resource === "breaking-news" ? "/breaking-news" : `/${resource}`,
          );
          return (
            <Link
              aria-current={active ? "page" : undefined}
              className={`shrink-0 border-b-2 px-3 py-2.5 text-sm font-semibold transition-colors ${
                active
                  ? "border-editorial-accent text-editorial-accent"
                  : "border-transparent text-meta hover:text-ink"
              }`}
              href={item.href}
              key={item.href}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Rechercher {info.title.toLowerCase()}</span>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-meta"
          />
          <Input
            className="h-11 bg-white pl-10"
            maxLength={100}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder={`Rechercher ${info.title.toLowerCase()}…`}
            type="search"
            value={searchTerm}
          />
        </label>
        <Button
          className="h-11 shrink-0 gap-2 bg-brand px-4 text-white hover:bg-brand/90"
          onClick={openCreateDialog}
          type="button"
        >
          <Plus aria-hidden="true" className="size-4" />
          Créer {info.noun}
        </Button>
        <AdminListViewToggle onChange={setViewMode} view={viewMode} />
      </div>

      {resource === "articles" && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="space-y-1.5">
            <span className="block text-xs font-semibold text-meta">
              Mise en avant
            </span>
            <NativeSelect
              aria-label="Filtrer les articles à la une"
              className="w-full"
              onChange={(event) =>
                setFeaturedOnly(event.target.value === "featured")
              }
              value={featuredOnly ? "featured" : "all"}
            >
              <NativeSelectOption value="all">
                Tous les articles
              </NativeSelectOption>
              <NativeSelectOption value="featured">
                À la une sur l’accueil
              </NativeSelectOption>
            </NativeSelect>
          </label>
          <label className="space-y-1.5">
            <span className="block text-xs font-semibold text-meta">
              Filtrer par catégorie
            </span>
            <NativeSelect
              aria-label="Filtrer les articles par catégorie"
              className="w-full"
              onChange={(event) => {
                const category = categoryOptions?.find(
                  (item) => item._id === event.target.value,
                );
                setSelectedCategoryId(category?._id ?? null);
              }}
              value={selectedCategoryId ?? ""}
            >
              <NativeSelectOption value="">Toutes les catégories</NativeSelectOption>
              {[...(categoryOptions ?? [])]
                .sort((left, right) =>
                  left.name.localeCompare(right.name, "fr"),
                )
                .map((category) => (
                  <NativeSelectOption key={category._id} value={category._id}>
                    {category.name}
                  </NativeSelectOption>
                ))}
            </NativeSelect>
          </label>
          <label className="space-y-1.5">
            <span className="block text-xs font-semibold text-meta">
              Ordre chronologique
            </span>
            <NativeSelect
              aria-label="Trier les articles par date d’ajout"
              className="w-full"
              disabled={debouncedSearchTerm.length >= 2}
              onChange={(event) =>
                setSortDirection(event.target.value as "asc" | "desc")
              }
              value={sortDirection}
            >
              <NativeSelectOption value="desc">
                Du plus récent au plus ancien
              </NativeSelectOption>
              <NativeSelectOption value="asc">
                Du plus ancien au plus récent
              </NativeSelectOption>
            </NativeSelect>
            {debouncedSearchTerm.length >= 2 && (
              <span className="block text-xs text-meta">
                Les résultats de recherche restent classés par pertinence.
              </span>
            )}
          </label>
        </div>
      )}

      {resource === "categories" && displayCategories.length > 0 && (
        <CategoryOrderManager
          categories={displayCategories}
          key={displayCategoryOrderKey}
        />
      )}

      <p className="mt-3 text-xs text-meta" aria-live="polite">
        {rows.length} élément{rows.length === 1 ? "" : "s"} chargé
        {rows.length === 1 ? "" : "s"}
        {debouncedSearchTerm ? ` pour « ${debouncedSearchTerm} »` : ""}
      </p>

      {errorMessage && (
        <p
          className="mt-3 rounded-lg border border-editorial-red/25 bg-editorial-red/5 px-4 py-3 text-sm text-editorial-red"
          role="alert"
        >
          {errorMessage}
        </p>
      )}

      {currentPageStatus === "LoadingFirstPage" ? (
        <div className="flex min-h-52 items-center justify-center gap-2 text-sm text-meta">
          <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
          Chargement des contenus…
        </div>
      ) : rows.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-border bg-secondary/60 px-5 py-12 text-center">
          <p className="font-semibold text-ink">
            {debouncedSearchTerm
              ? "Aucun contenu correspondant"
              : `Aucun${resource === "articles" ? "" : "e"} ${info.noun} pour le moment`}
          </p>
          <p className="mt-1 text-sm text-meta">
            {debouncedSearchTerm
              ? "Essayez une autre recherche."
              : `Créez votre premier${resource === "articles" ? "" : "e"} ${info.noun} pour commencer.`}
          </p>
        </div>
      ) : (
        viewMode === "table" ? (
          <div className="mt-4 overflow-x-auto rounded-xl border border-border bg-white">
            <table
              aria-label={info.title}
              className="w-full min-w-[760px] text-left text-sm"
            >
              <thead className="bg-secondary/70 text-xs uppercase tracking-wide text-meta">
                <tr>
                  <th className="px-4 py-3 font-semibold">Contenu</th>
                  <th className="px-4 py-3 font-semibold">Identifiant</th>
                  <th className="px-4 py-3 font-semibold">Statut</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((row) => (
                  <tr className="align-middle" key={row.id}>
                    <td className="max-w-[32rem] px-4 py-3">
                      <p className="truncate font-semibold text-ink">
                        {row.title}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-meta">
                        {row.subtitle}
                      </p>
                    </td>
                    <td className="max-w-64 px-4 py-3 font-mono text-xs text-meta">
                      <span className="block truncate">
                        {row.slug ? `/${row.slug}` : "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {row.status ? (
                        <StatusBadge status={row.status} />
                      ) : (
                        <span className="text-xs text-meta">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          aria-label={`Modifier ${row.title}`}
                          className="size-8 text-brand"
                          onClick={() => openEditDialog(row.id)}
                          size="icon"
                          type="button"
                          variant="ghost"
                        >
                          <Pencil aria-hidden="true" className="size-4" />
                        </Button>
                        <EditorialRowActions
                          onArchive={() =>
                            requestEntryAction(row.id, "archive")
                          }
                          onDelete={() =>
                            requestEntryAction(row.id, "delete")
                          }
                          resource={resource}
                          title={row.title}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <ul className="mt-4 grid gap-3 xl:grid-cols-2">
            {rows.map((row) => (
              <li
                className="flex min-w-0 items-start justify-between gap-3 rounded-xl border border-border bg-white p-4 transition-shadow hover:shadow-sm"
                key={row.id}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="line-clamp-2 font-bold leading-5 text-ink">
                      {row.title}
                    </h2>
                    {row.status && <StatusBadge status={row.status} />}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-meta">
                    {row.subtitle}
                  </p>
                  {row.slug && (
                    <p className="mt-2 truncate font-mono text-[10px] text-meta">
                      /{row.slug}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    aria-label={`Modifier ${row.title}`}
                    className="size-8 text-brand"
                    onClick={() => openEditDialog(row.id)}
                    size="icon"
                    type="button"
                    variant="ghost"
                  >
                    <Pencil aria-hidden="true" className="size-4" />
                  </Button>
                  <EditorialRowActions
                    onArchive={() => requestEntryAction(row.id, "archive")}
                    onDelete={() => requestEntryAction(row.id, "delete")}
                    resource={resource}
                    title={row.title}
                  />
                </div>
              </li>
            ))}
          </ul>
        )
      )}

      {(currentPageStatus === "CanLoadMore" ||
        currentPageStatus === "LoadingMore") && (
        <div className="mt-5 flex justify-center">
          <Button
            className="gap-2 border-brand text-brand hover:bg-brand/5"
            disabled={currentPageStatus === "LoadingMore"}
            onClick={loadMore}
            type="button"
            variant="outline"
          >
            {currentPageStatus === "LoadingMore" && (
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            )}
            {currentPageStatus === "LoadingMore"
              ? "Chargement…"
              : "Charger plus"}
          </Button>
        </div>
      )}

      <Dialog
        open={isEditorOpen}
        onOpenChange={(open) => {
          setIsEditorOpen(open);
          if (!open) {
            setEditingId(null);
            setErrorMessage(null);
          }
        }}
      >
        <DialogContent
          className="max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 sm:max-w-2xl sm:p-7"
          data-copy-protected={resource === "articles" ? "" : undefined}
          showCloseButton
        >
          <DialogTitle className="pr-10 text-xl font-extrabold text-ink">
            {editingId ? `Modifier ${info.noun}` : `Créer ${info.noun}`}
          </DialogTitle>
          {isEditingDetailLoading ? (
            <div className="flex min-h-40 items-center justify-center gap-2 text-sm text-meta">
              <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
              Chargement du contenu…
            </div>
          ) : (
            <EditorialForm
              key={editorSession}
              articleImage={articleImage}
              articleTagsLoading={
                resource === "articles" &&
                (articleTagOptions === undefined ||
                  (selectedArticle !== undefined &&
                    articleTagsForEdit === undefined))
              }
              categories={categories}
              articleTags={articleTagOptions ?? []}
              errorMessage={errorMessage}
              isEditing={Boolean(editingId)}
              isSaving={isSaving}
              item={formItem}
              onCancel={closeEditor}
              onSubmit={saveEditorialEntry}
              resource={resource}
              selectedArticleTags={articleTagsForEdit ?? []}
            />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={pendingAction !== null}
        onOpenChange={(open) => {
          if (!open && !isActionPending) {
            setPendingAction(null);
            setActionError(null);
          }
        }}
      >
        <AlertDialogContent className="rounded-2xl bg-white p-5 sm:p-6">
          <AlertDialogTitle className="text-lg font-extrabold text-ink">
            {pendingAction?.type === "delete"
              ? "Supprimer définitivement ?"
              : "Archiver ce contenu ?"}
          </AlertDialogTitle>
          <AlertDialogDescription className="leading-6">
            {pendingAction?.type === "delete"
              ? `« ${pendingActionTitle} » sera supprimé définitivement. Cette action est irréversible.`
              : `« ${pendingActionTitle} » sera retiré de la publication, mais conservé dans la base de données.`}
          </AlertDialogDescription>
          {actionError && (
            <p className="text-sm text-editorial-red" role="alert">
              {actionError}
            </p>
          )}
          <AlertDialogFooter className="border-0 bg-transparent p-0">
            <AlertDialogCancel disabled={isActionPending}>
              Annuler
            </AlertDialogCancel>
            <Button
              className={
                pendingAction?.type === "delete"
                  ? "bg-editorial-red text-white hover:bg-editorial-red/90"
                  : "bg-brand text-white hover:bg-brand/90"
              }
              disabled={isActionPending}
              onClick={() => void executePendingAction()}
              type="button"
            >
              {isActionPending && (
                <LoaderCircle
                  aria-hidden="true"
                  className="size-4 animate-spin"
                />
              )}
              {pendingAction?.type === "delete" ? "Supprimer" : "Archiver"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

function EditorialRowActions({
  resource,
  title,
  onArchive,
  onDelete,
}: {
  resource: EditorialResource;
  title: string;
  onArchive: () => void;
  onDelete: () => void;
}) {
  if (resource === "articles") {
    return (
      <>
        <Button
          aria-label={`Archiver ${title}`}
          className="size-8 text-meta"
          onClick={onArchive}
          size="icon"
          title="Archiver"
          type="button"
          variant="ghost"
        >
          <Archive aria-hidden="true" className="size-4" />
        </Button>
        <Button
          aria-label={`Supprimer définitivement ${title}`}
          className="size-8 text-editorial-red"
          onClick={onDelete}
          size="icon"
          title="Supprimer définitivement"
          type="button"
          variant="ghost"
        >
          <Trash2 aria-hidden="true" className="size-4" />
        </Button>
      </>
    );
  }

  const isTag = resource === "tags";
  return (
    <Button
      aria-label={`${isTag ? "Supprimer" : "Archiver"} ${title}`}
      className="size-8 text-editorial-red"
      onClick={isTag ? onDelete : onArchive}
      size="icon"
      title={isTag ? "Supprimer" : "Archiver"}
      type="button"
      variant="ghost"
    >
      {isTag ? (
        <Trash2 aria-hidden="true" className="size-4" />
      ) : (
        <Archive aria-hidden="true" className="size-4" />
      )}
    </Button>
  );
}

function getRows(
  resource: EditorialResource,
  data: {
    articles: ArticleSummary[];
    categories: CategorySummary[];
    tags: TagSummary[];
    pages: PageSummary[];
    breakingNews: BreakingNewsSummary[];
  },
): { id: string; title: string; subtitle: string; status?: string; slug?: string }[] {
  switch (resource) {
    case "articles":
      return data.articles.map((item) => ({
        id: item._id,
        title: item.title,
        subtitle: `${item.categoryName} · ${item.readingTime} min de lecture`,
        status: item.status,
        slug: item.slug,
      }));
    case "categories":
      return data.categories.map((item) => ({
        id: item._id,
        title: item.name,
        subtitle: item.description ?? "Aucune description",
        status: item.status,
        slug: item.slug,
      }));
    case "tags":
      return data.tags.map((item) => ({
        id: item._id,
        title: item.name,
        subtitle: item.description ?? "Aucune description",
        slug: item.slug,
      }));
    case "pages":
      return data.pages.map((item) => ({
        id: item._id,
        title: item.title,
        subtitle: "Page éditoriale",
        status: item.status,
        slug: item.slug,
      }));
    case "breaking-news":
      return data.breakingNews.map((item) => ({
        id: item._id,
        title: item.title,
        subtitle: `Début : ${formatDate(item.startsAt)}`,
        status: item.status,
        slug: item.url ?? undefined,
      }));
  }
}

function StatusBadge({ status }: { status: string }) {
  const labels: Record<string, string> = {
    draft: "Brouillon",
    review: "En révision",
    scheduled: "Programmé",
    published: "Publié",
    archived: "Archivé",
    active: "Actif",
  };
  const isPublished = status === "published" || status === "active";
  return (
    <Badge
      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
        isPublished
          ? "bg-emerald-50 text-emerald-800"
          : status === "archived"
            ? "bg-secondary text-meta"
            : "bg-gold/20 text-brand"
      }`}
    >
      {labels[status] ?? status}
    </Badge>
  );
}

function EditorialForm({
  articleTags,
  articleTagsLoading,
  articleImage,
  resource,
  item,
  categories,
  selectedArticleTags,
  isEditing,
  isSaving,
  errorMessage,
  onSubmit,
  onCancel,
}: {
  articleTags: TagSummary[];
  articleTagsLoading: boolean;
  articleImage: { url: string; alt: string } | null | undefined;
  resource: EditorialResource;
  item: FormItem;
  categories: CategorySummary[];
  selectedArticleTags: SelectedArticleTag[];
  isEditing: boolean;
  isSaving: boolean;
  errorMessage: string | null;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
}) {
  const article = item.article;
  const category = item.category;
  const tag = item.tag;
  const page = item.page;
  const breakingNews = item.breakingNews;
  const initialContent = article?.content ?? page?.content ?? "";
  const [titleValue, setTitleValue] = useState(
    article?.title ?? category?.name ?? "",
  );
  const [tagSearch, setTagSearch] = useState("");
  const [selectedKeywords, setSelectedKeywords] = useState<ArticleKeyword[]>(
    () =>
      selectedArticleTags.map((tag) => ({ name: tag.name, tagId: tag._id })),
  );
  const [keywordError, setKeywordError] = useState<string | null>(null);

  function addKeywordTokens(rawInput: string) {
    const candidates = rawInput.split(/[\s,]+/u).filter(Boolean);
    if (candidates.length === 0) return;

    const nextKeywords = [...selectedKeywords];
    let error: string | null = null;
    for (const candidate of candidates) {
      if (candidate.length > 60) {
        error = "Chaque mot-clé doit contenir au maximum 60 caractères.";
        continue;
      }
      const keywordSlug = slugify(candidate);
      if (!keywordSlug) {
        error = "Saisissez un mot-clé contenant des lettres ou des chiffres.";
        continue;
      }
      if (nextKeywords.some((keyword) => slugify(keyword.name) === keywordSlug)) {
        continue;
      }
      if (nextKeywords.length >= 8) {
        error = "Un article ne peut pas avoir plus de 8 mots-clés.";
        break;
      }

      const existingTag = articleTags.find(
        (tag) =>
          slugify(tag.name) === keywordSlug ||
          slugify(tag.slug) === keywordSlug,
      );
      nextKeywords.push({
        name: existingTag?.name ?? candidate,
        tagId: existingTag?._id ?? null,
      });
    }

    setSelectedKeywords(nextKeywords);
    setTagSearch("");
    setKeywordError(error);
  }

  function removeKeyword(keywordName: string) {
    setSelectedKeywords((current) =>
      current.filter((keyword) => keyword.name !== keywordName),
    );
    setKeywordError(null);
  }

  function addExistingTag(tag: TagSummary) {
    if (
      selectedKeywords.some(
        (keyword) =>
          keyword.tagId === tag._id ||
          slugify(keyword.name) === slugify(tag.name),
      )
    ) {
      setTagSearch("");
      return;
    }
    if (selectedKeywords.length >= 8) {
      setKeywordError("Un article ne peut pas avoir plus de 8 mots-clés.");
      return;
    }
    setSelectedKeywords((current) => [
      ...current,
      { name: tag.name, tagId: tag._id },
    ]);
    setTagSearch("");
    setKeywordError(null);
  }

  return (
    <form className="mt-5 space-y-4" onSubmit={onSubmit}>
      {resource === "articles" && (
        <>
          <Field
            label="Titre"
            name="title"
            defaultValue={article?.title}
            onValueChange={setTitleValue}
            required
          />
          <SlugPreview title={titleValue} />
          <Field
            label="Résumé"
            name="excerpt"
            defaultValue={article?.excerpt}
            required
          />
          <div className="space-y-1.5">
            <span className="block text-sm font-semibold text-ink">
              Résumé affiché dans les cartes
            </span>
            <ArticleRichTextEditor
              ariaLabel="Résumé affiché dans les cartes"
              content={article?.excerptContent ?? article?.excerpt ?? ""}
              name="excerptContent"
            />
          </div>
          <div className="space-y-3 rounded-xl border border-border bg-secondary/30 p-4">
            <div>
              <h3 className="text-sm font-bold text-ink">Image de couverture</h3>
              <p className="mt-1 text-xs leading-5 text-meta">
                Choisissez une image, ajustez son cadrage et vérifiez l’aperçu
                avant de l’enregistrer.
              </p>
            </div>
            {articleImage?.url && (
              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-meta">
                  Image actuellement publiée
                </span>
                <Image
                  alt={articleImage.alt}
                  className="aspect-video w-full rounded-lg border border-border object-cover"
                  height={360}
                  src={articleImage.url}
                  unoptimized
                  width={640}
                />
              </div>
            )}
            <ImageCropField
              accept="image/avif,image/gif,image/jpeg,image/png,image/webp"
              aspect={16 / 9}
              label="Sélectionner une nouvelle image"
              name="coverImage"
            />
            <span className="block text-xs text-meta">
              JPEG, PNG, WebP, GIF ou AVIF · 10 Mo maximum.
            </span>
          </div>
          <Field
            label="Texte alternatif de l’image"
            name="coverAlt"
            defaultValue={articleImage?.alt ?? ""}
          />
          <Field
            label="Légende de l’image"
            name="coverCaption"
            defaultValue={article?.coverCaption ?? ""}
          />
          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-ink">Catégorie</span>
            <select
              className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-gold"
              defaultValue={article?.categoryId ?? ""}
              name="categoryId"
              required
            >
              <option disabled value="">
                Choisir une catégorie
              </option>
              {categories.map((option) => (
                <option key={option._id} value={option._id}>
                  {option.name}
                </option>
              ))}
            </select>
            {categories.length === 0 && (
              <span className="block text-xs text-editorial-red">
                Créez d’abord une catégorie publiée.
              </span>
            )}
          </label>
          <div className="space-y-3 rounded-xl border border-border bg-secondary/30 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-ink">
                  Mots-clés / tags SEO
                </h3>
                <p className="mt-1 text-xs leading-5 text-meta">
                  Choisissez jusqu’à 8 termes précis et directement liés à
                  l’article.
                </p>
              </div>
              <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-meta">
                {selectedKeywords.length}/8
              </span>
            </div>
            {selectedKeywords.map((keyword) =>
              keyword.tagId ? (
                <input
                  key={keyword.tagId}
                  name="tagIds"
                  type="hidden"
                  value={keyword.tagId}
                />
              ) : (
                <input
                  key={keyword.name}
                  name="tagNames"
                  type="hidden"
                  value={keyword.name}
                />
              ),
            )}
            <div className="flex min-h-12 flex-wrap items-center gap-2 rounded-lg border border-input bg-white p-2 focus-within:ring-2 focus-within:ring-gold">
              {selectedKeywords.map((keyword) => (
                <span
                  className="inline-flex max-w-full items-center gap-1 rounded-full bg-brand/10 py-1 pl-3 pr-1 text-sm font-medium text-brand"
                  key={keyword.tagId ?? keyword.name}
                >
                  <span className="max-w-56 truncate">{keyword.name}</span>
                  <button
                    aria-label={`Supprimer le mot-clé ${keyword.name}`}
                    className="inline-flex size-7 shrink-0 items-center justify-center rounded-full hover:bg-brand/10 focus-visible:outline-2 focus-visible:outline-brand"
                    onClick={() => removeKeyword(keyword.name)}
                    type="button"
                  >
                    <X aria-hidden="true" className="size-4" />
                  </button>
                </span>
              ))}
              <Input
                aria-label="Ajouter un mot-clé"
                className="h-9 min-w-36 flex-1 border-0 bg-transparent px-2 shadow-none focus-visible:ring-0"
                disabled={articleTagsLoading || selectedKeywords.length >= 8}
                onBlur={() => {
                  if (tagSearch.trim()) addKeywordTokens(tagSearch);
                }}
                onChange={(event) => {
                  setTagSearch(event.target.value);
                  setKeywordError(null);
                }}
                onKeyDown={(event) => {
                  if (event.nativeEvent.isComposing) return;
                  if (
                    event.key === "Backspace" &&
                    tagSearch.length === 0 &&
                    selectedKeywords.length > 0
                  ) {
                    removeKeyword(selectedKeywords[selectedKeywords.length - 1].name);
                    return;
                  }
                  if (![" ", "Tab", "Enter", ","].includes(event.key)) return;
                  if (!tagSearch.trim()) {
                    if (event.key === " ") event.preventDefault();
                    return;
                  }
                  event.preventDefault();
                  addKeywordTokens(tagSearch);
                }}
                onPaste={(event) => {
                  const pastedText = event.clipboardData.getData("text");
                  if (/[\s,]/u.test(pastedText)) {
                    event.preventDefault();
                    addKeywordTokens(pastedText);
                  }
                }}
                placeholder={
                  articleTagsLoading
                    ? "Chargement des mots-clés…"
                    : selectedKeywords.length >= 8
                      ? "Limite de 8 mots-clés atteinte"
                      : "Saisir un mot-clé puis espace ou Tab"
                }
                type="text"
                value={tagSearch}
              />
            </div>
            {keywordError && (
              <p className="text-xs text-editorial-red" role="alert">
                {keywordError}
              </p>
            )}
            {articleTagsLoading ? (
              <p className="text-xs text-meta">Chargement des mots-clés…</p>
            ) : tagSearch.trim() ? (
              <div className="flex flex-wrap gap-2">
                {articleTags
                  .filter((tag) => {
                    const searchSlug = slugify(tagSearch);
                    return (
                      searchSlug &&
                      (slugify(tag.name).includes(searchSlug) ||
                        slugify(tag.slug).includes(searchSlug)) &&
                      !selectedKeywords.some(
                        (keyword) =>
                          keyword.tagId === tag._id ||
                          slugify(keyword.name) === slugify(tag.name),
                      )
                    );
                  })
                  .slice(0, 5)
                  .map((tag) => (
                    <button
                      className="rounded-full border border-border bg-white px-3 py-1 text-xs text-ink hover:border-brand hover:text-brand"
                      key={tag._id}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => addExistingTag(tag)}
                      type="button"
                    >
                      {tag.name}
                    </button>
                  ))}
                <p className="w-full text-xs text-meta">
                  Les termes saisis seront créés automatiquement comme tags.
                </p>
              </div>
            ) : (
              <p className="text-xs leading-5 text-meta">
                Validez chaque terme avec espace, Tabulation, Entrée ou une
                virgule. Les nouveaux termes seront créés comme tags.
              </p>
            )}
          </div>
          <SelectField
            label="Statut"
            name="status"
            defaultValue={article?.status ?? "draft"}
            options={[
              ["draft", "Brouillon"],
              ["review", "En révision"],
              ["scheduled", "Programmé"],
              ["published", "Publié"],
              ["archived", "Archivé"],
            ]}
          />
          <div className="space-y-1.5">
            <span className="block text-sm font-semibold text-ink">Contenu</span>
            <ArticleRichTextEditor content={initialContent} />
          </div>
          <Field
            label="Temps de lecture (minutes)"
            name="readingTime"
            type="number"
            min="1"
            defaultValue={article?.readingTime ?? 3}
            required
          />
          <CheckboxField
            label="Contenu premium"
            name="isPremium"
            defaultChecked={article?.isPremium}
          />
          <CheckboxField
            label="À la une sur l’accueil (4 articles publiés maximum)"
            name="isFeatured"
            defaultChecked={article?.isFeatured}
          />
          <CheckboxField
            label="Épingler"
            name="isPinned"
            defaultChecked={article?.isPinned}
          />
        </>
      )}

      {resource === "categories" && (
        <>
          <Field
            label="Nom"
            name="name"
            defaultValue={category?.name}
            onValueChange={setTitleValue}
            required
          />
          <SlugPreview title={titleValue} />
          <Field
            label="Description"
            name="description"
            defaultValue={category?.description ?? ""}
          />
          <SelectField
            label="Statut"
            name="status"
            defaultValue={category?.status ?? "draft"}
            options={[
              ["draft", "Brouillon"],
              ["published", "Publié"],
              ["archived", "Archivé"],
            ]}
          />
          <CheckboxField
            label="Afficher dans le menu"
            name="showInMenu"
            defaultChecked={category?.showInMenu}
          />
          <CheckboxField
            label="Afficher sur la page d’accueil"
            name="showOnHome"
            defaultChecked={category?.showOnHome}
          />
        </>
      )}

      {resource === "tags" && (
        <>
          <Field label="Nom" name="name" defaultValue={tag?.name} required />
          <Field label="Slug" name="slug" defaultValue={tag?.slug} required />
          <Field
            label="Description"
            name="description"
            defaultValue={tag?.description ?? ""}
          />
        </>
      )}

      {resource === "pages" && (
        <>
          <Field label="Titre" name="title" defaultValue={page?.title} required />
          <Field label="Slug" name="slug" defaultValue={page?.slug} required />
          <SelectField
            label="Statut"
            name="status"
            defaultValue={page?.status ?? "draft"}
            options={[
              ["draft", "Brouillon"],
              ["published", "Publié"],
              ["archived", "Archivé"],
            ]}
          />
          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-ink">Contenu</span>
            <textarea
              className="min-h-56 w-full rounded-md border border-input bg-white px-3 py-2 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-gold"
              defaultValue={toEditorText(initialContent)}
              name="content"
            />
          </label>
        </>
      )}

      {resource === "breaking-news" && (
        <>
          <Field
            label="Texte de la brève"
            name="title"
            defaultValue={breakingNews?.title}
            required
          />
          <Field
            label="Lien de destination (facultatif)"
            name="url"
            defaultValue={breakingNews?.url ?? ""}
            type="url"
          />
          <Field
            label="Date de début"
            name="startsAt"
            defaultValue={
              breakingNews ? toDateTimeInput(breakingNews.startsAt) : ""
            }
            type="datetime-local"
            required
          />
          <Field
            label="Date de fin (facultatif)"
            name="endsAt"
            defaultValue={
              breakingNews?.endsAt ? toDateTimeInput(breakingNews.endsAt) : ""
            }
            type="datetime-local"
          />
          <SelectField
            label="Statut"
            name="status"
            defaultValue={breakingNews?.status ?? "scheduled"}
            options={[
              ["scheduled", "Programmé"],
              ["active", "Actif"],
              ["archived", "Archivé"],
            ]}
          />
        </>
      )}

      {errorMessage && (
        <p
          className="rounded-md border border-editorial-red/25 bg-editorial-red/5 px-3 py-2 text-sm text-editorial-red"
          role="alert"
        >
          {errorMessage}
        </p>
      )}
      <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
        <Button
          className="h-10 px-4"
          onClick={onCancel}
          type="button"
          variant="outline"
        >
          Annuler
        </Button>
        <Button
          className="h-10 gap-2 bg-brand px-4 text-white hover:bg-brand/90"
          disabled={
            isSaving ||
            (resource === "articles" &&
              categories.length === 0 &&
              !isEditing)
          }
          type="submit"
        >
          {isSaving && (
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
          )}
          {isSaving ? "Enregistrement…" : isEditing ? "Enregistrer" : "Créer"}
        </Button>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  defaultValue,
  type = "text",
  min,
  required = false,
  onValueChange,
}: {
  label: string;
  name: string;
  defaultValue?: string | number;
  type?: string;
  min?: string;
  required?: boolean;
  onValueChange?: (value: string) => void;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-semibold text-ink">{label}</span>
      <Input
        className="h-10 bg-white"
        defaultValue={defaultValue}
        min={min}
        name={name}
        onChange={(event) => onValueChange?.(event.target.value)}
        required={required}
        type={type}
      />
    </label>
  );
}

function SlugPreview({ title }: { title: string }) {
  const slug = slugify(title);

  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-semibold text-ink">Slug généré</span>
      <Input
        aria-readonly="true"
        className="h-10 bg-secondary text-meta"
        readOnly
        value={slug || "saisi à partir du titre"}
      />
    </label>
  );
}

function SelectField({
  label,
  name,
  defaultValue,
  options,
}: {
  label: string;
  name: string;
  defaultValue: string;
  options: [string, string][];
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-semibold text-ink">{label}</span>
      <select
        className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-gold"
        defaultValue={defaultValue}
        name={name}
      >
        {options.map(([value, optionLabel]) => (
          <option key={value} value={value}>
            {optionLabel}
          </option>
        ))}
      </select>
    </label>
  );
}

function CheckboxField({
  label,
  name,
  defaultChecked,
}: {
  label: string;
  name: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex items-center gap-2 text-sm font-medium text-ink">
      <input
        className="size-4 rounded border-input accent-brand"
        defaultChecked={defaultChecked}
        name={name}
        type="checkbox"
      />
      {label}
    </label>
  );
}

function toEditorText(content: unknown) {
  if (typeof content === "string") {
    return content;
  }
  if (content === null || content === undefined) {
    return "";
  }
  return JSON.stringify(content, null, 2);
}

function toDateTimeInput(timestamp: number) {
  const date = new Date(timestamp);
  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60_000,
  );
  return localDate.toISOString().slice(0, 16);
}

function formatDate(timestamp: number) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(timestamp);
}

