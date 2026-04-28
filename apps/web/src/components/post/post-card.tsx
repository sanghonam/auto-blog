import Link from "next/link";
import type { PostListItem } from "@/server/domain/entities/post";
import { PostMeta } from "./post-meta";

interface PostCardProps {
  post: PostListItem;
}

export function PostCard({ post }: PostCardProps) {
  return (
    <article className="group py-8 first:pt-0">
      <PostMeta
        publishedAt={post.publishedAt}
        readingTimeMinutes={post.readingTimeMinutes}
        categoryName={post.category?.name}
        categorySlug={post.category?.slug}
      />
      <h2 className="mt-2 text-xl font-semibold leading-snug tracking-tight">
        <Link
          href={`/blog/${post.slug}`}
          className="text-[var(--color-fg)] transition-colors hover:text-[var(--color-accent)]"
        >
          {post.title}
        </Link>
      </h2>
      {post.excerpt && (
        <p className="mt-2 line-clamp-2 text-[var(--color-muted)] leading-relaxed">
          {post.excerpt}
        </p>
      )}
    </article>
  );
}
