import { DrizzlePostRepository } from "./post-repository";
import { DrizzleCategoryRepository } from "./category-repository";
import { DrizzleTagRepository } from "./tag-repository";
import { DrizzleAuthorRepository } from "./author-repository";

// Singleton instances
export const postRepository = new DrizzlePostRepository();
export const categoryRepository = new DrizzleCategoryRepository();
export const tagRepository = new DrizzleTagRepository();
export const authorRepository = new DrizzleAuthorRepository();

// Re-export classes for testing / DI override
export { DrizzlePostRepository } from "./post-repository";
export { DrizzleCategoryRepository } from "./category-repository";
export { DrizzleTagRepository } from "./tag-repository";
export { DrizzleAuthorRepository } from "./author-repository";
