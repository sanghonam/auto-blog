import type {
  IPostRepository,
  PaginationParams,
  PaginatedResult,
} from "@/server/domain/repositories/post-repository";
import type { PostListItem } from "@/server/domain/entities/post";

export async function listPostsByCategory(
  repo: IPostRepository,
  categorySlug: string,
  params: PaginationParams,
): Promise<PaginatedResult<PostListItem>> {
  return repo.findPublishedByCategory(categorySlug, params);
}
