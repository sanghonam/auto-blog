import type { Post } from "../entities/post";

export interface SeoScoreResult {
  score: number; // 0-100
  issues: string[];
}

export function evaluateSeoScore(post: Post): SeoScoreResult {
  const issues: string[] = [];
  let score = 100;

  if (!post.excerpt) {
    issues.push("Missing excerpt");
    score -= 15;
  }
  if (!post.meta?.metaDescription) {
    issues.push("Missing meta description");
    score -= 15;
  }
  if (!post.meta?.metaTitle && post.title.length > 60) {
    issues.push("Title exceeds 60 characters without custom metaTitle");
    score -= 10;
  }
  if (!post.thumbnailUrl) {
    issues.push("Missing thumbnail");
    score -= 10;
  }
  if ((post.tags?.length ?? 0) === 0) {
    issues.push("No tags");
    score -= 5;
  }
  if (!post.categoryId) {
    issues.push("No category");
    score -= 5;
  }

  return { score: Math.max(0, score), issues };
}
