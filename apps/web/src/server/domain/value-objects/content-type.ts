export const CONTENT_TYPES = ["blog_posting", "howto", "faq", "news"] as const;
export type ContentType = (typeof CONTENT_TYPES)[number];
