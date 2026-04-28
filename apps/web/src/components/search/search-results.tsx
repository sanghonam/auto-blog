import type { PostListItem } from "@/server/domain/entities/post";
import { PostList } from "@/components/post/post-list";
import { Pagination } from "@/components/ui/pagination";

interface SearchResultsProps {
  posts: PostListItem[];
  query: string;
  total: number;
  page: number;
  totalPages: number;
}

export function SearchResults({
  posts,
  query,
  total,
  page,
  totalPages,
}: SearchResultsProps) {
  if (!query) {
    return null;
  }

  return (
    <div>
      <p className="mb-6 text-sm text-[var(--color-muted)]">
        &ldquo;{query}&rdquo; 검색 결과 {total}건
      </p>
      <PostList posts={posts} />
      <Pagination
        currentPage={page}
        totalPages={totalPages}
        basePath="/search"
        searchParams={{ q: query }}
      />
    </div>
  );
}
