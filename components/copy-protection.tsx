"use client";

import { useEffect } from "react";

const editableSelector =
  "input, textarea, select, [contenteditable='true'], [data-copy-allowed]";

function isEditableTarget(target: EventTarget | null) {
  return (
    target instanceof Element && target.closest(editableSelector) !== null
  );
}

export function CopyProtection() {
  useEffect(() => {
    function preventCopy(event: ClipboardEvent) {
      if (!isEditableTarget(event.target)) {
        event.preventDefault();
      }
    }

    function preventContextMenu(event: MouseEvent) {
      if (!isEditableTarget(event.target)) {
        event.preventDefault();
      }
    }

    document.addEventListener("copy", preventCopy, true);
    document.addEventListener("contextmenu", preventContextMenu, true);

    return () => {
      document.removeEventListener("copy", preventCopy, true);
      document.removeEventListener("contextmenu", preventContextMenu, true);
    };
  }, []);

  return null;
}
