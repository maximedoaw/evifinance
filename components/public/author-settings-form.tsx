"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { CheckCircle2, LoaderCircle, Save, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/convex/_generated/api";

export function AuthorSettingsForm() {
  const settings = useQuery(api.profiles.getMyAuthorSettings, {});

  if (settings === undefined) {
    return (
      <div
        aria-busy="true"
        className="h-72 animate-pulse rounded-2xl border border-border bg-white"
      />
    );
  }

  if (settings === null) {
    return (
      <section className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-8">
        <h2 className="text-lg font-bold text-ink">Connexion requise</h2>
        <p className="mt-2 text-sm leading-6 text-meta">
          Connectez-vous pour modifier le nom affiché sous vos articles.
        </p>
        <Button
          className="mt-5"
          nativeButton={false}
          render={<Link href="/login" />}
        >
          Se connecter
        </Button>
      </section>
    );
  }

  return (
    <AuthorNameForm
      initialAuthorName={settings.authorName}
      key={settings.authorName}
    />
  );
}

function AuthorNameForm({
  initialAuthorName,
}: {
  initialAuthorName: string;
}) {
  const updateAuthorName = useMutation(api.profiles.updateMyAuthorName);
  const [authorName, setAuthorName] = useState(initialAuthorName);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const normalizedName = authorName.trim();
    if (!normalizedName || normalizedName.length > 80) {
      setErrorMessage("Saisissez un nom compris entre 1 et 80 caractères.");
      return;
    }

    setIsSaving(true);
    try {
      await updateAuthorName({ authorName: normalizedName });
      setAuthorName(normalizedName);
      setSuccessMessage("Votre nom public a bien été enregistré.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Impossible d’enregistrer votre nom public.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
      <div className="border-b border-border bg-secondary/60 px-5 py-5 sm:px-8 sm:py-6">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand text-gold">
            <UserRound aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-ink sm:text-lg">
              Nom public du rédacteur
            </h2>
            <p className="mt-1 text-sm leading-6 text-meta">
              Choisissez la signature visible à la fin de vos articles.
            </p>
          </div>
        </div>
      </div>

      <form className="space-y-6 p-5 sm:p-8" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <label
            className="text-sm font-semibold text-ink"
            htmlFor="author-name"
          >
            Nom affiché comme auteur
          </label>
          <Input
            autoComplete="name"
            disabled={isSaving}
            id="author-name"
            maxLength={80}
            onChange={(event) => {
              setAuthorName(event.target.value);
              setErrorMessage(null);
              setSuccessMessage(null);
            }}
            placeholder="Ex. Marie Nguema ou La rédaction"
            required
            value={authorName}
          />
          <p className="text-xs leading-5 text-meta">
            Ce nom est indépendant de votre nom de compte et sera utilisé sur
            tous vos articles.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-background p-4 sm:p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-meta">
            Aperçu de la signature
          </p>
          <p className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-ink">
            <UserRound
              aria-hidden="true"
              className="size-4 text-editorial-accent"
            />
            {authorName.trim() || "Votre nom d’auteur"}
          </p>
        </div>

        {errorMessage && (
          <p className="text-sm text-editorial-red" role="alert">
            {errorMessage}
          </p>
        )}
        {successMessage && (
          <p
            className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700"
            role="status"
          >
            <CheckCircle2 aria-hidden="true" className="size-4" />
            {successMessage}
          </p>
        )}

        <div className="flex justify-end border-t border-border pt-5">
          <Button
            className="w-full gap-2 sm:w-auto"
            disabled={isSaving || !authorName.trim()}
            type="submit"
          >
            {isSaving ? (
              <LoaderCircle
                aria-hidden="true"
                className="size-4 animate-spin"
              />
            ) : (
              <Save aria-hidden="true" className="size-4" />
            )}
            {isSaving ? "Enregistrement…" : "Enregistrer"}
          </Button>
        </div>
      </form>
    </section>
  );
}
