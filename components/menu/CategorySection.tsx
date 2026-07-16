import { CATEGORY_LABELS, dishesByCategory, type Category } from '@/lib/data/menu';
import { DishCard } from '@/components/ui/DishCard';
import { sectionId } from './section-id';

export function CategorySection({ category }: { category: Category }) {
  const dishes = dishesByCategory(category);

  return (
    // scroll-mt-[150px] must match CategoryTabs.tsx's STICKY_CLEARANCE_PX —
    // both exist so `scrollIntoView({ block: 'start' })` (tab click/keyboard)
    // and the IntersectionObserver band land the heading just below the
    // sticky navbar + tab bar, never underneath either one.
    <section id={sectionId(category)} className="scroll-mt-[150px] py-14">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <h2 className="font-[family-name:var(--font-playfair)] text-2xl uppercase tracking-[0.18em] text-primary sm:text-3xl">
            {CATEGORY_LABELS[category]}
          </h2>
          <div className="flex items-center gap-3" aria-hidden>
            <span className="h-px w-10 bg-accent-fill/50" />
            <span className="h-1.5 w-1.5 rotate-45 bg-accent-fill" />
            <span className="h-px w-10 bg-accent-fill/50" />
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
          {dishes.map((dish) => (
            <DishCard key={dish.id} dish={dish} variant="row" />
          ))}
        </div>
      </div>
    </section>
  );
}
