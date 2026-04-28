import Image from "next/image";
import { formatDate } from "@/lib/format-date";
import { CategoryBadge } from "@/components/category/category-badge";
import type { Post } from "@/server/domain/entities/post";

interface PostHeaderProps {
  post: Post;
}

export function PostHeader({ post }: PostHeaderProps) {
  const showUpdated =
    post.publishedAt &&
    post.updatedAt &&
    post.publishedAt.getTime() !== post.updatedAt.getTime();

  return (
    <header className="mb-8 border-b border-[var(--color-border)] pb-8">
      {post.category && (
        <div className="mb-3">
          <CategoryBadge slug={post.category.slug} name={post.category.name} />
        </div>
      )}

      <h1 className="text-[var(--font-size-h1)] font-semibold leading-[var(--line-height-heading)] tracking-[var(--letter-spacing-heading)]">
        {post.title}
      </h1>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-[var(--color-muted)]">
        {post.authors && post.authors.length > 0 && (
          <div className="flex items-center gap-2">
            {post.authors[0].avatarUrl && (
              <Image
                src={post.authors[0].avatarUrl}
                alt={post.authors[0].name}
                width={32}
                height={32}
                className="rounded-full"
              />
            )}
            <span>{post.authors.map((a) => a.name).join(", ")}</span>
          </div>
        )}

        {post.publishedAt && (
          <time dateTime={post.publishedAt.toISOString()}>
            {formatDate(post.publishedAt)}
          </time>
        )}

        {post.readingTimeMinutes && (
          <span>{post.readingTimeMinutes}분 읽기</span>
        )}

        {post.category && <span>{post.category.name}</span>}
      </div>

      {showUpdated && (
        <p className="mt-2 text-xs text-[var(--color-muted)]">
          마지막 업데이트: {formatDate(post.updatedAt)}
        </p>
      )}
    </header>
  );
}
