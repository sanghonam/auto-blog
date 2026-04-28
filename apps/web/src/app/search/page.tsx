import type { Metadata } from "next";
import { Suspense } from "react";
import { searchPosts } from "@/server/application/posts/search-posts";
import { postRepository } from "@/server/infrastructure/db/repositories";
import { SearchForm } from "@/components/search/search-form";
import { SearchResults } from "@/components/search/search-results";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "검색",
  description: "게시글을 검색하세요.",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q : "";
  const page = Number(params.page) || 1;

  let posts: Awaited<ReturnType<typeof searchPosts>> | null = null;

  if (query) {
    posts = await searchPosts(postRepository, query, { page, perPage: 20 });
  }

  return (
    <main id="main-content" className="mx-auto w-full max-w-[var(--page-width)] px-6">
      <section className="pb-10 pt-16 sm:pt-20">
        <h1 className="text-[var(--font-size-h1)] font-semibold leading-[var(--line-height-heading)] tracking-[var(--letter-spacing-heading)]">
          검색
        </h1>
      </section>

      <section className="mb-8">
        <Suspense>
          <SearchForm />
        </Suspense>
      </section>

      <section className="pb-16">
        {posts && (
          <SearchResults
            posts={posts.items}
            query={query}
            total={posts.total}
            page={posts.page}
            totalPages={posts.totalPages}
          />
        )}
      </section>
    </main>
  );
}
