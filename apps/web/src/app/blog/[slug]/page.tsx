import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPostBySlug } from "@/server/application/posts/get-post-by-slug";
import { getRelatedPosts } from "@/server/application/posts/get-related-posts";
import { generatePostMetadata } from "@/server/application/seo/generate-metadata";
import { buildJsonLd } from "@/server/application/seo/build-jsonld";
import { postRepository } from "@/server/infrastructure/db/repositories";
import { SITE_URL, SITE_NAME } from "@/lib/constants";
import { PostHeader } from "@/components/post/post-header";
import { PostArticle } from "@/components/post/post-article";
import { PostToc } from "@/components/post/post-toc";
import { PostProgress } from "@/components/post/post-progress";
import { RelatedPosts } from "@/components/post/related-posts";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { JsonLdScript } from "@/components/seo/jsonld-script";
import { TagBadge } from "@/components/tag/tag-badge";

export const revalidate = 86400;

export async function generateStaticParams() {
  try {
    const slugs = await postRepository.findAllPublishedSlugs();
    return slugs.map(({ slug }) => ({ slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(postRepository, slug);
  if (!post) return { title: "글을 찾을 수 없습니다" };

  const meta = generatePostMetadata(post, SITE_URL);
  return meta as Metadata;
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(postRepository, slug);

  if (!post) {
    notFound();
  }

  const relatedPosts = await getRelatedPosts(postRepository, post.id, 3);

  const breadcrumbs = [
    { name: "홈", url: SITE_URL },
    { name: "블로그", url: `${SITE_URL}/blog` },
    ...(post.category
      ? [
          {
            name: post.category.name,
            url: `${SITE_URL}/category/${post.category.slug}`,
          },
        ]
      : []),
    { name: post.title, url: `${SITE_URL}/blog/${post.slug}` },
  ];

  const jsonLd = buildJsonLd({
    post,
    authors: post.authors ?? [],
    siteUrl: SITE_URL,
    siteName: SITE_NAME,
    breadcrumbs,
  });

  return (
    <>
      <PostProgress />
      <JsonLdScript data={jsonLd} />

      <main id="main-content" className="mx-auto w-full max-w-[var(--page-width)] px-6 pt-8">
        <div className="mx-auto max-w-3xl">
          <Breadcrumb
            items={[
              { label: "블로그", href: "/blog" },
              ...(post.category
                ? [
                    {
                      label: post.category.name,
                      href: `/category/${post.category.slug}`,
                    },
                  ]
                : []),
              { label: post.title },
            ]}
          />
        </div>

        {/* Mobile TOC */}
        <div className="mx-auto max-w-3xl lg:hidden mt-4 mb-8">
          <PostToc />
        </div>

        <div className="relative mx-auto max-w-3xl lg:max-w-none lg:grid lg:grid-cols-[1fr_220px] lg:gap-12 xl:grid-cols-[1fr_240px]">
          <article className="mx-auto w-full max-w-3xl pb-16">
            <PostHeader post={post} />
            <PostArticle contentMarkdown={post.contentMarkdown} />

            {post.tags && post.tags.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <TagBadge key={tag.id} slug={tag.slug} name={tag.name} />
                ))}
              </div>
            )}

            <div className="mt-12 border-t border-[var(--color-border)] pt-6">
              <p className="text-sm text-[var(--color-muted)]">
                이 글을 공유하세요:
                <a
                  href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(`${SITE_URL}/blog/${post.slug}`)}&text=${encodeURIComponent(post.title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-3 text-[var(--color-accent)] hover:underline"
                >
                  Twitter
                </a>
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`${SITE_URL}/blog/${post.slug}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-3 text-[var(--color-accent)] hover:underline"
                >
                  LinkedIn
                </a>
              </p>
            </div>

            <RelatedPosts posts={relatedPosts} />
          </article>

          {/* Desktop TOC — sticky right column */}
          <aside className="hidden lg:block">
            <div className="sticky top-24">
              <PostToc />
            </div>
          </aside>
        </div>
      </main>
    </>
  );
}
