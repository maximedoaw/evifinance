function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[calc(100dvh-4.25rem)] flex-1 flex-col bg-secondary">
      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6 sm:py-14">
        {children}
      </main>

      <footer className="px-4 pb-5 text-center text-xs text-meta">
        © Copyright Axe Capital 2026. Tous droits réservés.
      </footer>
    </div>
  );
}

export { AuthShell };
