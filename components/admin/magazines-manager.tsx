"use client";

import Image from "next/image";
import {
  useState,
  type ComponentProps,
  type FormEvent,
} from "react";
import { useMutation, usePaginatedQuery, useQuery } from "convex/react";
import {
  BookOpen,
  FileText,
  LoaderCircle,
  LockKeyhole,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import type { FunctionReturnType } from "convex/server";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import type { Id } from "@/convex/_generated/dataModel";

type MagazineSummary = FunctionReturnType<
  typeof api.magazines.listForAdmin
>["page"][number];
type MagazineDetail = NonNullable<
  FunctionReturnType<typeof api.magazines.getForAdmin>
>;
type PublicationStatus = "draft" | "published" | "archived";
type MagazineType = "biweekly" | "special";

export function MagazinesManager() {
  const magazinesPage = usePaginatedQuery(
    api.magazines.listForAdmin,
    {},
    { initialNumItems: 20 },
  );
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<Id<"magazines"> | null>(null);
  const [editorSession, setEditorSession] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] =
    useState<MagazineSummary | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const magazineDetail = useQuery(
    api.magazines.getForAdmin,
    editingId ? { magazineId: editingId } : "skip",
  );
  const generateUploadUrl = useMutation(api.magazines.generateUploadUrl);
  const registerCoverImage = useMutation(api.magazines.registerCoverImage);
  const createMagazine = useMutation(api.magazines.create);
  const updateMagazine = useMutation(api.magazines.update);
  const removeMagazine = useMutation(api.magazines.remove);

  function openCreateDialog() {
    setEditingId(null);
    setEditorSession((session) => session + 1);
    setErrorMessage(null);
    setIsEditorOpen(true);
  }

  function openEditDialog(magazine: MagazineSummary) {
    setEditingId(magazine._id);
    setEditorSession((session) => session + 1);
    setErrorMessage(null);
    setIsEditorOpen(true);
  }

  function closeEditor() {
    setIsEditorOpen(false);
    setEditingId(null);
    setErrorMessage(null);
  }

  async function uploadFile(file: File, contentType: string) {
    const uploadUrl = await generateUploadUrl({});
    const response = await fetch(uploadUrl, {
      method: "POST",
      headers: { "Content-Type": contentType },
      body: file,
    });
    if (!response.ok) {
      throw new Error("Le téléversement du fichier a échoué.");
    }

    const result: unknown = await response.json();
    if (
      typeof result !== "object" ||
      result === null ||
      !("storageId" in result) ||
      typeof result.storageId !== "string"
    ) {
      throw new Error("Convex n’a pas retourné l’identifiant du fichier.");
    }
    return result.storageId as Id<"_storage">;
  }

  async function saveMagazine(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setIsSaving(true);
    const formData = new FormData(event.currentTarget);
    const value = (name: string) => String(formData.get(name) ?? "");
    const selected = magazineDetail?.magazine;

    try {
      const coverFile = formData.get("coverFile");
      let coverImageId: Id<"media"> | null = selected?.coverImageId ?? null;
      if (coverFile instanceof File && coverFile.size > 0) {
        const allowedTypes = [
          "image/avif",
          "image/gif",
          "image/jpeg",
          "image/png",
          "image/webp",
        ];
        if (!allowedTypes.includes(coverFile.type)) {
          throw new Error("Format refusé. Utilisez JPEG, PNG, WebP, GIF ou AVIF.");
        }
        if (coverFile.size > 10 * 1024 * 1024) {
          throw new Error("L’image de couverture ne doit pas dépasser 10 Mo.");
        }
        const storageId = await uploadFile(coverFile, coverFile.type);
        coverImageId = await registerCoverImage({
          storageId,
          fileName: coverFile.name,
          alt: value("coverAlt"),
        });
      }
      if (!coverImageId) {
        throw new Error("Ajoutez une image de couverture.");
      }

      const pdfFile = formData.get("pdfFile");
      let pdfStorageId: Id<"_storage"> | null =
        selected?.pdfStorageId ?? null;
      if (pdfFile instanceof File && pdfFile.size > 0) {
        if (
          !pdfFile.name.toLowerCase().endsWith(".pdf") ||
          (pdfFile.type && pdfFile.type !== "application/pdf")
        ) {
          throw new Error("Le document doit être un fichier PDF.");
        }
        pdfStorageId = await uploadFile(pdfFile, "application/pdf");
      }
      if (!pdfStorageId) {
        throw new Error("Ajoutez le PDF du magazine.");
      }

      const issueDateValue = value("issueDate");
      const issueDate = new Date(`${issueDateValue}T00:00:00.000Z`).getTime();
      if (!issueDateValue || !Number.isFinite(issueDate)) {
        throw new Error("Choisissez une date de parution valide.");
      }
      const priceValue = value("price");
      const price = priceValue ? Number(priceValue) : null;
      if (price !== null && (!Number.isFinite(price) || price < 0)) {
        throw new Error("Saisissez un prix positif ou laissez le champ vide.");
      }
      if (price !== null && !value("currency").trim()) {
        throw new Error("Précisez la devise du prix.");
      }

      const magazineData = {
        type: value("type") as MagazineType,
        issueNumber: value("issueNumber"),
        title: value("title"),
        issueDate,
        summary: value("summary"),
        coverImageId,
        pdfStorageId,
        isPremium: formData.get("isPremium") === "on",
        price,
        currency: value("currency"),
        status: value("status") as PublicationStatus,
      };

      if (selected) {
        await updateMagazine({
          magazineId: selected._id,
          ...magazineData,
        });
      } else {
        await createMagazine(magazineData);
      }
      closeEditor();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Impossible d’enregistrer ce magazine.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function confirmDelete() {
    if (!pendingDelete || isDeleting) {
      return;
    }
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await removeMagazine({ magazineId: pendingDelete._id });
      setPendingDelete(null);
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : "Impossible de supprimer ce magazine.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  const selectedMagazine = magazineDetail?.magazine;
  const isEditingDetailLoading =
    editingId !== null && magazineDetail === undefined;

  return (
    <section aria-labelledby="magazines-title">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-editorial-accent">
            Axe Eco · Administration
          </p>
          <h1
            className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl"
            id="magazines-title"
          >
            Magazines
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-meta">
            Gérez les numéros du kiosque, leurs couvertures, leurs PDF et leur
            niveau d’accès.
          </p>
        </div>
        <Button
          className="gap-2 bg-brand text-white hover:bg-brand/90"
          onClick={openCreateDialog}
          type="button"
        >
          <Plus aria-hidden="true" className="size-4" />
          Ajouter un magazine
        </Button>
      </header>

      {errorMessage && (
        <p
          className="mt-4 rounded-lg border border-editorial-red/25 bg-editorial-red/5 px-4 py-3 text-sm text-editorial-red"
          role="alert"
        >
          {errorMessage}
        </p>
      )}

      {magazinesPage.status === "LoadingFirstPage" ? (
        <div className="flex min-h-52 items-center justify-center gap-2 text-sm text-meta">
          <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
          Chargement du kiosque…
        </div>
      ) : magazinesPage.results.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-border bg-secondary/60 px-5 py-12 text-center">
          <BookOpen aria-hidden="true" className="mx-auto size-8 text-meta" />
          <p className="mt-3 font-semibold text-ink">Aucun magazine pour le moment</p>
          <p className="mt-1 text-sm text-meta">
            Créez un numéro avec sa couverture et son PDF.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {magazinesPage.results.map((magazine) => (
            <article
              className="overflow-hidden rounded-xl border border-border bg-white"
              key={magazine._id}
            >
              <div className="relative aspect-[0.8] bg-gradient-to-br from-brand via-cyan to-editorial-accent">
                {magazine.coverUrl && (
                  <Image
                    alt={magazine.coverAlt || magazine.title}
                    className="object-cover"
                    fill
                    sizes="(max-width: 640px) 90vw, (max-width: 1280px) 45vw, 360px"
                    src={magazine.coverUrl}
                    unoptimized
                  />
                )}
              </div>
              <div className="space-y-3 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    className={`rounded-full ${
                      magazine.status === "published"
                        ? "bg-emerald-50 text-emerald-800"
                        : magazine.status === "archived"
                          ? "bg-secondary text-meta"
                          : "bg-gold/20 text-brand"
                    }`}
                  >
                    {magazine.status === "published"
                      ? "Publié"
                      : magazine.status === "archived"
                        ? "Archivé"
                        : "Brouillon"}
                  </Badge>
                  <Badge
                    className={`gap-1 rounded-full ${
                      magazine.isPremium
                        ? "bg-gold/20 text-brand"
                        : "bg-secondary text-meta"
                    }`}
                  >
                    {magazine.isPremium && (
                      <LockKeyhole aria-hidden="true" className="size-3" />
                    )}
                    {magazine.isPremium ? "Premium" : "Free"}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs font-semibold text-editorial-accent">
                    {magazine.issueNumber} · {formatDate(magazine.issueDate)}
                  </p>
                  <h2 className="mt-1 line-clamp-2 font-bold leading-5 text-ink">
                    {magazine.title}
                  </h2>
                </div>
                <p className="line-clamp-2 min-h-10 text-xs leading-5 text-meta">
                  {magazine.summary || "Aucun résumé."}
                </p>
                <div className="flex items-center justify-between border-t border-border pt-3">
                  <span className="inline-flex items-center gap-1.5 text-xs text-meta">
                    <FileText aria-hidden="true" className="size-3.5" />
                    {magazine.hasPdf ? "PDF prêt" : "PDF absent"}
                  </span>
                  <div className="flex items-center gap-1">
                    <Button
                      aria-label={`Modifier ${magazine.title}`}
                      className="size-8 text-brand"
                      onClick={() => openEditDialog(magazine)}
                      size="icon"
                      type="button"
                      variant="ghost"
                    >
                      <Pencil aria-hidden="true" className="size-4" />
                    </Button>
                    <Button
                      aria-label={`Supprimer ${magazine.title}`}
                      className="size-8 text-editorial-red"
                      onClick={() => {
                        setDeleteError(null);
                        setPendingDelete(magazine);
                      }}
                      size="icon"
                      type="button"
                      variant="ghost"
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {(magazinesPage.status === "CanLoadMore" ||
        magazinesPage.status === "LoadingMore") && (
        <div className="mt-5 flex justify-center">
          <Button
            className="border-brand text-brand hover:bg-brand/5"
            disabled={magazinesPage.status === "LoadingMore"}
            onClick={() => magazinesPage.loadMore(20)}
            type="button"
            variant="outline"
          >
            {magazinesPage.status === "LoadingMore" ? "Chargement…" : "Charger plus"}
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
          className="max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 sm:max-w-5xl sm:p-8"
          showCloseButton
        >
          <DialogTitle className="pr-10 text-xl font-extrabold text-ink">
            {editingId ? "Modifier le magazine" : "Ajouter un magazine"}
          </DialogTitle>
          {isEditingDetailLoading ? (
            <div className="flex min-h-40 items-center justify-center gap-2 text-sm text-meta">
              <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
              Chargement du magazine…
            </div>
          ) : (
            <MagazineForm
              key={editorSession}
              detail={magazineDetail ?? null}
              errorMessage={errorMessage}
              isEditing={Boolean(editingId)}
              isSaving={isSaving}
              onCancel={closeEditor}
              onSubmit={saveMagazine}
              selectedMagazine={selectedMagazine}
            />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open && !isDeleting) {
            setPendingDelete(null);
            setDeleteError(null);
          }
        }}
      >
        <AlertDialogContent className="rounded-2xl bg-white p-5 sm:p-6">
          <AlertDialogTitle className="text-lg font-extrabold text-ink">
            Supprimer ce magazine ?
          </AlertDialogTitle>
          <AlertDialogDescription className="leading-6">
            « {pendingDelete?.title} » sera retiré du catalogue. Cette action est
            irréversible.
          </AlertDialogDescription>
          {deleteError && (
            <p className="text-sm text-editorial-red" role="alert">
              {deleteError}
            </p>
          )}
          <AlertDialogFooter className="border-0 bg-transparent p-0">
            <AlertDialogCancel disabled={isDeleting}>Annuler</AlertDialogCancel>
            <Button
              className="bg-editorial-red text-white hover:bg-editorial-red/90"
              disabled={isDeleting}
              onClick={() => void confirmDelete()}
              type="button"
            >
              {isDeleting && (
                <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
              )}
              Supprimer
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

function MagazineForm({
  detail,
  errorMessage,
  isEditing,
  isSaving,
  onCancel,
  onSubmit,
  selectedMagazine,
}: {
  detail: MagazineDetail | null;
  errorMessage: string | null;
  isEditing: boolean;
  isSaving: boolean;
  onCancel: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  selectedMagazine: MagazineDetail["magazine"] | undefined;
}) {
  const issueDate = selectedMagazine?.issueDate;
  const magazine = selectedMagazine;
  return (
    <form className="mt-5 space-y-4" onSubmit={onSubmit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1.5">
          <span className="block text-sm font-semibold text-ink">Type</span>
          <NativeSelect
            className="w-full"
            defaultValue={magazine?.type ?? "biweekly"}
            name="type"
          >
            <NativeSelectOption value="biweekly">Édition régulière</NativeSelectOption>
            <NativeSelectOption value="special">Hors-série</NativeSelectOption>
          </NativeSelect>
        </label>
        <Field
          label="Numéro"
          name="issueNumber"
          defaultValue={magazine?.issueNumber}
          placeholder="N° 12"
          required
        />
      </div>
      <Field
        label="Titre"
        name="title"
        defaultValue={magazine?.title}
        required
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Date de parution"
          name="issueDate"
          type="date"
          defaultValue={issueDate ? toDateInput(issueDate) : ""}
          required
        />
        <label className="space-y-1.5">
          <span className="block text-sm font-semibold text-ink">Statut</span>
          <NativeSelect
            className="w-full"
            defaultValue={magazine?.status ?? "draft"}
            name="status"
          >
            <NativeSelectOption value="draft">Brouillon</NativeSelectOption>
            <NativeSelectOption value="published">Publié</NativeSelectOption>
            <NativeSelectOption value="archived">Archivé</NativeSelectOption>
          </NativeSelect>
        </label>
      </div>
      <label className="block space-y-1.5">
        <span className="text-sm font-semibold text-ink">Résumé</span>
        <textarea
          className="min-h-24 w-full rounded-md border border-input bg-white px-3 py-2 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-gold"
          defaultValue={magazine?.summary ?? ""}
          maxLength={1000}
          name="summary"
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Prix papier (facultatif)"
          name="price"
          type="number"
          min="0"
          step="0.01"
          defaultValue={magazine?.price ?? ""}
        />
        <Field
          label="Devise"
          name="currency"
          defaultValue={magazine?.currency ?? "XAF"}
          maxLength={8}
        />
      </div>
      <label className="flex min-h-10 items-center gap-2 rounded-md bg-secondary/60 px-3 py-2 text-sm font-medium text-ink">
        <input
          className="size-4 accent-brand"
          defaultChecked={magazine?.isPremium ?? false}
          name="isPremium"
          type="checkbox"
        />
        Réserver ce numéro aux abonnés Premium
      </label>

      {detail?.coverUrl && (
        <div className="space-y-1.5">
          <span className="block text-sm font-semibold text-ink">
            Couverture actuelle
          </span>
          <Image
            alt={detail.coverAlt || magazine?.title || "Couverture du magazine"}
            className="aspect-[0.72] max-h-80 w-auto rounded-lg border border-border object-cover"
            height={400}
            src={detail.coverUrl}
            unoptimized
            width={280}
          />
        </div>
      )}
      <label className="block space-y-1.5">
        <span className="text-sm font-semibold text-ink">
          Image de couverture {magazine?.coverImageId ? "(remplacer)" : ""}
        </span>
        <input
          accept="image/avif,image/gif,image/jpeg,image/png,image/webp"
          className="block min-h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm text-ink file:mr-3 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-1 file:text-xs file:font-semibold file:text-brand"
          name="coverFile"
          type="file"
        />
        <span className="block text-xs text-meta">
          JPEG, PNG, WebP, GIF ou AVIF · 10 Mo maximum. Une image est obligatoire.
        </span>
      </label>
      <Field
        label="Texte alternatif de la couverture"
        name="coverAlt"
        defaultValue={detail?.coverAlt ?? magazine?.title ?? ""}
        required
      />
      <label className="block space-y-1.5">
        <span className="text-sm font-semibold text-ink">
          Fichier PDF {magazine?.pdfStorageId ? "(remplacer)" : ""}
        </span>
        <input
          accept="application/pdf,.pdf"
          className="block min-h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm text-ink file:mr-3 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-1 file:text-xs file:font-semibold file:text-brand"
          name="pdfFile"
          type="file"
        />
        <span className="block text-xs text-meta">
          {magazine?.pdfStorageId
            ? "Un PDF existe déjà ; laissez vide pour le conserver."
            : "Ajoutez le PDF du numéro. Il sera proposé dans le lecteur intégré."}
        </span>
      </label>

      {errorMessage && (
        <p className="rounded-lg border border-editorial-red/25 bg-editorial-red/5 px-3 py-2 text-sm text-editorial-red" role="alert">
          {errorMessage}
        </p>
      )}
      <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
        <Button
          className="border-brand text-brand"
          disabled={isSaving}
          onClick={onCancel}
          type="button"
          variant="outline"
        >
          Annuler
        </Button>
        <Button
          className="bg-brand text-white hover:bg-brand/90"
          disabled={isSaving}
          type="submit"
        >
          {isSaving && (
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
          )}
          {isSaving
            ? "Enregistrement…"
            : isEditing
              ? "Enregistrer les modifications"
              : "Créer le magazine"}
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
  required = false,
  ...props
}: {
  label: string;
  name: string;
  defaultValue?: string | number;
  type?: string;
  required?: boolean;
} & Omit<ComponentProps<typeof Input>, "defaultValue" | "name" | "type">) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-semibold text-ink">{label}</span>
      <Input
        className="h-10 bg-white"
        defaultValue={defaultValue}
        name={name}
        required={required}
        type={type}
        {...props}
      />
    </label>
  );
}

function formatDate(timestamp: number) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(timestamp);
}

function toDateInput(timestamp: number) {
  return new Date(timestamp).toISOString().slice(0, 10);
}
