import type { ITagRepository } from "@/server/domain/repositories/tag-repository";
import type { Tag } from "@/server/domain/entities/tag";

export async function getTagBySlug(
  repo: ITagRepository,
  slug: string,
): Promise<Tag | null> {
  return repo.findBySlug(slug);
}
