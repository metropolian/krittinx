export const COLLECTIONS = {
  articles: { label: "บทความ", nav: "บทความ" },
  courses: { label: "หลักสูตร", nav: "Courses" },
  books: { label: "หนังสือ", nav: "Book" },
  news: { label: "ข่าว", nav: "ข่าว" },
  gallery: { label: "แกลเลอรี", nav: "Gallery" },
} as const;

export type Collection = keyof typeof COLLECTIONS;

export type MediaFile = {
  id: number;
  documentId: string;
  /** WordPress attachment id, mirrored so featured_media stays stable. */
  wpId: number;
  name: string;
  alternativeText: string;
  url: string;
  mime: string;
  width: number;
  height: number;
};

export type Entry = {
  id: number;
  documentId: string;
  /** WordPress post id mirror. */
  wpId: number;
  title: string;
  slug: string;
  excerpt: string;
  /**
   * Post body HTML. Images inside this string are content insertions
   * (WordPress `the_content` / `<img class="wp-image-*">`), not the featured image.
   */
  content: string;
  /** Media id of the featured image. Null when the post has none. */
  featuredImageId: number | null;
  category: Collection;
  author: string;
  publishedAt: string;
};

export type Catalog = {
  media: MediaFile[];
  entries: Entry[];
};

export function isCollection(value: string): value is Collection {
  return value in COLLECTIONS;
}

/** Site-wide single settings (footer, contact, navbar brand text). */
export type SocialLink = { label: string; url: string };

export type SiteSettings = {
  title: string;
  subtitle: string;
  email: string;
  phone: string;
  address: string;
  line_id: string;
  facebook_url: string;
  company_th: string;
  company_en: string;
  name: string;
  role: string;
  socials: SocialLink[];
};
