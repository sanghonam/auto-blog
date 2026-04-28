import type {
  IPostRepository,
  PaginationParams,
  PaginatedResult,
} from "@/server/domain/repositories/post-repository";
import type { PostListItem } from "@/server/domain/entities/post";

export async function listPostsByTag(
  repo: IPostRepository,
  tagSlug: string,
  params: PaginationParams,
): Promise<PaginatedResult<PostListItem>> {
  return repo.findPublishedByTag(tagSlug, params);
}
