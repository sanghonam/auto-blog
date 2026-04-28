import { eq } from "drizzle-orm";
import { db } from "../drizzle/client";
import { categories } from "../drizzle/schema";
import type { ICategoryRepository } from "@/server/domain/repositories/category-repository";
import type { Category } from "@/server/domain/entities/category";

export class DrizzleCategoryRepository implements ICategoryRepository {
  async findBySlug(slug: string): Promise<Category | null> {
    const rows = await db
      .select({
        id: categories.id,
        slug: categories.slug,
        name: categories.name,
        description: categories.description,
        ogImageUrl: categories.ogImageUrl,
      })
      .from(categories)
      .where(eq(categories.slug, slug))
      .limit(1);

    return rows[0] ?? null;
  }

  async findAll(): Promise<Category[]> {
    const rows = await db
      .select({
        id: categories.id,
        slug: categories.slug,
        name: categories.name,
        description: categories.description,
        ogImageUrl: categories.ogImageUrl,
      })
      .from(categories)
      .orderBy(categories.name);

    return rows;
  }
}
