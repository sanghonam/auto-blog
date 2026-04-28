import { clsx, type ClassValue } from "clsx";

/**
 * Merge class names with clsx.
 * If tailwind-merge is added later, wrap clsx output with twMerge here.
 */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}
