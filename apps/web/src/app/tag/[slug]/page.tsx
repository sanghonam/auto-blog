import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTagBySlug } from "@/server/application/tags/get-tag-by-slug";
import { listPostsByTag } from "@/server/application/posts/list-posts-by-tag";
import { generateTagMetadata } from "@/server/application/seo/generate-metadata";
import { postRepository, tagRepository } from "@/server/infrastructure/db/repositories";
import { SITE_URL } from "@/lib/constants";
import { PostList } from "@/components/post/post-list";
import { Pagination } from "@/components/ui/pagination";
import { Breadcrumb } from "@/components/layout/breadcrumb";

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tag = await getTagBySlug(tagRepository, slug);
  if (!tag) return { title: "태그를 찾을 수 없습니다" };

  const meta = generateTagMetadata(tag, SITE_URL);
  return meta as Metadata;
}

export default async function TagPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const page = Number(sp.page) || 1;

  const tag = await getTagBySlug(tagRepository, slug);
  if (!tag) {
    notFound();
  }

  const result = await listPostsByTag(postRepository, slug, {
    page,
    perPage: 20,
  });

  return (
    <main id="main-content" className="mx-auto w-full max-w-[var(--page-width)] px-6">
      <div className="pt-8">
        <Breadcrumb items={[{ label: tag.name }]} />
      </div>

      <section className="pb-10 pt-4">
        <h1 className="text-[var(--font-size-h1)] font-semibold leading-[var(--line-height-heading)] tracking-[var(--letter-spacing-heading)]">
          {tag.name}
        </h1>
      </section>

      <section className="pb-16">
        <PostList posts={result.items} />
        <Pagination
          currentPage={result.page}
          totalPages={result.totalPages}
          basePath={`/tag/${slug}`}
        />
      </section>
    </main>
  );
}
