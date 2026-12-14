"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { ArrowDown, ArrowUp, GripVertical, LoaderCircle } from "lucide-react";
import type { FunctionReturnType } from "convex/server";

import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

type CategoryOrderItem = FunctionReturnType<
  typeof api.adminEditorial.listCategoryOptions
>[number];

export function CategoryOrderManager({
  categories,
}: {
  categories: CategoryOrderItem[];
}) {
  const [categoryIds, setCategoryIds] = useState(() =>
    categories.map(({ _id }) => _id),
  );
  const [draggedCategoryId, setDraggedCategoryId] =
    useState<Id<"categories"> | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const saveCategoryOrder = useMutation(
    api.adminEditorial.reorderDisplayCategories,
  );

  const originalIds = categories.map(({ _id }) => _id);
  const orderedCategories = categoryIds
    .map((categoryId) =>
      categories.find((category) => category._id === categoryId),
    )
    .filter((category): category is CategoryOrderItem => category !== undefined);
  const hasChanges =
    categoryIds.length !== originalIds.length ||
    categoryIds.some((categoryId, index) => categoryId !== originalIds[index]);

  function moveCategoryTo(sourceId: Id<"categories">, targetIndex: number) {
    setCategoryIds((currentIds) => {
      const sourceIndex = currentIds.indexOf(sourceId);
      if (sourceIndex < 0 || sourceIndex === targetIndex) {
        return currentIds;
      }

      const nextIds = [...currentIds];
      const [movedId] = nextIds.splice(sourceIndex, 1);
      nextIds.splice(targetIndex, 0, movedId);
      return nextIds;
    });
    setErrorMessage(null);
    setIsSaved(false);
  }

  async function saveOrder() {
    if (!hasChanges || isSaving) {
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);
    setIsSaved(false);
    try {
      await saveCategoryOrder({ categoryIds });
      setIsSaved(true);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Impossible d’enregistrer l’ordre des catégories.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section
      aria-labelledby="category-order-title"
      className="mt-5 rounded-xl border border-border bg-white p-4 sm:p-5"
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <h2
            className="font-bold text-ink"
            id="category-order-title"
          >
            Ordre des rubriques affichées
          </h2>
          <p className="mt-1 text-xs leading-5 text-meta">
            Cet ordre est partagé entre la navigation et les sections de la page
            d’accueil. Faites glisser les rubriques ou utilisez les flèches.
          </p>
        </div>
        <Button
          className="shrink-0 bg-brand text-white hover:bg-brand/90"
          disabled={!hasChanges || isSaving}
          onClick={() => void saveOrder()}
          type="button"
        >
          {isSaving && (
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
          )}
          {isSaving ? "Enregistrement…" : "Enregistrer l’ordre"}
        </Button>
      </div>

      <ol className="mt-4 space-y-2">
        {orderedCategories.map((category, index) => (
          <li
            className={`flex items-center gap-2 rounded-lg border border-border bg-secondary/40 p-2 ${
              draggedCategoryId === category._id ? "opacity-50" : ""
            }`}
            key={category._id}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              if (draggedCategoryId) {
                moveCategoryTo(draggedCategoryId, index);
              }
              setDraggedCategoryId(null);
            }}
          >
            <button
              aria-label={`Faire glisser ${category.name}`}
              className="flex size-9 shrink-0 cursor-grab items-center justify-center rounded-md text-meta active:cursor-grabbing"
              draggable
              onDragEnd={() => setDraggedCategoryId(null)}
              onDragStart={(event) => {
                event.dataTransfer.effectAllowed = "move";
                event.dataTransfer.setData("text/plain", category._id);
                setDraggedCategoryId(category._id);
              }}
              type="button"
            >
              <GripVertical aria-hidden="true" className="size-5" />
            </button>
            <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">
              {category.name}
            </span>
            <span className="hidden text-xs text-meta sm:inline">
              {category.showInMenu && category.showOnHome
                ? "Menu · Accueil"
                : category.showInMenu
                  ? "Menu"
                  : "Accueil"}
            </span>
            <div className="flex shrink-0 items-center">
              <Button
                aria-label={`Monter ${category.name}`}
                className="size-8 text-meta"
                disabled={index === 0 || isSaving}
                onClick={() => moveCategoryTo(category._id, index - 1)}
                size="icon"
                type="button"
                variant="ghost"
              >
                <ArrowUp aria-hidden="true" className="size-4" />
              </Button>
              <Button
                aria-label={`Descendre ${category.name}`}
                className="size-8 text-meta"
                disabled={index === orderedCategories.length - 1 || isSaving}
                onClick={() => moveCategoryTo(category._id, index + 1)}
                size="icon"
                type="button"
                variant="ghost"
              >
                <ArrowDown aria-hidden="true" className="size-4" />
              </Button>
            </div>
          </li>
        ))}
      </ol>

      {errorMessage && (
        <p className="mt-3 text-sm text-editorial-red" role="alert">
          {errorMessage}
        </p>
      )}
      {isSaved && (
        <p className="mt-3 text-sm text-emerald-700" role="status">
          L’ordre des rubriques a été enregistré.
        </p>
      )}
    </section>
  );
}
