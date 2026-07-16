export type Category = 'starters' | 'mains' | 'desserts' | 'drinks';

export type Dish = {
  id: string;
  name: string;
  description: string;
  price: number;
  priceFrom?: boolean;
  category: Category;
  badge?: 'popular';
  signature?: boolean;
  image: string;
};

export const MENU: Dish[] = [
  { id: 'bruschetta-al-pomodoro', name: 'Bruschetta al Pomodoro', category: 'starters', price: 12000, signature: true,
    description: 'Grilled bread with fresh tomatoes, basil, garlic, olive oil, and balsamic glaze.',
    image: '/images/dishes/bruschetta.jpg' },
  { id: 'burrata-caprese', name: 'Burrata Caprese', category: 'starters', price: 14000, signature: true,
    description: 'Creamy burrata with heirloom tomatoes, arugula, and basil pesto.',
    image: '/images/dishes/burrata-caprese.jpg' },
  { id: 'crispy-calamari', name: 'Crispy Calamari', category: 'starters', price: 13000,
    description: 'Lightly fried calamari served with spicy marinara sauce and lemon aioli.',
    image: '/images/dishes/calamari.jpg' },
  { id: 'wild-mushroom-soup', name: 'Wild Mushroom Soup', category: 'starters', price: 11000, signature: true,
    description: 'Creamy wild mushroom soup with truffle oil and parmesan crisps.',
    image: '/images/dishes/mushroom-soup.jpg' },

  { id: 'norwegian-salmon', name: 'Norwegian Salmon', category: 'mains', price: 28000, badge: 'popular',
    description: 'Pan-seared salmon with lemon herb sauce, asparagus, and mashed potatoes.',
    image: '/images/dishes/salmon.jpg' },
  { id: 'grilled-ribeye-steak', name: 'Grilled Ribeye Steak', category: 'mains', price: 36000, badge: 'popular',
    description: 'Prime ribeye grilled to perfection served with garlic butter, roasted vegetables, and smashed potatoes.',
    image: '/images/dishes/ribeye.jpg' },
  { id: 'truffle-pasta', name: 'Truffle Pasta', category: 'mains', price: 24000, signature: true,
    description: 'Creamy pasta tossed in truffle sauce with wild mushrooms and parmesan.',
    image: '/images/dishes/truffle-pasta.jpg' },
  { id: 'lamb-chops', name: 'Lamb Chops', category: 'mains', price: 32000,
    description: 'Grilled lamb chops with rosemary garlic sauce, baby carrots, and herbed couscous.',
    image: '/images/dishes/lamb-chops.jpg' },

  { id: 'chocolate-lava-cake', name: 'Chocolate Lava Cake', category: 'desserts', price: 12000,
    description: 'Warm chocolate cake with a rich molten center, served with vanilla ice cream.',
    image: '/images/dishes/lava-cake.jpg' },
  { id: 'classic-tiramisu', name: 'Classic Tiramisu', category: 'desserts', price: 11000,
    description: 'Layers of espresso-soaked ladyfingers and mascarpone cream, dusted with cocoa.',
    image: '/images/dishes/tiramisu.jpg' },
  { id: 'new-york-cheesecake', name: 'New York Cheesecake', category: 'desserts', price: 10000,
    description: 'Creamy cheesecake with a buttery graham cracker crust and berry compote.',
    image: '/images/dishes/cheesecake.jpg' },
  { id: 'creme-brulee', name: 'Crème Brûlée', category: 'desserts', price: 10000,
    description: 'Silky vanilla custard with a caramelized sugar crust.',
    image: '/images/dishes/creme-brulee.jpg' },

  { id: 'signature-cocktail', name: 'Signature Cocktail', category: 'drinks', price: 14000,
    description: 'A refreshing blend of premium spirits, fresh fruits, and herbs.',
    image: '/images/dishes/cocktail.jpg' },
  { id: 'red-wine', name: 'Red Wine', category: 'drinks', price: 9000, priceFrom: true,
    description: 'A selection of our finest red wines.',
    image: '/images/dishes/red-wine.jpg' },
  { id: 'white-wine', name: 'White Wine', category: 'drinks', price: 9000, priceFrom: true,
    description: 'A selection of our finest white wines.',
    image: '/images/dishes/white-wine.jpg' },
  { id: 'sparkling-water', name: 'Sparkling Water', category: 'drinks', price: 6000,
    description: 'Premium sparkling water.',
    image: '/images/dishes/sparkling-water.jpg' },
];

/** Canonical category order + display labels — single source of truth. Menu
 * page and Home's MenuPreview both derive from this instead of keeping their
 * own copies of "Main Courses" etc. */
export const CATEGORY_ORDER: readonly Category[] = ['starters', 'mains', 'desserts', 'drinks'];

export const CATEGORY_LABELS: Record<Category, string> = {
  starters: 'Starters',
  mains: 'Main Courses',
  desserts: 'Desserts',
  drinks: 'Drinks',
};

export function dishesByCategory(category: Category): Dish[] {
  return MENU.filter((d) => d.category === category);
}

export function dishById(id: string): Dish | undefined {
  return MENU.find((d) => d.id === id);
}

export function formatPrice(dish: Dish): string {
  // Naira, no kobo — prices are whole thousands, grouped with commas
  // (e.g. 36000 -> "₦36,000"). Grouping is done manually rather than via
  // toLocaleString so it's deterministic regardless of the runtime's ICU/locale.
  const grouped = String(dish.price).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const amount = `₦${grouped}`;
  return dish.priceFrom ? `From ${amount}` : amount;
}

/** Home "Chef's Special Selection" — 4 cards, per docs/references/home.png. */
export const FEATURED_IDS = [
  'grilled-ribeye-steak', 'norwegian-salmon', 'truffle-pasta', 'chocolate-lava-cake',
] as const;

/**
 * Home "A World of Flavors" preview — 5 cards.
 * Reference lists Seafood Risotto, which has no canonical menu entry, and three
 * dishes at prices that conflict with the Menu page. Per spec 3.2 this is the
 * canonical five: same Starter/Main/Dessert/Drink spread as the reference, no
 * overlap with FEATURED_IDS above. Wild Mushroom Soup fills the risotto slot.
 */
export const PREVIEW_IDS = [
  'burrata-caprese', 'lamb-chops', 'wild-mushroom-soup', 'classic-tiramisu', 'signature-cocktail',
] as const;
