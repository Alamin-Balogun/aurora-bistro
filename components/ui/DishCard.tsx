import Image from 'next/image';
import { Leaf } from 'lucide-react';
import type { Dish } from '@/lib/data/menu';
import { formatPrice } from '@/lib/data/menu';
import { FavoriteHeart } from './FavoriteHeart';

type Props = {
  dish: Dish;
  variant?: 'card' | 'row';
};

// `bg-accent-fill` is a fill role, not a text role — it never darkens between
// themes, so the pill always needs a fixed dark foreground for AA contrast
// against it in both light and dark mode. Matches Button's primary variant.
function PopularPill({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full bg-accent-fill px-2.5 py-1 text-[10px]
                 font-semibold uppercase tracking-[0.12em] text-[#0F0F0F] ${className}`}
    >
      Popular
    </span>
  );
}

function SignatureLeaf() {
  return <Leaf className="h-3.5 w-3.5 shrink-0 text-accent" strokeWidth={1.75} aria-hidden />;
}

// The only image on disk so far is /images/dishes/ribeye.jpg (Task 10 generates
// the rest). next/image 404s quietly on the missing paths — a failed network
// request, not a render crash — so no fallback handling is needed here.
export function DishCard({ dish, variant = 'card' }: Props) {
  const price = formatPrice(dish);
  const isPopular = dish.badge === 'popular';

  if (variant === 'row') {
    return (
      <div
        className="group flex gap-4 rounded-card border border-hairline bg-surface p-3 transition-all
                   duration-300 hover:-translate-y-1 hover:border-accent-fill/40 sm:p-4"
      >
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md sm:h-24 sm:w-24">
          <Image
            src={dish.image}
            alt={dish.name}
            fill
            sizes="(min-width: 640px) 96px, 80px"
            className="object-cover"
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-start justify-between gap-3">
            <h3 className="flex flex-wrap items-center gap-1.5 font-[family-name:var(--font-playfair)] text-lg text-primary">
              {dish.name}
              {dish.signature && <SignatureLeaf />}
              {isPopular && <PopularPill />}
            </h3>
            <FavoriteHeart dishId={dish.id} dishName={dish.name} />
          </div>
          <p className="line-clamp-2 text-sm text-muted">{dish.description}</p>
          <p className="text-accent">{price}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="group flex flex-col overflow-hidden rounded-card border border-hairline bg-surface
                 transition-all duration-300 hover:-translate-y-1 hover:border-accent-fill/40"
    >
      <div className="relative aspect-[4/3] w-full">
        <Image
          src={dish.image}
          alt={dish.name}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
        />
        {isPopular && <PopularPill className="absolute left-3 top-3" />}
        <FavoriteHeart dishId={dish.id} dishName={dish.name} className="absolute right-3 top-3" />
      </div>

      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="flex flex-wrap items-center gap-1.5 font-[family-name:var(--font-playfair)] text-lg text-primary">
          {dish.name}
          {dish.signature && <SignatureLeaf />}
        </h3>
        <p className="line-clamp-2 text-sm text-muted">{dish.description}</p>
        <p className="mt-auto pt-1 text-accent">{price}</p>
      </div>
    </div>
  );
}
