/**
 * Small, dependency-free class-name joiner.
 * Filters out falsy values so you can write conditional classes:
 *   cn("btn", isActive && "btn-active")
 *
 * If you later add class-conflict resolution, swap this for
 * `clsx` + `tailwind-merge` (install both, then re-export `cn`).
 */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
