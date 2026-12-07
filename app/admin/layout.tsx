import { Suspense } from "react";
import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/admin-shell";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[55vh] items-center justify-center bg-secondary px-5">
          <p className="text-sm font-medium text-meta" role="status">
            Chargement de l’espace d’administration…
          </p>
        </main>
      }
    >
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
