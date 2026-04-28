import type { Category } from "../entities/category";

export interface ICategoryRepository {
  findBySlug(slug: string): Promise<Category | null>;
  findAll(): Promise<Category[]>;
}
