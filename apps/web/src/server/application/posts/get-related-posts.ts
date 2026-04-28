import type { IPostRepository } from "@/server/domain/repositories/post-repository";
import type { PostListItem } from "@/server/domain/entities/post";

export async function getRelatedPosts(
  repo: IPostRepository,
  postId: string,
  limit: number = 4,
): Promise<PostListItem[]> {
  return repo.findRelated(postId, limit);
}
