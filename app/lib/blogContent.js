// app/lib/blogContent.js
// Helpers for blog post HTML that comes from Shopify.

/** Turn heading text into a URL-safe id, e.g. "Mehndi decor" -> "mehndi-decor". */
function slugify(text) {
  return text
    .toLowerCase()
    .replace(/&[a-z]+;/g, " ")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/** Strip HTML tags and decode the few entities Shopify commonly emits. */
export function plainText(html = "") {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Give every <h2> an id so it can be linked to, and return the headings
 * for a table of contents. Existing ids are kept.
 */
export function addHeadingIds(html = "") {
  const headings = [];
  const used = new Set();
  const withIds = html.replace(
    /<h2([^>]*)>([\s\S]*?)<\/h2>/gi,
    (match, attrs, inner) => {
      const text = plainText(inner);
      const existing = attrs.match(/\sid=["']([^"']+)["']/i);
      let id = existing
        ? existing[1]
        : slugify(text) || `section-${headings.length + 1}`;
      if (!existing) {
        let unique = id;
        let n = 2;
        while (used.has(unique)) unique = `${id}-${n++}`;
        id = unique;
      }
      used.add(id);
      headings.push({ id, text });
      return existing ? match : `<h2${attrs} id="${id}">${inner}</h2>`;
    }
  );
  return { html: withIds, headings };
}

/** Collection handles linked inside a post, e.g. /collections/wedding -> "wedding". */
export function linkedCollectionHandles(html = "") {
  const handles = [];
  const re = /href=["'](?:https?:\/\/[^"']*)?\/collections\/([a-z0-9-]+)/gi;
  let match;
  while ((match = re.exec(html))) {
    if (!handles.includes(match[1])) handles.push(match[1]);
  }
  return handles;
}
