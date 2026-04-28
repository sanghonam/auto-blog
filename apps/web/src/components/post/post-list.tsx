import type { PostListItem } from "@/server/domain/entities/post";
import { PostCard } from "./post-card";

interface PostListProps {
  posts: PostListItem[];
}

export function PostList({ posts }: PostListProps) {
  if (posts.length === 0) {
    return (
      <p className="py-16 text-center text-[var(--color-muted)]">
        게시글이 없습니다.
      </p>
    );
  }

  return (
    <div className="divide-y divide-[var(--color-border)]">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
