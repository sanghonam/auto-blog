import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategoryBySlug } from "@/server/application/categories/get-category-by-slug";
import { listPostsByCategory } from "@/server/application/posts/list-posts-by-category";
import { generateCategoryMetadata } from "@/server/application/seo/generate-metadata";
import {
  postRepository,
  categoryRepository,
} from "@/server/infrastructure/db/repositories";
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
  const category = await getCategoryBySlug(categoryRepository, slug);
  if (!category) return { title: "카테고리를 찾을 수 없습니다" };

  const meta = generateCategoryMetadata(category, SITE_URL);
  return meta as Metadata;
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const page = Number(sp.page) || 1;

  const category = await getCategoryBySlug(categoryRepository, slug);
  if (!category) {
    notFound();
  }

  const result = await listPostsByCategory(postRepository, slug, {
    page,
    perPage: 20,
  });

  return (
    <main id="main-content" className="mx-auto w-full max-w-[var(--page-width)] px-6">
      <div className="pt-8">
        <Breadcrumb items={[{ label: category.name }]} />
      </div>

      <section className="pb-10 pt-4">
        <h1 className="text-[var(--font-size-h1)] font-semibold leading-[var(--line-height-heading)] tracking-[var(--letter-spacing-heading)]">
          {category.name}
        </h1>
        {category.description && (
          <p className="mt-2 text-[var(--color-muted)]">
            {category.description}
          </p>
        )}
      </section>

      <section className="pb-16">
        <PostList posts={result.items} />
        <Pagination
          currentPage={result.page}
          totalPages={result.totalPages}
          basePath={`/category/${slug}`}
        />
      </section>
    </main>
  );
}
