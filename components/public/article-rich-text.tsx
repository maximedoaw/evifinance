import type { ReactNode } from "react";

import {
  getArticleContentNodes,
  type SerializedArticleNode,
} from "@/lib/article-content";
import { cn } from "@/lib/utils";

export function ArticleRichText({
  content,
  className,
  compact = false,
  linksClickable = true,
}: {
  content: unknown;
  className?: string;
  compact?: boolean;
  linksClickable?: boolean;
}) {
  const nodes = getArticleContentNodes(content);

  return (
    <div
      className={cn(
        "article-rich-text",
        compact
          ? "text-sm leading-relaxed"
          : "mt-8 text-[15px] leading-7 text-ink sm:text-base sm:leading-8",
        className,
      )}
    >
      {nodes.map((node, index) =>
        renderNode(node, index, compact, linksClickable),
      )}
    </div>
  );
}

function renderNode(
  node: SerializedArticleNode,
  index: number,
  compact: boolean,
  linksClickable: boolean,
): ReactNode {
  const children =
    node.children?.map((child, childIndex) =>
      renderNode(child, childIndex, compact, linksClickable),
    ) ?? [];

  switch (node.type) {
    case "text":
      return renderText(node, index);
    case "linebreak":
      return <br key={index} />;
    case "paragraph":
      return (
        <p
          className={compact ? "my-1 first:mt-0 last:mb-0" : "my-4 first:mt-0 last:mb-0"}
          key={index}
        >
          {children.length > 0 ? children : <br />}
        </p>
      );
    case "heading": {
      const tag =
        node.tag === "h3" ||
        node.tag === "h4" ||
        node.tag === "h5" ||
        node.tag === "h6"
          ? node.tag
          : "h2";
      const Heading = tag;
      return (
        <Heading
          className={
            compact
              ? "my-1 text-sm font-bold leading-relaxed"
              : tag === "h2"
              ? "mb-4 mt-8 text-2xl font-extrabold leading-tight first:mt-0 sm:text-3xl"
              : "mb-3 mt-6 text-xl font-bold leading-tight first:mt-0 sm:text-2xl"
          }
          key={index}
        >
          {children}
        </Heading>
      );
    }
    case "quote":
      return (
        <blockquote
          className={compact
            ? "my-1 border-l-2 border-editorial-accent pl-2 italic"
            : "my-6 border-l-4 border-editorial-accent bg-secondary/60 px-5 py-3 italic text-ink"}
          key={index}
        >
          {children}
        </blockquote>
      );
    case "list":
      return node.listType === "number" ? (
        <ol
          className={compact ? "my-1 ml-5 list-decimal" : "my-5 ml-6 list-decimal space-y-2"}
          key={index}
        >
          {children}
        </ol>
      ) : (
        <ul
          className={compact ? "my-1 ml-5 list-disc" : "my-5 ml-6 list-disc space-y-2"}
          key={index}
        >
          {children}
        </ul>
      );
    case "listitem":
      return (
        <li className="pl-1" key={index}>
          {children}
        </li>
      );
    case "link":
    case "autolink": {
      const href = getSafeHref(node.url);
      const linkClass =
        "relative z-10 pointer-events-auto cursor-pointer font-semibold text-cyan underline decoration-cyan/50 underline-offset-2 hover:text-editorial-accent";
      return href && linksClickable ? (
        <a
          className={linkClass}
          href={href}
          key={index}
          rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
          target={href.startsWith("http") ? "_blank" : undefined}
        >
          {children}
        </a>
      ) : href ? (
        <span className={linkClass} key={index}>
          {children}
        </span>
      ) : (
        <span key={index}>{children}</span>
      );
    }
    default:
      return <span key={index}>{children}</span>;
  }
}

function renderText(node: SerializedArticleNode, key: number) {
  const format = typeof node.format === "number" ? node.format : 0;
  const color = getSafeTextColor(node.style);
  const classNames = [
    format & 1 ? "font-bold" : "",
    format & 2 ? "italic" : "",
    format & 4 ? "line-through" : "",
    format & 8 ? "underline underline-offset-2" : "",
  ]
    .filter(Boolean)
    .join(" ");
  const text: ReactNode =
    format & 16 ? (
      <code className="rounded bg-secondary px-1 py-0.5 font-mono text-[0.9em]">
        {node.text}
      </code>
    ) : (
      node.text
    );
  const formattedText =
    format & 32 ? (
      <sub>{text}</sub>
    ) : format & 64 ? (
      <sup>{text}</sup>
    ) : (
      text
    );

  return (
    <span
      className={classNames || undefined}
      key={key}
      style={color ? { color } : undefined}
    >
      {formattedText}
    </span>
  );
}

function getSafeTextColor(style: unknown) {
  if (typeof style !== "string") {
    return undefined;
  }

  for (const declaration of style.split(";")) {
    const separator = declaration.indexOf(":");
    if (separator < 0 || declaration.slice(0, separator).trim().toLowerCase() !== "color") {
      continue;
    }

    const value = declaration.slice(separator + 1).trim();
    return /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(value) ||
      /^(?:rgb|hsl)a?\([\d.%\s,/+-]+\)$/i.test(value)
      ? value
      : undefined;
  }
  return undefined;
}

function getSafeHref(value?: string) {
  if (!value) {
    return null;
  }
  if (value.startsWith("/") && !value.startsWith("//")) {
    return value;
  }

  try {
    const url = new URL(value);
    return ["https:", "http:", "mailto:"].includes(url.protocol)
      ? url.href
      : null;
  } catch {
    return null;
  }
}
