"use client";

import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { useMutation, usePaginatedQuery } from "convex/react";
import {
  Archive,
  ArrowUpRight,
  LoaderCircle,
  Pencil,
  Plus,
  X,
} from "lucide-react";
import type { FunctionReturnType } from "convex/server";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

const INITIAL_PAGE_SIZE = 10;
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = [
  "image/avif",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
];

type AdvertisementStatus = "draft" | "active" | "paused" | "archived";
type AdvertisementSummary = FunctionReturnType<
  typeof api.advertisements.listForAdmin
>["page"][number];
type AdvertisementForm = {
  title: string;
  destinationUrl: string;
  status: AdvertisementStatus;
};

const EMPTY_FORM: AdvertisementForm = {
  title: "",
  destinationUrl: "",
  status: "draft",
};

const statusLabels: Record<AdvertisementStatus, string> = {
  draft: "Brouillon",
  active: "Active",
  paused: "En pause",
  archived: "Archivée",
};

const statusVariants: Record<
  AdvertisementStatus,
  "secondary" | "cyan" | "outline"
> = {
  draft: "secondary",
  active: "cyan",
  paused: "secondary",
  archived: "outline",
};

export function AdvertisementsManager() {
  const [form, setForm] = useState<AdvertisementForm>({ ...EMPTY_FORM });
  const [editingAdvertisement, setEditingAdvertisement] =
    useState<AdvertisementSummary | null>(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [archivingId, setArchivingId] =
    useState<Id<"advertisements"> | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const advertisementsPage = usePaginatedQuery(
    api.advertisements.listForAdmin,
    {},
    { initialNumItems: INITIAL_PAGE_SIZE },
  );
  const generateImageUploadUrl = useMutation(
    api.adminEditorial.generateImageUploadUrl,
  );
  const registerUploadedImage = useMutation(
    api.adminEditorial.registerUploadedImage,
  );
  const createAdvertisement = useMutation(api.advertisements.create);
  const updateAdvertisement = useMutation(api.advertisements.update);
  const archiveAdvertisement = useMutation(api.advertisements.archive);

  useEffect(() => {
    if (!imagePreviewUrl) {
      return;
    }

    return () => URL.revokeObjectURL(imagePreviewUrl);
  }, [imagePreviewUrl]);

  function resetEditor() {
    setForm({ ...EMPTY_FORM });
    setEditingAdvertisement(null);
    setSelectedImage(null);
    setImagePreviewUrl(null);
    setExistingImageUrl(null);
    setErrorMessage(null);
  }

  function editAdvertisement(advertisement: AdvertisementSummary) {
    setForm({
      title: advertisement.title,
      destinationUrl: advertisement.destinationUrl,
      status: advertisement.status,
    });
    setEditingAdvertisement(advertisement);
    setSelectedImage(null);
    setImagePreviewUrl(null);
    setExistingImageUrl(advertisement.imageUrl);
    setErrorMessage(null);
    setSuccessMessage(null);
  }

  async function uploadImage(file: File, alt: string): Promise<Id<"media">> {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      throw new Error(
        "Format refusé. Utilisez JPEG, PNG, WebP, GIF ou AVIF.",
      );
    }
    if (file.size > MAX_IMAGE_SIZE) {
      throw new Error("L’image ne doit pas dépasser 10 Mo.");
    }

    const uploadUrl = await generateImageUploadUrl({});
    const uploadResponse = await fetch(uploadUrl, {
      method: "POST",
      headers: { "Content-Type": file.type },
      body: file,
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

    return await registerUploadedImage({
      storageId: uploadResult.storageId as Id<"_storage">,
      fileName: file.name,
      alt,
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSaving(true);

    try {
      const title = form.title.trim();
      if (!title) {
        throw new Error("Le titre de la publicité est requis.");
      }

      let imageId = editingAdvertisement?.imageId;
      if (selectedImage) {
        imageId = await uploadImage(selectedImage, title);
      }
      if (!imageId) {
        throw new Error("Veuillez téléverser le visuel de la publicité.");
      }

      const advertisementData = {
        title,
        imageId,
        destinationUrl: form.destinationUrl,
        status: form.status,
      };

      if (editingAdvertisement) {
        await updateAdvertisement({
          advertisementId: editingAdvertisement._id,
          ...advertisementData,
        });
        setSuccessMessage("La publicité a été mise à jour.");
      } else {
        await createAdvertisement(advertisementData);
        setSuccessMessage("La publicité a été ajoutée.");
      }

      setForm({ ...EMPTY_FORM });
      setEditingAdvertisement(null);
      setSelectedImage(null);
      setImagePreviewUrl(null);
      setExistingImageUrl(null);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "La publicité n’a pas pu être enregistrée.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function archiveAd(advertisement: AdvertisementSummary) {
    setErrorMessage(null);
    setSuccessMessage(null);
    setArchivingId(advertisement._id);

    try {
      await archiveAdvertisement({ advertisementId: advertisement._id });
      if (editingAdvertisement?._id === advertisement._id) {
        resetEditor();
      }
      setSuccessMessage("La publicité a été archivée.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "La publicité n’a pas pu être archivée.",
      );
    } finally {
      setArchivingId(null);
    }
  }

  const previewSrc = imagePreviewUrl ?? existingImageUrl;

  return (
    <section
      aria-labelledby="admin-advertisements-heading"
      className="space-y-7"
    >
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-editorial-accent">
          Administration éditoriale
        </p>
        <h1
          className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl"
          id="admin-advertisements-heading"
        >
          Publicités
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-meta">
          Gérez les bannières, leurs liens et leur statut. Leur affichage public
          n’est pas activé.
        </p>
      </header>

      {(errorMessage || successMessage) && (
        <p
          className={`rounded-lg border px-4 py-3 text-sm ${
            errorMessage
              ? "border-destructive/25 bg-destructive/5 text-destructive"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
          role={errorMessage ? "alert" : "status"}
        >
          {errorMessage ?? successMessage}
        </p>
      )}

      <form
        className="space-y-4 rounded-xl border border-border bg-secondary/60 p-4 sm:p-5"
        onSubmit={handleSubmit}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-bold text-ink">
            {editingAdvertisement ? "Modifier la publicité" : "Ajouter une publicité"}
          </h2>
          {editingAdvertisement && (
            <Button
              className="gap-1.5"
              onClick={resetEditor}
              size="sm"
              type="button"
              variant="ghost"
            >
              <X aria-hidden="true" />
              Annuler
            </Button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-sm font-semibold text-ink">
            <span>Nom de la publicité</span>
            <Input
              autoComplete="off"
              className="h-10 bg-white"
              maxLength={160}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  title: event.target.value,
                }))
              }
              placeholder="Ex. Offre de lancement"
              required
              value={form.title}
            />
          </label>

          <label className="space-y-1.5 text-sm font-semibold text-ink">
            <span>Lien de destination</span>
            <Input
              autoComplete="url"
              className="h-10 bg-white"
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  destinationUrl: event.target.value,
                }))
              }
              placeholder="https://exemple.com"
              required
              type="url"
              value={form.destinationUrl}
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_12rem]">
          <label className="space-y-1.5 text-sm font-semibold text-ink">
            <span>Visuel de la bannière</span>
            <Input
              accept={ALLOWED_IMAGE_TYPES.join(",")}
              className="h-10 bg-white file:mr-3 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-1 file:text-xs file:font-semibold"
              onChange={(event) => {
                const file = event.target.files?.[0] ?? null;
                setSelectedImage(file);
                setImagePreviewUrl(file ? URL.createObjectURL(file) : null);
              }}
              required={!editingAdvertisement}
              type="file"
            />
            <span className="block text-xs font-normal text-meta">
              JPEG, PNG, WebP, GIF ou AVIF — 10 Mo maximum.
            </span>
          </label>

          <label className="space-y-1.5 text-sm font-semibold text-ink">
            <span>Statut</span>
            <select
              className="h-10 w-full rounded-lg border border-input bg-white px-3 text-sm text-ink outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              onChange={(event) => {
                const status = event.target.value;
                if (
                  status === "draft" ||
                  status === "active" ||
                  status === "paused" ||
                  status === "archived"
                ) {
                  setForm((current) => ({ ...current, status }));
                }
              }}
              value={form.status}
            >
              <option value="draft">Brouillon</option>
              <option value="active">Active</option>
              <option value="paused">En pause</option>
              <option value="archived">Archivée</option>
            </select>
          </label>
        </div>

        {previewSrc ? (
          <div className="relative aspect-[2.4] max-w-lg overflow-hidden rounded-lg border border-border bg-white">
            <Image
              alt={`Aperçu de ${form.title || "la publicité"}`}
              className="object-contain"
              fill
              sizes="(max-width: 640px) 100vw, 512px"
              src={previewSrc}
              unoptimized
            />
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-border px-4 py-5 text-center text-sm text-meta">
            L’aperçu du visuel apparaîtra ici.
          </p>
        )}

        <Button
          className="gap-2"
          disabled={isSaving}
          type="submit"
          variant="accent"
        >
          {isSaving ? (
            <LoaderCircle aria-hidden="true" className="animate-spin" />
          ) : (
            <Plus aria-hidden="true" />
          )}
          {isSaving
            ? "Enregistrement…"
            : editingAdvertisement
              ? "Enregistrer les modifications"
              : "Ajouter la publicité"}
        </Button>
      </form>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-ink">Bannières enregistrées</h2>
          <span className="text-xs text-meta">
            {advertisementsPage.results.length} affichée
            {advertisementsPage.results.length > 1 ? "s" : ""}
          </span>
        </div>

        {advertisementsPage.status === "LoadingFirstPage" ? (
          <p className="rounded-lg border border-border p-5 text-sm text-meta">
            Chargement des publicités…
          </p>
        ) : advertisementsPage.results.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-meta">
            Aucune bannière n’est encore enregistrée.
          </p>
        ) : (
          <ul className="space-y-3">
            {advertisementsPage.results.map((advertisement) => (
              <li key={advertisement._id}>
                <article className="rounded-xl border border-border p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="relative aspect-[2.4] w-full shrink-0 overflow-hidden rounded-lg border border-border bg-secondary sm:w-56">
                      {advertisement.imageUrl ? (
                        <Image
                          alt={`Visuel de ${advertisement.title}`}
                          className="object-cover"
                          fill
                          sizes="(max-width: 640px) 100vw, 224px"
                          src={advertisement.imageUrl}
                          unoptimized
                        />
                      ) : (
                        <span className="flex h-full items-center justify-center px-3 text-center text-xs text-meta">
                          Visuel indisponible
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-ink">
                          {advertisement.title}
                        </h3>
                        <Badge variant={statusVariants[advertisement.status]}>
                          {statusLabels[advertisement.status]}
                        </Badge>
                      </div>
                      <a
                        className="mt-2 inline-flex max-w-full items-center gap-1 break-all text-xs font-medium text-editorial-accent hover:underline"
                        href={advertisement.destinationUrl}
                        rel="noreferrer"
                        target="_blank"
                      >
                        {advertisement.destinationUrl}
                        <ArrowUpRight
                          aria-hidden="true"
                          className="size-3.5 shrink-0"
                        />
                      </a>
                      <p className="mt-2 text-xs text-meta">
                        Modifiée le{" "}
                        {new Intl.DateTimeFormat("fr-FR", {
                          dateStyle: "medium",
                        }).format(advertisement.updatedAt)}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      <Button
                        aria-label={`Modifier ${advertisement.title}`}
                        className="gap-1.5"
                        onClick={() => editAdvertisement(advertisement)}
                        size="sm"
                        type="button"
                        variant="outline"
                      >
                        <Pencil aria-hidden="true" />
                        Modifier
                      </Button>
                      {advertisement.status !== "archived" && (
                        <Button
                          aria-label={`Archiver ${advertisement.title}`}
                          className="gap-1.5"
                          disabled={archivingId === advertisement._id}
                          onClick={() => archiveAd(advertisement)}
                          size="sm"
                          type="button"
                          variant="outline"
                        >
                          {archivingId === advertisement._id ? (
                            <LoaderCircle
                              aria-hidden="true"
                              className="animate-spin"
                            />
                          ) : (
                            <Archive aria-hidden="true" />
                          )}
                          Archiver
                        </Button>
                      )}
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}

        {advertisementsPage.status === "CanLoadMore" && (
          <div className="flex justify-center pt-2">
            <Button
              onClick={() => advertisementsPage.loadMore(INITIAL_PAGE_SIZE)}
              type="button"
              variant="outline"
            >
              Charger plus
            </Button>
          </div>
        )}
        {advertisementsPage.status === "LoadingMore" && (
          <p className="flex items-center justify-center gap-2 py-3 text-sm text-meta">
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            Chargement…
          </p>
        )}
      </div>
    </section>
  );
}
