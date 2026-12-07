const ALLOWED = new Set([
  "p",
  "br",
  "strong",
  "em",
  "b",
  "i",
  "u",
  "h2",
  "h3",
  "h4",
  "ul",
  "ol",
  "li",
  "a",
  "img",
  "figure",
  "figcaption",
  "blockquote",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "span",
  "div",
]);

function attr(source: string, name: string): string {
  const match = new RegExp(`${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, "i").exec(source);
  return (match?.[2] ?? match?.[3] ?? "").trim();
}

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, "\u0026amp;")
    .replace(/"/g, "\u0026quot;")
    .replace(/</g, "\u0026lt;")
    .replace(/>/g, "\u0026gt;");
}

function safeUrl(value: string, kind: "href" | "src"): string | null {
  const url = value.trim();
  if (!url) return kind === "href" ? null : null;
  if (kind === "src") {
    if (/^(https?:\/\/|\/|data:image\/(?:png|jpeg|jpg|gif|webp);base64,)/i.test(url)) return url;
    return null;
  }
  if (/^(https?:\/\/|mailto:|\/|#)/i.test(url)) return url;
  return null;
}

/** Keep the tags a WordPress classic editor / Strapi rich text would emit. */
export function sanitizeHtml(input: string): string {
  const stripped = input
    .replace(/<\s*(script|style|iframe|object|embed|link|meta)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, "")
    .replace(/<\s*(script|style|iframe|object|embed|link|meta)[^>]*\/?\s*>/gi, "");

  return stripped.replace(/<\/?([a-zA-Z0-9]+)([^>]*)>/g, (match, rawTag: string, attrs: string) => {
    const tag = rawTag.toLowerCase();
    if (!ALLOWED.has(tag)) return "";
    if (match.startsWith("</")) return `</${tag}>`;
    if (tag === "br") return "<br />";
    if (tag === "img") {
      const src = safeUrl(attr(attrs, "src"), "src");
      if (!src) return "";
      const alt = escapeAttr(attr(attrs, "alt"));
      const mediaId = attr(attrs, "data-media-id").replace(/[^\d]/g, "");
      const idAttr = mediaId ? ` data-media-id="${mediaId}"` : "";
      return `<img src="${escapeAttr(src)}" alt="${alt}" class="img-fluid wp-image${mediaId ? `-${mediaId}` : ""}"${idAttr} />`;
    }
    if (tag === "a") {
      const href = safeUrl(attr(attrs, "href"), "href");
      if (!href) return "<span>";
      return `<a href="${escapeAttr(href)}" rel="noopener noreferrer">`;
    }
    return `<${tag}>`;
  });
}
