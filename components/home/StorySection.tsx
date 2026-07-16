import Image from 'next/image';
import { Play, Sprout, ChefHat, Heart } from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Button } from '@/components/ui/Button';

const FEATURES = [
  { icon: Sprout, label: 'Fresh Ingredients', body: 'We source only the finest and freshest ingredients.' },
  { icon: ChefHat, label: 'Expert Chefs', body: 'Our chefs bring creativity and expertise to every dish.' },
  { icon: Heart, label: 'Made with Love', body: 'Every dish is prepared with passion and care.' },
] as const;

export function StorySection() {
  return (
    <section className="mx-auto max-w-[1200px] px-6 py-20">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[0.85fr_1.15fr_0.8fr]">
        <div className="relative aspect-[4/5] overflow-hidden rounded-card">
          <Image
            src="/images/scenes/interior-dining.jpg"
            alt="The dining room at Aurora Bistro"
            fill
            sizes="(min-width: 1024px) 33vw, 100vw"
            className="object-cover"
          />
          <button
            type="button"
            aria-label="Play restaurant story video"
            className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center
                       justify-center rounded-full bg-bg text-primary transition-transform hover:scale-105
                       focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Play className="h-5 w-5 fill-current" aria-hidden />
          </button>
        </div>

        <div>
          <SectionHeading
            eyebrow="OUR STORY"
            primary="A Passion for Flavor"
            accent="A Love for People"
            align="left"
          />
          <p className="mt-6 max-w-md text-sm leading-relaxed text-muted">
            Aurora Bistro was born from a simple belief - that exceptional food has the power to bring people
            together. Our chefs craft each dish with the finest ingredients, inspired by global flavors and a
            commitment to excellence.
          </p>
          <div className="mt-8">
            <Button variant="secondary" href="/about">Discover Our Story</Button>
          </div>
        </div>

        <ul className="flex flex-col gap-8 lg:border-l lg:border-hairline lg:pl-10">
          {FEATURES.map(({ icon: Icon, label, body }) => (
            <li key={label} className="flex gap-4">
              <Icon className="h-6 w-6 shrink-0 text-accent" strokeWidth={1.5} aria-hidden />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent">{label}</p>
                <p className="mt-1 text-sm text-muted">{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
