import type { Author } from "../entities/author";

export interface IAuthorRepository {
  findBySlug(slug: string): Promise<Author | null>;
  findByPostId(postId: string): Promise<Author[]>;
}
