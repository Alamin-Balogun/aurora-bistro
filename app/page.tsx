import { Button } from '@/components/ui/Button';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatBlock } from '@/components/ui/StatBlock';
import { Reveal } from '@/components/ui/Reveal';
import { DishCard } from '@/components/ui/DishCard';
import { STATS } from '@/lib/data/stats';
import { MENU, dishById, FEATURED_IDS } from '@/lib/data/menu';

const swatches: Array<{ label: string; className: string; textClassName?: string }> = [
  { label: 'bg-bg', className: 'bg-bg', textClassName: 'text-primary' },
  { label: 'bg-surface', className: 'bg-surface', textClassName: 'text-primary' },
  { label: 'text-primary', className: 'bg-surface', textClassName: 'text-primary' },
  { label: 'text-muted', className: 'bg-surface', textClassName: 'text-muted' },
  { label: 'text-accent', className: 'bg-surface', textClassName: 'text-accent' },
  { label: 'bg-accent-fill', className: 'bg-accent-fill', textClassName: 'text-[#0F0F0F]' },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-bg text-primary p-10">
      <div className="flex items-center justify-between mb-10">
        <h1 className="font-[family-name:var(--font-playfair)] text-4xl">Aurora Bistro — Token Swatch Board</h1>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {swatches.map((s) => (
          <div
            key={s.label}
            className={`${s.className} ${s.textClassName ?? ''} rounded-card border border-hairline p-6 flex items-center justify-center text-lg font-medium`}
          >
            {s.label}
          </div>
        ))}
      </div>

      <div className="mt-10 space-y-2">
        <p className="text-primary">This is text-primary on bg-bg.</p>
        <p className="text-muted">This is text-muted on bg-bg.</p>
        <p className="text-accent">This is text-accent (gold) on bg-bg.</p>
      </div>

      <section className="mt-16 space-y-10">
        <h2 className="font-[family-name:var(--font-playfair)] text-2xl">UI Primitives</h2>

        <div className="flex flex-wrap items-center gap-4">
          <Button variant="primary">Reserve a Table</Button>
          <Button variant="secondary">View Menu</Button>
          <Button variant="primary" arrow={false}>No Arrow</Button>
          <Button variant="secondary" href="/menu">Link Button</Button>
        </div>

        <div className="space-y-3">
          <Eyebrow dashes="both">Our Story</Eyebrow>
          <Eyebrow dashes="left">Left Only</Eyebrow>
          <Eyebrow dashes="right">Right Only</Eyebrow>
          <Eyebrow dashes="none">No Dashes</Eyebrow>
        </div>

        <SectionHeading
          eyebrow="A Culinary Journey"
          primary="Where Every Dish Tells"
          accent="An Unforgettable Story"
          align="center"
        />

        <SectionHeading
          eyebrow="About Us"
          primary="Crafted With Passion,"
          accent="Served With Pride"
          align="left"
        />

        <div className="grid grid-cols-2 gap-8 rounded-card border border-hairline bg-surface p-8 sm:grid-cols-4">
          {STATS.map((stat) => (
            <StatBlock key={stat.label} icon={stat.icon} value={stat.value} label={stat.label} />
          ))}
        </div>

        <Reveal>
          <div className="rounded-card border border-hairline bg-surface p-8">
            <p className="text-primary">This block fades + slides up on scroll into view (once), via Reveal.</p>
          </div>
        </Reveal>
      </section>

      <section className="mt-16 space-y-6">
        <h2 className="font-[family-name:var(--font-playfair)] text-2xl">DishCard — variant=&quot;card&quot;</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED_IDS.map((id) => {
            const dish = dishById(id);
            return dish ? <DishCard key={id} dish={dish} variant="card" /> : null;
          })}
        </div>
      </section>

      <section className="mt-16 space-y-6 pb-16">
        <h2 className="font-[family-name:var(--font-playfair)] text-2xl">DishCard — variant=&quot;row&quot;</h2>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {MENU.map((dish) => (
            <DishCard key={dish.id} dish={dish} variant="row" />
          ))}
        </div>
      </section>
    </main>
  );
}
