import type { Entry, MediaFile } from "./types";

export type StrapiMedia = {
  id: number;
  documentId: string;
  name: string;
  alternativeText: string;
  url: string;
  mime: string;
  width: number;
  height: number;
  formats: null;
  provider: "local";
  wordpress: { attachment_id: number; source_url: string };
};

export function toStrapiMedia(file: MediaFile): StrapiMedia {
  return {
    id: file.id,
    documentId: file.documentId,
    name: file.name,
    alternativeText: file.alternativeText,
    url: file.url,
    mime: file.mime,
    width: file.width,
    height: file.height,
    formats: null,
    provider: "local",
    wordpress: { attachment_id: file.wpId, source_url: file.url },
  };
}

export function toStrapiEntry(entry: Entry, media: MediaFile[]) {
  const featured = media.find((file) => file.id === entry.featuredImageId) ?? null;
  return {
    id: entry.id,
    documentId: entry.documentId,
    title: entry.title,
    slug: entry.slug,
    excerpt: entry.excerpt,
    content: entry.content,
    publishedAt: entry.publishedAt,
    category: entry.category,
    author: entry.author,
    featuredImage: featured ? toStrapiMedia(featured) : null,
    wordpress: toWordPressPost(entry, media),
  };
}

/** Classic WordPress REST shape: featured_media is separate from content <img>. */
export function toWordPressPost(entry: Entry, media: MediaFile[]) {
  const featured = media.find((file) => file.id === entry.featuredImageId) ?? null;
  return {
    id: entry.wpId,
    date: entry.publishedAt,
    slug: entry.slug,
    status: "publish",
    type: "post",
    link: `/${entry.category}/${entry.slug}`,
    title: { rendered: entry.title },
    content: { rendered: entry.content, protected: false },
    excerpt: { rendered: `<p>${entry.excerpt}</p>`, protected: false },
    author: 1,
    featured_media: featured?.wpId ?? 0,
    categories: [entry.category],
    _embedded: featured
      ? {
          "wp:featuredmedia": [
            {
              id: featured.wpId,
              source_url: featured.url,
              alt_text: featured.alternativeText,
              media_type: "image",
              mime_type: featured.mime,
            },
          ],
        }
      : { "wp:featuredmedia": [] },
  };
}

export function strapiList(entries: Entry[], media: MediaFile[], page = 1, pageSize = 25) {
  const start = (page - 1) * pageSize;
  const slice = entries.slice(start, start + pageSize);
  const total = entries.length;
  return {
    data: slice.map((entry) => toStrapiEntry(entry, media)),
    meta: {
      pagination: {
        page,
        pageSize,
        pageCount: Math.max(1, Math.ceil(total / pageSize)),
        total,
      },
    },
  };
}
