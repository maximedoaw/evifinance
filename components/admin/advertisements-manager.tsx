"use client";

import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { useMutation, usePaginatedQuery } from "convex/react";
import {
  Archive,
  ArrowUpRight,
  CalendarDays,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
} from "lucide-react";
import { addDays, endOfDay, format, startOfDay } from "date-fns";
import { fr } from "date-fns/locale";
import type { FunctionReturnType } from "convex/server";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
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
type StatusFilter = "all" | AdvertisementStatus;
type AdvertisementSummary = FunctionReturnType<
  typeof api.advertisements.listForAdmin
>["page"][number];
type AdvertisementForm = {
  title: string;
  destinationUrl: string;
  status: AdvertisementStatus;
  startsAt: number | null;
  endsAt: number | null;
};

const createEmptyForm = (): AdvertisementForm => {
  const startsAt = startOfDay(new Date());
  return {
    title: "",
    destinationUrl: "",
    status: "draft",
    startsAt: startsAt.getTime(),
    endsAt: endOfDay(addDays(startsAt, 29)).getTime(),
  };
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

function formatDate(timestamp: number | null) {
  return timestamp === null
    ? "À définir"
    : format(new Date(timestamp), "PPP", { locale: fr });
}

export function AdvertisementsManager() {
  const [form, setForm] = useState<AdvertisementForm>(createEmptyForm);
  const [durationDays, setDurationDays] = useState<number | null>(30);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [isEditorOpen, setIsEditorOpen] = useState(false);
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
    { searchTerm: debouncedSearchTerm, statusFilter },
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
    const timeout = window.setTimeout(
      () => setDebouncedSearchTerm(searchTerm.trim()),
      250,
    );
    return () => window.clearTimeout(timeout);
  }, [searchTerm]);

  useEffect(() => {
    if (!imagePreviewUrl) return;
    return () => URL.revokeObjectURL(imagePreviewUrl);
  }, [imagePreviewUrl]);

  function resetEditor() {
    setForm(createEmptyForm());
    setDurationDays(30);
    setEditingAdvertisement(null);
    setSelectedImage(null);
    setImagePreviewUrl(null);
    setExistingImageUrl(null);
    setErrorMessage(null);
    setIsEditorOpen(false);
  }

  function openCreateEditor() {
    setForm(createEmptyForm());
    setDurationDays(30);
    setEditingAdvertisement(null);
    setSelectedImage(null);
    setImagePreviewUrl(null);
    setExistingImageUrl(null);
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsEditorOpen(true);
  }

  function editAdvertisement(advertisement: AdvertisementSummary) {
    setForm({
      title: advertisement.title,
      destinationUrl: advertisement.destinationUrl,
      status: advertisement.status,
      startsAt: advertisement.startsAt,
      endsAt: advertisement.endsAt,
    });
    setDurationDays(null);
    setEditingAdvertisement(advertisement);
    setSelectedImage(null);
    setImagePreviewUrl(null);
    setExistingImageUrl(advertisement.imageUrl);
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsEditorOpen(true);
  }

  function setStartDate(date: Date | undefined) {
    if (!date) return;
    const startsAt = startOfDay(date);
    setForm((current) => ({
      ...current,
      startsAt: startsAt.getTime(),
      endsAt:
        durationDays === null
          ? current.endsAt !== null &&
            current.endsAt >= startsAt.getTime()
            ? current.endsAt
            : null
          : endOfDay(addDays(startsAt, durationDays - 1)).getTime(),
    }));
  }

  function setEndDate(date: Date | undefined) {
    if (!date) return;
    setDurationDays(null);
    setForm((current) => ({
      ...current,
      endsAt: endOfDay(date).getTime(),
    }));
  }

  function setDuration(value: string) {
    if (value === "custom") {
      setDurationDays(null);
      return;
    }

    const days = Number(value);
    if (!Number.isInteger(days) || days < 1) return;
    setDurationDays(days);
    setForm((current) => {
      const startsAt = current.startsAt
        ? new Date(current.startsAt)
        : startOfDay(new Date());
      return {
        ...current,
        startsAt: startsAt.getTime(),
        endsAt: endOfDay(addDays(startsAt, days - 1)).getTime(),
      };
    });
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
      if (form.startsAt === null || form.endsAt === null) {
        throw new Error("Choisissez les dates de début et de fin.");
      }
      if (form.endsAt <= form.startsAt) {
        throw new Error("La date de fin doit être après la date de début.");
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
        startsAt: form.startsAt,
        endsAt: form.endsAt,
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

      resetEditor();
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
  const hasActiveFilters = Boolean(debouncedSearchTerm) || statusFilter !== "all";

  return (
    <section
      aria-labelledby="admin-advertisements-heading"
      className="space-y-7"
    >
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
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
            Gérez les bannières, leurs liens, leur statut et leur période de
            diffusion. Leur affichage public n’est pas activé.
          </p>
        </div>
        <Button
          className="gap-2 self-start sm:self-auto"
          onClick={openCreateEditor}
          type="button"
          variant="accent"
        >
          <Plus aria-hidden="true" />
          Créer une publicité
        </Button>
      </header>

      {(successMessage || (errorMessage && !isEditorOpen)) && (
        <p
          className={`rounded-lg border px-4 py-3 text-sm ${
            errorMessage
              ? "border-destructive/25 bg-destructive/5 text-destructive"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
          role={errorMessage && !isEditorOpen ? "alert" : "status"}
        >
          {errorMessage && !isEditorOpen ? errorMessage : successMessage}
        </p>
      )}

      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative min-w-0 flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-meta"
            />
            <Input
              aria-label="Rechercher une publicité"
              className="h-10 bg-white pl-9"
              maxLength={160}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Rechercher par nom…"
              type="search"
              value={searchTerm}
            />
          </label>
          <label className="sm:w-56">
            <span className="sr-only">Filtrer par statut</span>
            <select
              aria-label="Filtrer par statut"
              className="h-10 w-full rounded-lg border border-input bg-white px-3 text-sm text-ink outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              onChange={(event) => {
                const value = event.target.value;
                if (
                  value === "all" ||
                  value === "draft" ||
                  value === "active" ||
                  value === "paused" ||
                  value === "archived"
                ) {
                  setStatusFilter(value);
                }
              }}
              value={statusFilter}
            >
              <option value="all">Tous les statuts</option>
              <option value="draft">Brouillons</option>
              <option value="active">Actives</option>
              <option value="paused">En pause</option>
              <option value="archived">Archivées</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-ink">Bannières enregistrées</h2>
          <span className="text-xs text-meta">
            {advertisementsPage.results.length} résultat
            {advertisementsPage.results.length === 1 ? "" : "s"} chargé
            {advertisementsPage.results.length === 1 ? "" : "s"}
          </span>
        </div>

        {advertisementsPage.status === "LoadingFirstPage" ? (
          <p className="rounded-lg border border-border p-5 text-sm text-meta">
            Chargement des publicités…
          </p>
        ) : advertisementsPage.results.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-meta">
            {hasActiveFilters
              ? "Aucune publicité ne correspond à ces critères."
              : "Aucune bannière n’est encore enregistrée."}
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
                      <p className="mt-2 flex items-center gap-1.5 text-xs text-meta">
                        <CalendarDays aria-hidden="true" className="size-3.5" />
                        Diffusion : {formatDate(advertisement.startsAt)} –{" "}
                        {formatDate(advertisement.endsAt)}
                      </p>
                      <p className="mt-1 text-xs text-meta">
                        Modifiée le{" "}
                        {format(new Date(advertisement.updatedAt), "PPP", {
                          locale: fr,
                        })}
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

      <Dialog
        open={isEditorOpen}
        onOpenChange={(open) => {
          if (!open && !isSaving) resetEditor();
        }}
      >
        <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 sm:max-w-2xl sm:p-7">
          <DialogTitle className="pr-10 text-xl font-extrabold text-ink">
            {editingAdvertisement
              ? "Modifier la publicité"
              : "Créer une publicité"}
          </DialogTitle>
          <DialogDescription>
            Ajoutez le visuel, le lien et les dates pendant lesquelles la
            campagne est planifiée.
          </DialogDescription>

          <form className="mt-3 space-y-4" onSubmit={handleSubmit}>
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
                <span>Lien de destination (site ou externe)</span>
                <Input
                  autoComplete="url"
                  className="h-10 bg-white"
                  inputMode="url"
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      destinationUrl: event.target.value,
                    }))
                  }
                  placeholder="/catalog/magazines ou https://exemple.com"
                  required
                  type="text"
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

            <section className="space-y-3 rounded-xl border border-border p-3 sm:p-4">
              <div>
                <h3 className="text-sm font-semibold text-ink">
                  Période de diffusion
                </h3>
                <p className="mt-1 text-xs leading-5 text-meta">
                  Choisissez une durée rapide ou définissez une période
                  personnalisée.
                </p>
              </div>
              <label className="block space-y-1.5">
                <span className="text-sm font-medium text-ink">
                  Durée de la campagne
                </span>
                <select
                  className="h-10 w-full rounded-lg border border-input bg-white px-3 text-sm text-ink outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  onChange={(event) => setDuration(event.target.value)}
                  value={durationDays === null ? "custom" : String(durationDays)}
                >
                  <option value="7">7 jours</option>
                  <option value="14">14 jours</option>
                  <option value="30">1 mois (30 jours)</option>
                  <option value="90">3 mois</option>
                  <option value="custom">Choisir les dates manuellement</option>
                </select>
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <span className="text-sm font-medium text-ink">
                    Date de début
                  </span>
                  <Popover>
                    <PopoverTrigger
                      render={
                        <Button
                          className="w-full justify-start gap-2 text-left font-normal"
                          type="button"
                          variant="outline"
                        />
                      }
                    >
                      <CalendarDays aria-hidden="true" className="size-4" />
                      {formatDate(form.startsAt)}
                    </PopoverTrigger>
                    <PopoverContent align="start" className="w-auto p-0">
                      <Calendar
                        locale={fr}
                        mode="single"
                        onSelect={setStartDate}
                        selected={
                          form.startsAt ? new Date(form.startsAt) : undefined
                        }
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-1.5">
                  <span className="text-sm font-medium text-ink">
                    Date de fin
                  </span>
                  <Popover>
                    <PopoverTrigger
                      render={
                        <Button
                          className="w-full justify-start gap-2 text-left font-normal"
                          type="button"
                          variant="outline"
                        />
                      }
                    >
                      <CalendarDays aria-hidden="true" className="size-4" />
                      {formatDate(form.endsAt)}
                    </PopoverTrigger>
                    <PopoverContent align="start" className="w-auto p-0">
                      <Calendar
                        disabled={
                          form.startsAt
                            ? { before: new Date(form.startsAt) }
                            : undefined
                        }
                        locale={fr}
                        mode="single"
                        onSelect={setEndDate}
                        selected={
                          form.endsAt ? new Date(form.endsAt) : undefined
                        }
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
              {form.startsAt !== null && form.endsAt !== null && (
                <p className="text-xs text-meta">
                  Période sélectionnée : {formatDate(form.startsAt)} au{" "}
                  {formatDate(form.endsAt)}
                </p>
              )}
            </section>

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

            {errorMessage && (
              <p className="text-sm text-destructive" role="alert">
                {errorMessage}
              </p>
            )}

            <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
              <Button
                disabled={isSaving}
                onClick={resetEditor}
                type="button"
                variant="outline"
              >
                Annuler
              </Button>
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
                    : "Créer la publicité"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
