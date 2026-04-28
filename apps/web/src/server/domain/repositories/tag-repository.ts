import type { Tag } from "../entities/tag";

export interface ITagRepository {
  findBySlug(slug: string): Promise<Tag | null>;
  findAll(): Promise<Tag[]>;
}
