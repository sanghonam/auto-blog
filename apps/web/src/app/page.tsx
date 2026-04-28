import Link from "next/link";
import { getLatestPosts } from "@/server/application/posts/get-latest-posts";
import { postRepository } from "@/server/infrastructure/db/repositories";
import { PostList } from "@/components/post/post-list";
import { SITE_DESCRIPTION } from "@/lib/constants";

export const revalidate = 3600;

export default async function HomePage() {
  let posts: Awaited<ReturnType<typeof getLatestPosts>>;
  try {
    posts = await getLatestPosts(postRepository, 12);
  } catch {
    posts = [];
  }

  return (
    <main id="main-content" className="mx-auto w-full max-w-3xl px-6">
      <section className="border-b border-[var(--color-border)] pb-8 pt-12 sm:pt-16">
        <p className="text-lg text-[var(--color-muted)] leading-relaxed">
          {SITE_DESCRIPTION}
        </p>
      </section>

      <section className="py-8">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-sm font-medium uppercase tracking-wider text-[var(--color-muted)]">
            최근 글
          </h2>
          <Link
            href="/blog"
            className="text-sm text-[var(--color-muted)] hover:text-[var(--color-fg)] transition-colors"
          >
            전체 보기 &rarr;
          </Link>
        </div>
        <PostList posts={posts} />
      </section>
    </main>
  );
}
