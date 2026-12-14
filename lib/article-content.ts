export type SerializedArticleNode = {
  type: string;
  [key: string]: unknown;
  text?: string;
  format?: number | string;
  tag?: string;
  listType?: string;
  url?: string;
  children?: SerializedArticleNode[];
};

export type SerializedArticleState = {
  root: {
    type: "root";
    children: SerializedArticleNode[];
  };
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isSerializedArticleState(
  value: unknown,
): value is SerializedArticleState {
  return (
    isRecord(value) &&
    isRecord(value.root) &&
    value.root.type === "root" &&
    Array.isArray(value.root.children) &&
    value.root.children.every(isSerializedArticleNode)
  );
}

function isSerializedArticleNode(
  value: unknown,
): value is SerializedArticleNode {
  return (
    isRecord(value) &&
    typeof value.type === "string" &&
    (!("children" in value) ||
      (Array.isArray(value.children) &&
        value.children.every(isSerializedArticleNode)))
  );
}

function parseStoredContent(content: unknown): unknown {
  if (typeof content !== "string") {
    return content;
  }

  try {
    return JSON.parse(content) as unknown;
  } catch {
    return content;
  }
}

function splitLegacyText(text: string): string[] {
  return text
    .split(/\r?\n\s*\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

function extractLegacyParagraphs(content: unknown): string[] {
  if (typeof content === "string") {
    return splitLegacyText(content);
  }
  if (Array.isArray(content)) {
    return content.flatMap(extractLegacyParagraphs);
  }
  if (!isRecord(content)) {
    return [];
  }
  if (typeof content.text === "string") {
    return splitLegacyText(content.text);
  }
  if ("children" in content) {
    return extractLegacyParagraphs(content.children);
  }
  if ("content" in content) {
    return extractLegacyParagraphs(content.content);
  }

  return Object.entries(content)
    .filter(([key]) => !["type", "version", "format", "attrs", "marks"].includes(key))
    .flatMap(([, value]) => extractLegacyParagraphs(value));
}

function createTextNode(text: string): SerializedArticleNode {
  return {
    detail: 0,
    format: 0,
    mode: "normal",
    style: "",
    text,
    type: "text",
    version: 1,
  };
}

function createParagraphNode(text: string): SerializedArticleNode {
  return {
    children: text ? [createTextNode(text)] : [],
    direction: null,
    format: "",
    indent: 0,
    type: "paragraph",
    version: 1,
  };
}

export function normalizeArticleContent(content: unknown): string {
  const parsedContent = parseStoredContent(content);
  if (isSerializedArticleState(parsedContent)) {
    return JSON.stringify(parsedContent);
  }

  const paragraphs = extractLegacyParagraphs(parsedContent);
  const children =
    paragraphs.length > 0
      ? paragraphs.map(createParagraphNode)
      : [createParagraphNode("")];

  return JSON.stringify({
    root: {
      children,
      direction: null,
      format: "",
      indent: 0,
      type: "root",
      version: 1,
    },
  });
}

export function getArticleContentNodes(
  content: unknown,
): SerializedArticleNode[] {
  const state = JSON.parse(normalizeArticleContent(content)) as SerializedArticleState;
  return state.root.children;
}
