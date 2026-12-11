"use client";

import { useSyncExternalStore } from "react";
import { LayoutGrid, Table2 } from "lucide-react";

type AdminListView = "table" | "grid";

const storageKey = "Axe Capital-admin-list-view";
const changeEvent = "Axe Capital-admin-list-view-change";

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(changeEvent, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(changeEvent, onStoreChange);
  };
}

function getSnapshot(): AdminListView {
  return window.localStorage.getItem(storageKey) === "grid" ? "grid" : "table";
}

function getServerSnapshot(): AdminListView {
  return "table";
}

export function useAdminListView() {
  const view = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  function updateView(nextView: AdminListView) {
    window.localStorage.setItem(storageKey, nextView);
    window.dispatchEvent(new Event(changeEvent));
  }

  return [view, updateView] as const;
}

export function AdminListViewToggle({
  view,
  onChange,
}: {
  view: AdminListView;
  onChange: (view: AdminListView) => void;
}) {
  return (
    <div
      aria-label="Mode d’affichage"
      className="inline-flex h-11 shrink-0 items-center rounded-lg border border-border bg-white p-1"
      role="group"
    >
      <button
        aria-pressed={view === "table"}
        className={`inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold transition-colors ${
          view === "table"
            ? "bg-brand text-white"
            : "text-meta hover:bg-secondary hover:text-ink"
        }`}
        onClick={() => onChange("table")}
        type="button"
      >
        <Table2 aria-hidden="true" className="size-4" />
        Tableau
      </button>
      <button
        aria-pressed={view === "grid"}
        className={`inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold transition-colors ${
          view === "grid"
            ? "bg-brand text-white"
            : "text-meta hover:bg-secondary hover:text-ink"
        }`}
        onClick={() => onChange("grid")}
        type="button"
      >
        <LayoutGrid aria-hidden="true" className="size-4" />
        Grille
      </button>
    </div>
  );
}
