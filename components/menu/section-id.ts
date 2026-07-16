import type { Category } from '@/lib/data/menu';

/** Shared by CategoryTabs (scroll target + IntersectionObserver target) and
 * CategorySection (the id it renders) so the two never drift out of sync. */
export function sectionId(category: Category): string {
  return `category-${category}`;
}
