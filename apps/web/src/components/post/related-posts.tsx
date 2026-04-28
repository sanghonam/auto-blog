import type { PostListItem } from "@/server/domain/entities/post";
import { PostCard } from "./post-card";

interface RelatedPostsProps {
  posts: PostListItem[];
}

export function RelatedPosts({ posts }: RelatedPostsProps) {
  if (posts.length === 0) return null;

  return (
    <section className="mt-16 border-t border-[var(--color-border)] pt-8">
      <h2 className="mb-6 text-lg font-semibold">관련 글</h2>
      <div>
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </section>
  );
}
