"use client";

import { useState, type FormEvent } from "react";
import { useMutation } from "convex/react";

import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";

type NewsletterFormProps = {
  id: string;
  layout?: "stacked" | "inline";
  buttonLabel?: string;
};

export function NewsletterForm({
  id,
  layout = "stacked",
  buttonLabel = "S’inscrire",
}: NewsletterFormProps) {
  const subscribe = useMutation(api.newsletter.subscribe);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    message: string;
    isError: boolean;
  } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const email = formData.get("email");

    if (typeof email !== "string") {
      setFeedback({
        message: "Veuillez saisir une adresse e-mail valide.",
        isError: true,
      });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const result = await subscribe({ email });
      setFeedback({
        message:
          result === "already_subscribed"
            ? "Cette adresse e-mail est déjà inscrite."
            : "Merci, votre inscription à la newsletter est confirmée.",
        isError: false,
      });
      if (result === "subscribed") {
        form.reset();
      }
    } catch (error) {
      console.error("Impossible d’inscrire l’adresse à la newsletter.", error);
      setFeedback({
        message:
          error instanceof Error &&
          error.message.includes("adresse e-mail valide")
            ? error.message
            : "L’inscription a échoué. Veuillez réessayer.",
        isError: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClassName =
    layout === "inline"
      ? "h-11 min-w-0 flex-1 rounded-md border border-input px-3 text-sm outline-none placeholder:text-meta focus-visible:ring-2 focus-visible:ring-cyan"
      : "h-11 w-full rounded-md border border-input px-3 text-sm outline-none placeholder:text-meta focus-visible:ring-2 focus-visible:ring-cyan";

  return (
    <form
      className={
        layout === "inline"
          ? "flex flex-col gap-2 sm:flex-row"
          : "space-y-2"
      }
      onSubmit={handleSubmit}
    >
      <label className="sr-only" htmlFor={id}>
        Votre adresse e-mail
      </label>
      <input
        aria-describedby={feedback ? `${id}-feedback` : undefined}
        autoComplete="email"
        className={inputClassName}
        id={id}
        maxLength={254}
        name="email"
        placeholder="Votre e-mail"
        required
        type="email"
      />
      <Button
        className={
          layout === "inline"
            ? "h-11 px-5 font-bold"
            : "h-10 w-full font-bold"
        }
        disabled={isSubmitting}
        type="submit"
      >
        {isSubmitting ? "Inscription..." : buttonLabel}
      </Button>
      {feedback && (
        <p
          aria-live="polite"
          className={`text-left text-xs ${
            feedback.isError ? "text-destructive" : "text-ink"
          } ${layout === "inline" ? "sm:basis-full" : ""}`}
          id={`${id}-feedback`}
          role={feedback.isError ? "alert" : "status"}
        >
          {feedback.message}
        </p>
      )}
    </form>
  );
}
