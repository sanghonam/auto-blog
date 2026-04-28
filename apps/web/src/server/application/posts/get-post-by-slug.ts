import type { IPostRepository } from "@/server/domain/repositories/post-repository";
import type { Post } from "@/server/domain/entities/post";

export async function getPostBySlug(
  repo: IPostRepository,
  slug: string,
): Promise<Post | null> {
  return repo.findBySlug(slug);
}
