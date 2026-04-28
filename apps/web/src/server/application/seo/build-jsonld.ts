import type { Post } from "@/server/domain/entities/post";
import type { Author } from "@/server/domain/entities/author";
import type { ContentType } from "@/server/domain/value-objects/content-type";

export type JsonLdGraph = {
  "@context": "https://schema.org";
  "@graph": object[];
};

export interface BuildJsonLdOptions {
  post?: Post;
  authors?: Author[];
  siteUrl: string;
  siteName: string;
  breadcrumbs: { name: string; url: string }[];
  /** Override content type (for list / home pages that have no post) */
  pageType?: "home" | "list" | ContentType;
}

/**
 * Orchestrates JSON-LD @graph composition based on content type.
 * Delegates to infrastructure/seo/schema-builders for each schema type.
 *
 * This function imports schema builders lazily to keep the application layer
 * from having a hard static dependency on infrastructure at module level.
 * In practice, since this runs in Server Components (the composition root),
 * the import is acceptable per the architecture rules.
 */
export function buildJsonLd(options: BuildJsonLdOptions): JsonLdGraph {
  // Lazy imports from infrastructure layer -- acceptable in composition root context
  const {
    buildBlogPosting,
    buildHowTo,
    buildFAQPage,
    buildNewsArticle,
    buildBreadcrumbList,
    buildWebSite,
  } = require("@/server/infrastructure/seo/schema-builders") as typeof import("@/server/infrastructure/seo/schema-builders");

  const { siteUrl, siteName, breadcrumbs, post, authors } = options;
  const pageType = options.pageType ?? post?.contentType;

  const graph: object[] = [];

  // Content-specific schema
  if (post && authors) {
    switch (pageType) {
      case "blog_posting":
        graph.push(buildBlogPosting(post, authors, siteUrl, siteName));
        break;
      case "howto":
        graph.push(buildHowTo(post));
        break;
      case "faq":
        graph.push(buildFAQPage(post));
        break;
      case "news":
        graph.push(buildNewsArticle(post, authors, siteUrl, siteName));
        break;
    }
  }

  // BreadcrumbList (always included when breadcrumbs are provided)
  if (breadcrumbs.length > 0) {
    graph.push(buildBreadcrumbList(breadcrumbs));
  }

  // WebSite (always included)
  graph.push(buildWebSite(siteName, siteUrl));

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
