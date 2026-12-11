"use client";

import { useState, type FormEvent } from "react";
import { useMutation, usePaginatedQuery } from "convex/react";
import Image from "next/image";
import {
  ArrowUpRight,
  LoaderCircle,
  Pencil,
  Play,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import type { FunctionReturnType } from "convex/server";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

const INITIAL_PAGE_SIZE = 10;

type VideoStatus = "draft" | "published" | "archived";
type VideoSummary = FunctionReturnType<
  typeof api.videos.listForAdmin
>["page"][number];
type VideoForm = {
  title: string;
  description: string;
  youtubeUrl: string;
  status: VideoStatus;
};

const EMPTY_FORM: VideoForm = {
  title: "",
  description: "",
  youtubeUrl: "",
  status: "draft",
};

const statusLabels: Record<VideoStatus, string> = {
  draft: "Brouillon",
  published: "Publiée",
  archived: "Archivée",
};

const statusVariants: Record<
  VideoStatus,
  "secondary" | "cyan" | "outline"
> = {
  draft: "secondary",
  published: "cyan",
  archived: "outline",
};

export function VideosManager() {
  const [form, setForm] = useState<VideoForm>({ ...EMPTY_FORM });
  const [editingId, setEditingId] = useState<Id<"videos"> | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [removingId, setRemovingId] = useState<Id<"videos"> | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const videosPage = usePaginatedQuery(
    api.videos.listForAdmin,
    {},
    { initialNumItems: INITIAL_PAGE_SIZE },
  );
  const createVideo = useMutation(api.videos.create);
  const updateVideo = useMutation(api.videos.update);
  const removeVideo = useMutation(api.videos.remove);

  function resetEditor() {
    setForm({ ...EMPTY_FORM });
    setEditingId(null);
    setErrorMessage(null);
  }

  function editVideo(video: VideoSummary) {
    setForm({
      title: video.title,
      description: video.description ?? "",
      youtubeUrl: video.youtubeUrl,
      status: video.status,
    });
    setEditingId(video._id);
    setErrorMessage(null);
    setSuccessMessage(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSaving(true);

    try {
      if (editingId) {
        await updateVideo({ ...form, videoRecordId: editingId });
        setSuccessMessage("La vidéo a été mise à jour.");
      } else {
        await createVideo(form);
        setSuccessMessage("La vidéo a été ajoutée.");
      }

      setForm({ ...EMPTY_FORM });
      setEditingId(null);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Une erreur est survenue pendant l’enregistrement.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteVideo(video: VideoSummary) {
    if (
      !window.confirm(
        `Supprimer définitivement la vidéo « ${video.title} » ?`,
      )
    ) {
      return;
    }

    setErrorMessage(null);
    setSuccessMessage(null);
    setRemovingId(video._id);

    try {
      await removeVideo({ videoRecordId: video._id });
      if (editingId === video._id) {
        resetEditor();
      }
      setSuccessMessage("La vidéo a été supprimée.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "La vidéo n’a pas pu être supprimée.",
      );
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <section aria-labelledby="admin-videos-heading" className="space-y-7">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-editorial-accent">
          Administration éditoriale
        </p>
        <h1
          className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl"
          id="admin-videos-heading"
        >
          Vidéos YouTube
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-meta">
          Ajoutez et gérez les vidéos affichées dans la rubrique AxeCapital TV.
          Seuls les liens YouTube sont acceptés, aucun fichier vidéo n’est
          téléversé.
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
            {editingId ? "Modifier la vidéo" : "Ajouter une vidéo"}
          </h2>
          {editingId && (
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
            <span>Titre</span>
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
              placeholder="Ex. Les enjeux économiques de la semaine"
              required
              value={form.title}
            />
          </label>

          <label className="space-y-1.5 text-sm font-semibold text-ink">
            <span>Lien de la vidéo YouTube</span>
            <Input
              autoComplete="url"
              className="h-10 bg-white"
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  youtubeUrl: event.target.value,
                }))
              }
              placeholder="https://www.youtube.com/watch?v=..."
              required
              type="url"
              value={form.youtubeUrl}
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_12rem]">
          <label className="space-y-1.5 text-sm font-semibold text-ink">
            <span>Description (facultative)</span>
            <textarea
              className="min-h-24 w-full rounded-lg border border-input bg-white px-3 py-2 text-sm leading-relaxed text-ink outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              maxLength={1000}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
              placeholder="Quelques mots pour présenter la vidéo."
              value={form.description}
            />
          </label>

          <label className="space-y-1.5 text-sm font-semibold text-ink">
            <span>Visibilité</span>
            <select
              className="h-10 w-full rounded-lg border border-input bg-white px-3 text-sm text-ink outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              onChange={(event) => {
                const status = event.target.value;
                if (
                  status === "draft" ||
                  status === "published" ||
                  status === "archived"
                ) {
                  setForm((current) => ({ ...current, status }));
                }
              }}
              value={form.status}
            >
              <option value="draft">Brouillon</option>
              <option value="published">Publiée</option>
              <option value="archived">Archivée</option>
            </select>
          </label>
        </div>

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
            : editingId
              ? "Enregistrer les modifications"
              : "Ajouter la vidéo"}
        </Button>
      </form>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-ink">Vidéos enregistrées</h2>
          <span className="text-xs text-meta">
            {videosPage.results.length} affichée
            {videosPage.results.length > 1 ? "s" : ""}
          </span>
        </div>

        {videosPage.status === "LoadingFirstPage" ? (
          <p className="rounded-lg border border-border p-5 text-sm text-meta">
            Chargement des vidéos…
          </p>
        ) : videosPage.results.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-meta">
            Aucune vidéo n’est encore enregistrée.
          </p>
        ) : (
          <ul className="space-y-3">
            {videosPage.results.map((video) => (
              <li key={video._id}>
                <article className="rounded-xl border border-border p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <a
                      aria-label={`Aperçu de ${video.title} sur YouTube`}
                      className="group relative aspect-video w-full shrink-0 overflow-hidden rounded-lg bg-brand sm:w-44"
                      href={video.youtubeUrl}
                      rel="noreferrer"
                      target="_blank"
                    >
                      <Image
                        alt={`Miniature de ${video.title}`}
                        className="object-cover transition-transform group-hover:scale-105"
                        fill
                        sizes="(max-width: 640px) 100vw, 176px"
                        src={`https://img.youtube.com/vi/${video.videoId}/hqdefault.jpg`}
                        unoptimized
                      />
                      <span className="sr-only">Ouvrir sur YouTube</span>
                      <Play
                        aria-hidden="true"
                        className="absolute left-1/2 top-1/2 size-9 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-brand shadow"
                      />
                    </a>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-ink">{video.title}</h3>
                        <Badge variant={statusVariants[video.status]}>
                          {statusLabels[video.status]}
                        </Badge>
                      </div>
                      {video.description && (
                        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-meta">
                          {video.description}
                        </p>
                      )}
                      <a
                        className="mt-2 inline-flex max-w-full items-center gap-1 break-all text-xs font-medium text-editorial-accent hover:underline"
                        href={video.youtubeUrl}
                        rel="noreferrer"
                        target="_blank"
                      >
                        {video.youtubeUrl}
                        <ArrowUpRight
                          aria-hidden="true"
                          className="size-3.5 shrink-0"
                        />
                      </a>
                      <p className="mt-2 text-xs text-meta">
                        Modifiée le{" "}
                        {new Intl.DateTimeFormat("fr-FR", {
                          dateStyle: "medium",
                        }).format(video.updatedAt)}
                      </p>
                    </div>

                    <div className="flex shrink-0 gap-2">
                      <Button
                        aria-label={`Modifier ${video.title}`}
                        className="gap-1.5"
                        onClick={() => editVideo(video)}
                        size="sm"
                        type="button"
                        variant="outline"
                      >
                        <Pencil aria-hidden="true" />
                        Modifier
                      </Button>
                      <Button
                        aria-label={`Supprimer ${video.title}`}
                        className="gap-1.5"
                        disabled={removingId === video._id}
                        onClick={() => deleteVideo(video)}
                        size="sm"
                        type="button"
                        variant="destructive"
                      >
                        {removingId === video._id ? (
                          <LoaderCircle
                            aria-hidden="true"
                            className="animate-spin"
                          />
                        ) : (
                          <Trash2 aria-hidden="true" />
                        )}
                        Supprimer
                      </Button>
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}

        {videosPage.status === "CanLoadMore" && (
          <div className="flex justify-center pt-2">
            <Button
              onClick={() => videosPage.loadMore(INITIAL_PAGE_SIZE)}
              type="button"
              variant="outline"
            >
              Charger plus
            </Button>
          </div>
        )}
        {videosPage.status === "LoadingMore" && (
          <p className="flex items-center justify-center gap-2 py-3 text-sm text-meta">
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            Chargement…
          </p>
        )}
      </div>
    </section>
  );
}
