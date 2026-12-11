"use client";

import { SignIn, SignUp } from "@clerk/nextjs";
import { useSearchParams } from "next/navigation";

type AuthMode = "login" | "register";

function getSafeRedirect(redirectTo: string | null) {
  if (!redirectTo) {
    return "/";
  }

  try {
    const baseUrl = "https://Axe Capital.invalid";
    const destination = new URL(redirectTo, baseUrl);
    if (destination.origin === baseUrl) {
      return `${destination.pathname}${destination.search}${destination.hash}`;
    }
  } catch {
    return "/";
  }

  return "/";
}

function AuthPanel({ mode }: { mode: AuthMode }) {
  const searchParams = useSearchParams();
  const redirectTo = getSafeRedirect(searchParams.get("redirectTo"));
  const redirectQuery =
    redirectTo === "/" ? "" : `?redirectTo=${encodeURIComponent(redirectTo)}`;

  return (
    <section className="w-full max-w-sm">
      {mode === "register" ? (
        <SignUp
          forceRedirectUrl={redirectTo}
          routing="hash"
          signInUrl={`/login${redirectQuery}`}
        />
      ) : (
        <SignIn
          forceRedirectUrl={redirectTo}
          routing="hash"
          signUpUrl={`/register${redirectQuery}`}
        />
      )}
    </section>
  );
}

export { AuthPanel };
