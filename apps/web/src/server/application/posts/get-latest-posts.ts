import type { IPostRepository } from "@/server/domain/repositories/post-repository";
import type { PostListItem } from "@/server/domain/entities/post";

export async function getLatestPosts(
  repo: IPostRepository,
  limit: number = 12,
): Promise<PostListItem[]> {
  return repo.findLatest(limit);
}
