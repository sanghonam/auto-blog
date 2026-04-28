import type { ITagRepository } from "@/server/domain/repositories/tag-repository";
import type { Tag } from "@/server/domain/entities/tag";

export async function listTags(repo: ITagRepository): Promise<Tag[]> {
  return repo.findAll();
}
