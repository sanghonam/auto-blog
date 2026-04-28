import type { ICategoryRepository } from "@/server/domain/repositories/category-repository";
import type { Category } from "@/server/domain/entities/category";

export async function listCategories(
  repo: ICategoryRepository,
): Promise<Category[]> {
  return repo.findAll();
}
