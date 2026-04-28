import { revalidateTag, revalidatePath } from "next/cache";

/**
 * Revalidate a specific cache tag using stale-while-revalidate semantics.
 */
export function invalidateTag(tag: string, profile: string = "max"): void {
  revalidateTag(tag, profile);
}

/**
 * Revalidate a specific path.
 */
export function invalidatePath(path: string): void {
  revalidatePath(path);
}

/**
 * Revalidate multiple cache tags at once using stale-while-revalidate semantics.
 */
export function invalidateTags(tags: string[], profile: string = "max"): void {
  for (const tag of tags) {
    revalidateTag(tag, profile);
  }
}
