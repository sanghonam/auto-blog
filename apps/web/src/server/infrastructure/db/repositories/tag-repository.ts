import { eq } from "drizzle-orm";
import { db } from "../drizzle/client";
import { tags } from "../drizzle/schema";
import type { ITagRepository } from "@/server/domain/repositories/tag-repository";
import type { Tag } from "@/server/domain/entities/tag";

export class DrizzleTagRepository implements ITagRepository {
  async findBySlug(slug: string): Promise<Tag | null> {
    const rows = await db
      .select({
        id: tags.id,
        slug: tags.slug,
        name: tags.name,
      })
      .from(tags)
      .where(eq(tags.slug, slug))
      .limit(1);

    return rows[0] ?? null;
  }

  async findAll(): Promise<Tag[]> {
    const rows = await db
      .select({
        id: tags.id,
        slug: tags.slug,
        name: tags.name,
      })
      .from(tags)
      .orderBy(tags.name);

    return rows;
  }
}
