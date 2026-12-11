import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthPanel } from "@/components/public/auth-panel";
import { AuthShell } from "@/components/public/auth-shell";

export const metadata: Metadata = {
  title: "Créer un compte",
  description: "Créez votre compte Axe Capital.",
};

export default function RegisterPage() {
  return (
    <AuthShell>
      <Suspense fallback={<p role="status">Chargement…</p>}>
        <AuthPanel mode="register" />
      </Suspense>
    </AuthShell>
  );
}
