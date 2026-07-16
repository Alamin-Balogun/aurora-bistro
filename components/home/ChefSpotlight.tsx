import Image from 'next/image';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { CHEF } from '@/lib/data/chef';

export function ChefSpotlight() {
  return (
    <div className="grid grid-cols-1 items-center gap-8 sm:grid-cols-[1fr_0.85fr]">
      <div>
        <Eyebrow dashes="right">MEET OUR CHEF</Eyebrow>
        <h2 className="mt-4 font-[family-name:var(--font-playfair)] text-3xl text-primary sm:text-4xl">
          {CHEF.name}
        </h2>
        <p className="mt-1 italic text-accent">{CHEF.title}</p>
        <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">{CHEF.bio}</p>
        <p className="mt-6 font-[family-name:var(--font-script)] text-4xl text-primary">{CHEF.signatureName}</p>
      </div>

      <div className="relative aspect-[3/4] overflow-hidden rounded-card">
        <Image
          src={CHEF.portrait}
          alt={CHEF.name}
          fill
          sizes="(min-width: 1024px) 20vw, (min-width: 640px) 40vw, 80vw"
          className="object-cover"
        />
      </div>
    </div>
  );
}
