import type { Metadata } from "next";
import { listPublishedPosts } from "@/server/application/posts/list-published-posts";
import { listCategories } from "@/server/application/categories/list-categories";
import { postRepository, categoryRepository } from "@/server/infrastructure/db/repositories";
import { PostList } from "@/components/post/post-list";
import { CategoryFilter } from "@/components/category/category-filter";
import { Pagination } from "@/components/ui/pagination";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "블로그",
  description: "모든 게시글을 확인하세요.",
};

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const page = Number(params.page) || 1;
  const categorySlug =
    typeof params.category === "string" ? params.category : undefined;

  let result: Awaited<ReturnType<typeof listPublishedPosts>>;
  let categories: Awaited<ReturnType<typeof listCategories>>;
  try {
    [result, categories] = await Promise.all([
      categorySlug
        ? postRepository.findPublishedByCategory(categorySlug, {
            page,
            perPage: 20,
          })
        : listPublishedPosts(postRepository, { page, perPage: 20 }),
      listCategories(categoryRepository),
    ]);
  } catch {
    result = { items: [], total: 0, page: 1, perPage: 20, totalPages: 0 };
    categories = [];
  }

  const searchParamsForPagination: Record<string, string> = {};
  if (categorySlug) {
    searchParamsForPagination.category = categorySlug;
  }

  return (
    <main id="main-content" className="mx-auto w-full max-w-3xl px-6">
      <section className="border-b border-[var(--color-border)] pb-8 pt-12 sm:pt-16">
        <h1 className="text-2xl font-semibold tracking-tight">
          블로그
        </h1>
        <p className="mt-2 text-[var(--color-muted)]">
          모든 게시글을 확인하세요.
        </p>
      </section>

      <section className="border-b border-[var(--color-border)] py-4">
        <CategoryFilter
          categories={categories}
          activeSlug={categorySlug}
          basePath="/blog"
        />
      </section>

      <section className="py-4">
        <PostList posts={result.items} />
        <Pagination
          currentPage={result.page}
          totalPages={result.totalPages}
          basePath="/blog"
          searchParams={searchParamsForPagination}
        />
      </section>
    </main>
  );
}
