import { ChefHat, UtensilsCrossed, Users, Trophy, Leaf } from 'lucide-react';

const ICONS = { 'chef-hat': ChefHat, dish: UtensilsCrossed, users: Users, trophy: Trophy, leaf: Leaf } as const;

export function StatBlock({ icon, value, label }: { icon: keyof typeof ICONS; value: string; label: string }) {
  const Icon = ICONS[icon];
  return (
    <div className="flex items-center gap-4">
      <Icon className="h-8 w-8 shrink-0 text-accent" strokeWidth={1.25} aria-hidden />
      <div>
        <p className="font-[family-name:var(--font-playfair)] text-2xl text-primary">{value}</p>
        <p className="text-xs text-muted">{label}</p>
      </div>
    </div>
  );
}
