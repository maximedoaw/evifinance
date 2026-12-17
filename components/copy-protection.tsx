"use client";

import { useEffect } from "react";

const editableSelector =
  "input, textarea, select, [contenteditable='true'], [data-copy-allowed]";

function isEditableTarget(target: EventTarget | null) {
  const element =
    target instanceof Element
      ? target
      : target instanceof Node
        ? target.parentElement
        : null;

  return element !== null && element.closest(editableSelector) !== null;
}

function isCopyProtectedTarget(target: EventTarget | null) {
  const element =
    target instanceof Element
      ? target
      : target instanceof Node
        ? target.parentElement
        : null;

  return element !== null && element.closest("[data-copy-protected]") !== null;
}

export function CopyProtection() {
  useEffect(() => {
    function preventCopy(event: ClipboardEvent) {
      if (isCopyProtectedTarget(event.target) || !isEditableTarget(event.target)) {
        event.preventDefault();
      }
    }

    function preventContextMenu(event: MouseEvent) {
      if (isCopyProtectedTarget(event.target) || !isEditableTarget(event.target)) {
        event.preventDefault();
      }
    }

    function preventSelection(event: Event) {
      if (!isEditableTarget(event.target)) {
        event.preventDefault();
      }
    }

    document.addEventListener("copy", preventCopy, true);
    document.addEventListener("contextmenu", preventContextMenu, true);
    document.addEventListener("selectstart", preventSelection, true);

    return () => {
      document.removeEventListener("copy", preventCopy, true);
      document.removeEventListener("contextmenu", preventContextMenu, true);
      document.removeEventListener("selectstart", preventSelection, true);
    };
  }, []);

  return null;
}
