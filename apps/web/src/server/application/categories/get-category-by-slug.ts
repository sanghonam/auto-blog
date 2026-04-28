import type { ICategoryRepository } from "@/server/domain/repositories/category-repository";
import type { Category } from "@/server/domain/entities/category";

export async function getCategoryBySlug(
  repo: ICategoryRepository,
  slug: string,
): Promise<Category | null> {
  return repo.findBySlug(slug);
}
