import { SectionHeading } from '@/components/ui/SectionHeading';
import { DishCard } from '@/components/ui/DishCard';
import { Button } from '@/components/ui/Button';
import { dishById, FEATURED_IDS, type Dish } from '@/lib/data/menu';

const dishes = FEATURED_IDS.map(dishById).filter((d): d is Dish => Boolean(d));

export function FeaturedDishes() {
  return (
    <section className="mx-auto max-w-[1200px] px-6 py-20">
      <SectionHeading eyebrow="FEATURED DISHES" primary="Chef's Special Selection" align="center" />

      <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {dishes.map((dish) => (
          <DishCard key={dish.id} dish={dish} variant="card" />
        ))}
      </div>

      <div className="mt-12 flex justify-center">
        <Button variant="secondary" href="/menu">View Full Menu</Button>
      </div>
    </section>
  );
}
