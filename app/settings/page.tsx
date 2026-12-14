import type { Metadata } from "next";

import { AuthorSettingsForm } from "@/components/public/author-settings-form";
import { Container } from "@/components/public/container";

export const metadata: Metadata = {
  title: "Paramètres du rédacteur",
};

export default function SettingsPage() {
  return (
    <main className="min-h-screen pb-16">
      <Container className="pt-8 sm:pt-12">
        <header className="mb-7 max-w-2xl sm:mb-9">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-editorial-accent">
            Mon compte
          </p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-[-0.035em] text-ink sm:text-3xl">
            Paramètres du rédacteur
          </h1>
          <p className="mt-3 text-sm leading-6 text-meta sm:text-base">
            Gérez le nom professionnel affiché à la fin de vos articles.
          </p>
        </header>

        <div className="max-w-2xl">
          <AuthorSettingsForm />
        </div>
      </Container>
    </main>
  );
}
