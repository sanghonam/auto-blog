import type {
  IPostRepository,
  PaginationParams,
  PaginatedResult,
} from "@/server/domain/repositories/post-repository";
import type { PostListItem } from "@/server/domain/entities/post";

export async function searchPosts(
  repo: IPostRepository,
  query: string,
  params: PaginationParams,
): Promise<PaginatedResult<PostListItem>> {
  return repo.search(query, params);
}
