"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";

type AuthMode = "login" | "register";

function getPostAuthRedirect() {
  const redirectTo = new URLSearchParams(window.location.search).get("redirectTo");
  if (!redirectTo) return "/";

  try {
    const destination = new URL(redirectTo, window.location.origin);
    if (destination.origin === window.location.origin) {
      return `${destination.pathname}${destination.search}${destination.hash}`;
    }
  } catch {
    return "/";
  }
  return "/";
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" className="size-5" viewBox="0 0 48 48">
      <path
        fill="#4285F4"
        d="M43.6 20.1H42V20H24v8h11.3A12 12 0 0 1 24 36a12 12 0 1 1 8-20l5.7-5.7A20 20 0 1 0 44 24c0-1.3-.1-2.6-.4-3.9Z"
      />
      <path
        fill="#34A853"
        d="M6.3 14.7 12.9 19A12 12 0 0 1 32 16l5.7-5.7A20 20 0 0 0 6.3 14.7Z"
      />
      <path
        fill="#FBBC05"
        d="M24 44c5.2 0 9.9-2 13.4-5.3L31.2 33A12 12 0 0 1 12.8 29l-6.5 5A20 20 0 0 0 24 44Z"
      />
      <path
        fill="#EA4335"
        d="M12.8 29a12 12 0 0 1 .1-10l-6.6-4.3a20 20 0 0 0 0 19.3l6.5-5Z"
      />
    </svg>
  );
}

function AuthPanel({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const isRegister = mode === "register";
  const [message, setMessage] = useState("");
  const [pendingProvider, setPendingProvider] = useState<"google" | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setIsSubmitting(true);

    try {
      const formData = new FormData(event.currentTarget);
      if (
        isRegister &&
        formData.get("password") !== formData.get("passwordConfirmation")
      ) {
        setMessage("Les mots de passe ne correspondent pas.");
        return;
      }

      const email = String(formData.get("email"));
      const password = String(formData.get("password"));
      const callbackURL = getPostAuthRedirect();
      const result = isRegister
        ? await authClient.signUp.email({
            name: String(formData.get("name")),
            email,
            password,
            callbackURL,
          })
        : await authClient.signIn.email({
            email,
            password,
            rememberMe: formData.get("remember") === "on",
            callbackURL,
          });

      if (result.error) {
        setMessage(
          result.error.message ??
            "L’authentification a échoué. Vérifiez vos informations et réessayez.",
        );
        return;
      }

      router.push(callbackURL);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "L’authentification a échoué. Veuillez réessayer.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    setMessage("");
    setPendingProvider("google");

    try {
      const callbackURL = getPostAuthRedirect();
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL,
      });

      if (error) {
        setMessage(error.message ?? "La connexion Google a échoué. Réessayez.");
      }
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "La connexion Google a échoué. Réessayez.",
      );
    } finally {
      setPendingProvider(null);
    }
  }

  return (
    <section
      aria-labelledby="auth-title"
      className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl sm:p-8"
    >
      <header className="mb-7 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-ink" id="auth-title">
          {isRegister ? "Créer un compte" : "Connexion"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-meta">
          {isRegister
            ? "Rejoignez EviFinance et personnalisez votre expérience."
            : "Accédez au meilleur de l’information en vous connectant à votre compte."}
        </p>
      </header>

      <div className="space-y-3">
        <button
          className="flex h-11 w-full items-center justify-center gap-3 rounded-md border border-[#dadce0] bg-white px-4 text-sm font-medium text-[#3c4043] transition-colors hover:bg-[#f8faff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4285f4]"
          disabled={pendingProvider !== null || isSubmitting}
          onClick={handleGoogleSignIn}
          type="button"
        >
          <GoogleMark />
          {pendingProvider === "google" ? "Connexion à Google…" : "Continuer avec Google"}
        </button>
      </div>

      <div className="my-6 flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs font-medium uppercase tracking-wide text-meta">
          ou par e-mail
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        {isRegister && (
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink" htmlFor="name">
              Nom <span className="text-editorial-accent">*</span>
            </label>
            <input
              autoComplete="name"
              className="h-11 w-full rounded-md border border-input bg-white px-3 text-sm text-ink outline-none placeholder:text-[#9aa3b2] focus-visible:border-cyan focus-visible:ring-2 focus-visible:ring-cyan/20"
              id="name"
              name="name"
              placeholder="Votre nom"
              required
            />
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-ink" htmlFor="email">
            Adresse e-mail <span className="text-editorial-accent">*</span>
          </label>
          <input
            autoComplete="email"
            className="h-11 w-full rounded-md border border-input bg-white px-3 text-sm text-ink outline-none placeholder:text-[#9aa3b2] focus-visible:border-cyan focus-visible:ring-2 focus-visible:ring-cyan/20"
            id="email"
            name="email"
            placeholder="Votre adresse e-mail"
            required
            type="email"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-ink" htmlFor="password">
            Mot de passe <span className="text-editorial-accent">*</span>
          </label>
          <input
            autoComplete={isRegister ? "new-password" : "current-password"}
            className="h-11 w-full rounded-md border border-input bg-white px-3 text-sm text-ink outline-none placeholder:text-[#9aa3b2] focus-visible:border-cyan focus-visible:ring-2 focus-visible:ring-cyan/20"
            id="password"
            maxLength={128}
            minLength={8}
            name="password"
            placeholder="Votre mot de passe"
            required
            type="password"
          />
        </div>

        {isRegister && (
          <div>
            <label
              className="mb-1.5 block text-sm font-semibold text-ink"
              htmlFor="password-confirmation"
            >
              Confirmation du mot de passe{" "}
              <span className="text-editorial-accent">*</span>
            </label>
            <input
              autoComplete="new-password"
              className="h-11 w-full rounded-md border border-input bg-white px-3 text-sm text-ink outline-none placeholder:text-[#9aa3b2] focus-visible:border-cyan focus-visible:ring-2 focus-visible:ring-cyan/20"
              id="password-confirmation"
              maxLength={128}
              minLength={8}
              name="passwordConfirmation"
              placeholder="Confirmez votre mot de passe"
              required
              type="password"
            />
          </div>
        )}

        {isRegister ? (
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink" htmlFor="interests">
              Vos centres d’intérêt
            </label>
            <select
              className="h-11 w-full rounded-md border border-input bg-white px-3 text-sm text-meta outline-none focus-visible:border-cyan focus-visible:ring-2 focus-visible:ring-cyan/20"
              defaultValue=""
              id="interests"
              name="interests"
            >
              <option disabled value="">
                Choisir un centre d’intérêt
              </option>
              <option value="economie">Économie</option>
              <option value="finance">Finance</option>
              <option value="entreprises">Entreprises</option>
              <option value="marches">Marchés</option>
              <option value="energie">Énergie</option>
            </select>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3 text-sm">
            <label className="inline-flex items-center gap-2 font-medium text-ink">
              <input
                className="size-4 rounded border-input accent-editorial-accent"
                name="remember"
                type="checkbox"
              />
              Rester connecté
            </label>
            <button
              className="font-medium text-ink underline-offset-4 hover:text-editorial-accent hover:underline"
              onClick={() =>
                setMessage(
                "La réinitialisation par e-mail sera disponible après la configuration d’un service d’envoi d’e-mails.",
                )
              }
              type="button"
            >
              Mot de passe oublié ?
            </button>
          </div>
        )}

        {isRegister && (
          <label className="flex items-start gap-2 text-xs leading-relaxed text-meta">
            <input
              className="mt-0.5 size-4 shrink-0 rounded border-input accent-editorial-accent"
              name="terms"
              required
              type="checkbox"
            />
            <span>
              J’accepte les conditions générales d’utilisation et la politique de
              confidentialité.
            </span>
          </label>
        )}

        <button
          className="h-11 w-full rounded-md bg-editorial-accent px-4 text-sm font-bold text-white transition-colors hover:bg-editorial-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-editorial-accent"
          disabled={isSubmitting || pendingProvider !== null}
          type="submit"
        >
          {isSubmitting
            ? "Veuillez patienter…"
            : isRegister
              ? "Créer mon compte"
              : "Connectez-vous"}
        </button>

        {message && (
          <p
            aria-live="polite"
            className="rounded-md bg-secondary px-3 py-2.5 text-sm leading-relaxed text-ink"
            role="status"
          >
            {message}
          </p>
        )}
      </form>

      <p className="mt-6 text-center text-sm text-ink">
        {isRegister ? "Vous avez déjà un compte ?" : "Pas de compte ?"}{" "}
        <Link
          className="font-bold text-ink underline-offset-4 hover:text-editorial-accent hover:underline"
          href={isRegister ? "/login" : "/register"}
        >
          {isRegister ? "Connectez-vous" : "Inscrivez-vous"}
        </Link>
      </p>

      <Link
        className="mt-6 flex items-center justify-center gap-2 text-sm font-medium text-cyan hover:underline"
        href="/"
      >
        <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 24 24">
          <path
            d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V10Z"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
          />
        </svg>
        Retourner à la page d’accueil
      </Link>
    </section>
  );
}

export { AuthPanel };
