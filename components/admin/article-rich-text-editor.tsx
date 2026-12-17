"use client";

import { useId, useMemo, useRef, useState } from "react";
import {
  $createParagraphNode,
  $getSelection,
  $setSelection,
  $isRangeSelection,
  FORMAT_TEXT_COMMAND,
  REDO_COMMAND,
  UNDO_COMMAND,
  type RangeSelection,
  configExtension,
  defineExtension,
} from "lexical";
import { ClipboardDOMImportExtension } from "@lexical/clipboard";
import { HistoryExtension } from "@lexical/history";
import { LinkExtension, TOGGLE_LINK_COMMAND } from "@lexical/link";
import {
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
  ListExtension,
} from "@lexical/list";
import { $patchStyleText, $setBlocksType } from "@lexical/selection";
import {
  $createHeadingNode,
  $createQuoteNode,
  RichTextExtension,
} from "@lexical/rich-text";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { LexicalExtensionComposer } from "@lexical/react/LexicalExtensionComposer";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";
import { Input } from "@/components/ui/input";
import {
  Bold,
  Code2,
  Eraser,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Palette,
  Pilcrow,
  Quote,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
} from "lucide-react";

import { normalizeArticleContent } from "@/lib/article-content";

const editorTheme = {
  paragraph: "my-3 leading-7",
  heading: {
    h1: "my-5 text-3xl font-extrabold leading-tight",
    h2: "my-5 text-2xl font-bold leading-tight",
    h3: "my-4 text-xl font-bold leading-tight",
    h4: "my-4 text-lg font-bold",
    h5: "my-3 text-base font-bold",
    h6: "my-3 text-sm font-bold uppercase",
  },
  quote: "my-5 border-l-4 border-editorial-accent bg-secondary/60 px-4 py-3 italic",
  list: {
    ul: "my-4 ml-6 list-disc space-y-1",
    ol: "my-4 ml-6 list-decimal space-y-1",
    listitem: "pl-1",
  },
  text: {
    bold: "font-bold",
    italic: "italic",
    underline: "underline underline-offset-2",
    strikethrough: "line-through",
    code: "rounded bg-secondary px-1 py-0.5 font-mono text-[0.9em]",
  },
  link: "cursor-pointer font-semibold text-cyan underline decoration-cyan/50 underline-offset-2 hover:text-editorial-accent",
};

function isSafeLink(value: string) {
  if (value.startsWith("/") && !value.startsWith("//")) {
    return true;
  }

  try {
    const url = new URL(value);
    return ["https:", "http:", "mailto:"].includes(url.protocol);
  } catch {
    return false;
  }
}

function normalizeLinkUrl(value: string) {
  const trimmed = value.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return `mailto:${trimmed}`;
  }
  const candidate = /^[a-z][a-z\d+.-]*:/i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  return isSafeLink(candidate) ? candidate : null;
}

function createArticleEditorExtension(initialState: string) {
  return defineExtension({
    name: "AxeCapitalArticleEditor",
    namespace: "AxeCapitalArticleEditor",
    dependencies: [
      RichTextExtension,
      HistoryExtension,
      ListExtension,
      ClipboardDOMImportExtension,
      configExtension(LinkExtension, {
        validateUrl: isSafeLink,
        attributes: { rel: "noopener noreferrer", target: "_blank" },
      }),
    ],
    theme: editorTheme,
    $initialEditorState: initialState,
  });
}

export function ArticleRichTextEditor({
  content,
  name = "content",
  ariaLabel = "Contenu de l’article",
}: {
  content: unknown;
  name?: string;
  ariaLabel?: string;
}) {
  const initialState = useMemo(() => normalizeArticleContent(content), [content]);
  const extension = useMemo(
    () => createArticleEditorExtension(initialState),
    [initialState],
  );
  const [serializedContent, setSerializedContent] = useState(initialState);

  return (
    <div className="space-y-2">
      <div className="overflow-hidden rounded-lg border border-input bg-white">
        <LexicalExtensionComposer extension={extension} contentEditable={null}>
          <div data-copy-allowed>
            <ArticleEditorToolbar
              ariaLabel={ariaLabel}
            />
            <div className="relative min-h-56">
              <ContentEditable
                aria-label={ariaLabel}
                aria-placeholder="Rédigez le contenu…"
                className="min-h-56 w-full select-text px-4 py-3 text-sm leading-7 text-ink outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold"
                placeholder={
                  <div className="pointer-events-none absolute left-4 top-3 text-sm text-meta">
                    Rédigez le contenu…
                  </div>
                }
                spellCheck
              />
            </div>
          </div>
          <OnChangePlugin
            onChange={(editorState) => {
              setSerializedContent(JSON.stringify(editorState.toJSON()));
            }}
          />
        </LexicalExtensionComposer>
      </div>
      <input name={name} type="hidden" value={serializedContent} readOnly />
      <p className="text-xs leading-5 text-meta">
        Sélectionnez le texte à mettre en forme. Les modifications seront visibles
        dans la lecture de l’article.
      </p>
    </div>
  );
}

function ArticleEditorToolbar({
  ariaLabel,
}: {
  ariaLabel: string;
}) {
  const [editor] = useLexicalComposerContext();
  const [textColor, setTextColor] = useState("#FF6B00");
  const [isLinkPanelOpen, setIsLinkPanelOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkError, setLinkError] = useState<string | null>(null);
  const savedSelection = useRef<RangeSelection | null>(null);
  const linkInputId = useId();

  function rememberSelection() {
    savedSelection.current = editor.getEditorState().read(() => {
      const selection = $getSelection();
      return $isRangeSelection(selection) ? selection.clone() : null;
    });
  }

  function applyTextColor(color: string | null) {
    editor.update(() => {
      const selection = savedSelection.current
        ? savedSelection.current.clone()
        : $getSelection();
      if (savedSelection.current && selection) {
        $setSelection(selection);
      }
      if ($isRangeSelection(selection)) {
        $patchStyleText(selection, { color });
      }
    });
    savedSelection.current = null;
  }

  function formatBlock(type: "paragraph" | "h2" | "h3" | "quote") {
    editor.update(() => {
      const selection = $getSelection();
      if (!$isRangeSelection(selection)) {
        return;
      }

      $setBlocksType(selection, () => {
        if (type === "h2" || type === "h3") {
          return $createHeadingNode(type);
        }
        return type === "quote" ? $createQuoteNode() : $createParagraphNode();
      });
    });
  }

  function addLink() {
    rememberSelection();
    const selection = savedSelection.current;
    if (!selection || selection.isCollapsed()) {
      savedSelection.current = null;
      setLinkError("Sélectionnez d’abord le texte à transformer en lien.");
      return;
    }

    setLinkError(null);
    setLinkUrl("");
    setIsLinkPanelOpen(true);
  }

  function applyLink() {
    const normalizedUrl = normalizeLinkUrl(linkUrl);
    if (!normalizedUrl) {
      setLinkError("Saisissez une adresse Web ou e-mail valide.");
      return;
    }

    const selection = savedSelection.current;
    if (!selection || selection.isCollapsed()) {
      setLinkError("La sélection a été perdue. Sélectionnez à nouveau le texte.");
      return;
    }

    editor.update(() => {
      $setSelection(selection.clone());
      editor.dispatchCommand(TOGGLE_LINK_COMMAND, normalizedUrl);
    });
    savedSelection.current = null;
    setIsLinkPanelOpen(false);
    setLinkUrl("");
    setLinkError(null);
  }

  function cancelLink() {
    savedSelection.current = null;
    setIsLinkPanelOpen(false);
    setLinkUrl("");
    setLinkError(null);
  }

  return (
    <div>
      <div
        aria-label={`Mise en forme : ${ariaLabel}`}
        className="flex flex-wrap items-center gap-1 border-b border-border bg-secondary/70 p-2"
        role="toolbar"
      >
      <ToolbarButton label="Gras" onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "bold")}>
        <Bold aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton label="Italique" onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "italic")}>
        <Italic aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton label="Souligné" onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "underline")}>
        <Underline aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton label="Barré" onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "strikethrough")}>
        <Strikethrough aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton label="Code" onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "code")}>
        <Code2 aria-hidden="true" />
      </ToolbarButton>
      <label className="relative inline-flex size-9 cursor-pointer items-center justify-center rounded-md text-brand transition-colors hover:bg-white focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-gold" title="Couleur du texte">
        <Palette aria-hidden="true" className="pointer-events-none absolute size-4" />
        <input
          aria-label="Couleur du texte"
          className="absolute inset-0 size-full cursor-pointer opacity-0"
          onMouseDown={rememberSelection}
          onChange={(event) => {
            setTextColor(event.target.value);
            applyTextColor(event.target.value);
          }}
          title="Couleur du texte"
          type="color"
          value={textColor}
        />
      </label>
      <ToolbarButton
        label="Réinitialiser la couleur du texte"
        onClick={() => applyTextColor(null)}
      >
        <Eraser aria-hidden="true" />
      </ToolbarButton>
      <span aria-hidden="true" className="mx-1 h-6 border-l border-border" />
      <ToolbarButton label="Titre de niveau 2" onClick={() => formatBlock("h2")}>
        <Heading2 aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton label="Titre de niveau 3" onClick={() => formatBlock("h3")}>
        <Heading3 aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton label="Paragraphe" onClick={() => formatBlock("paragraph")}>
        <Pilcrow aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton label="Citation" onClick={() => formatBlock("quote")}>
        <Quote aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton
        label="Liste à puces"
        onClick={() => editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined)}
      >
        <List aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton
        label="Liste numérotée"
        onClick={() => editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined)}
      >
        <ListOrdered aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton label="Ajouter un lien" onClick={addLink}>
        <Link2 aria-hidden="true" />
      </ToolbarButton>
      <span aria-hidden="true" className="mx-1 h-6 border-l border-border" />
      <ToolbarButton label="Annuler" onClick={() => editor.dispatchCommand(UNDO_COMMAND, undefined)}>
        <Undo2 aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton label="Rétablir" onClick={() => editor.dispatchCommand(REDO_COMMAND, undefined)}>
        <Redo2 aria-hidden="true" />
      </ToolbarButton>
      </div>
      {linkError && !isLinkPanelOpen && (
        <p className="border-b border-border bg-white px-3 py-2 text-xs text-editorial-red" role="alert">
          {linkError}
        </p>
      )}
      {isLinkPanelOpen && (
        <div
          className="flex flex-col gap-3 border-b border-border bg-white p-3 sm:flex-row sm:items-end"
          role="group"
        >
          <label className="min-w-0 flex-1 space-y-1.5">
            <span className="block text-xs font-semibold text-ink">
              Adresse du lien pour le texte sélectionné
            </span>
            <Input
              autoFocus
              autoComplete="url"
              id={linkInputId}
              onChange={(event) => {
                setLinkUrl(event.target.value);
                setLinkError(null);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  applyLink();
                }
              }}
              placeholder="https://exemple.com"
              type="text"
              value={linkUrl}
            />
          </label>
          <div className="flex shrink-0 justify-end gap-2">
            <button
              className="h-10 rounded-md border border-border px-3 text-sm font-semibold text-ink hover:bg-muted"
              onClick={cancelLink}
              type="button"
            >
              Annuler
            </button>
            <button
              className="h-10 rounded-md bg-brand px-3 text-sm font-semibold text-white hover:bg-brand/90"
              onClick={applyLink}
              type="button"
            >
              Appliquer
            </button>
          </div>
          {linkError && (
            <p className="text-sm text-editorial-red sm:basis-full" role="alert">
              {linkError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function ToolbarButton({
  children,
  label,
  onClick,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      aria-label={label}
      className="inline-flex size-9 items-center justify-center rounded-md text-brand transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      onClick={onClick}
      onMouseDown={(event) => event.preventDefault()}
      title={label}
      type="button"
    >
      {children}
    </button>
  );
}
