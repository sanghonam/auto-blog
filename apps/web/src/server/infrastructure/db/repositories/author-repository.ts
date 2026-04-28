import { eq } from "drizzle-orm";
import { db } from "../drizzle/client";
import { authors, postAuthors } from "../drizzle/schema";
import type { IAuthorRepository } from "@/server/domain/repositories/author-repository";
import type { Author } from "@/server/domain/entities/author";

export class DrizzleAuthorRepository implements IAuthorRepository {
  async findBySlug(slug: string): Promise<Author | null> {
    const rows = await db
      .select({
        id: authors.id,
        slug: authors.slug,
        name: authors.name,
        bio: authors.bio,
        avatarUrl: authors.avatarUrl,
        socialLinks: authors.socialLinks,
      })
      .from(authors)
      .where(eq(authors.slug, slug))
      .limit(1);

    if (rows.length === 0) return null;

    return {
      ...rows[0],
      socialLinks: rows[0].socialLinks ?? null,
    };
  }

  async findByPostId(postId: string): Promise<Author[]> {
    const rows = await db
      .select({
        id: authors.id,
        slug: authors.slug,
        name: authors.name,
        bio: authors.bio,
        avatarUrl: authors.avatarUrl,
        socialLinks: authors.socialLinks,
        sortOrder: postAuthors.sortOrder,
      })
      .from(postAuthors)
      .innerJoin(authors, eq(postAuthors.authorId, authors.id))
      .where(eq(postAuthors.postId, postId))
      .orderBy(postAuthors.sortOrder);

    return rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      bio: row.bio,
      avatarUrl: row.avatarUrl,
      socialLinks: row.socialLinks ?? null,
    }));
  }
}
