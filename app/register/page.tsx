import type { Metadata } from "next";
import { AuthPanel } from "@/components/public/auth-panel";
import { AuthShell } from "@/components/public/auth-shell";

export const metadata: Metadata = {
  title: "Créer un compte",
  description: "Créez votre compte EviFinance.",
};

export default function RegisterPage() {
  return (
    <AuthShell>
      <AuthPanel mode="register" />
    </AuthShell>
  );
}
