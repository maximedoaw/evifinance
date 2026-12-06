import type { Metadata } from "next";
import { AuthPanel } from "@/components/public/auth-panel";
import { AuthShell } from "@/components/public/auth-shell";

export const metadata: Metadata = {
  title: "Connexion",
  description: "Connectez-vous à votre compte EviFinance.",
};

export default function LoginPage() {
  return (
    <AuthShell>
      <AuthPanel mode="login" />
    </AuthShell>
  );
}
