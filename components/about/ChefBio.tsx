import Image from 'next/image';
import { Quote } from 'lucide-react';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { CHEF } from '@/lib/data/chef';

// Three columns (bio / portrait / pull-quote), stacking to one column below
// md. CHEF is the canonical chef data promoted for this task (landmine 1) —
// consumed here and by Home's ChefSpotlight, so this is the same person's
// bio/signature/quote, not a third hand-typed copy. The quote glyph is
// text-accent, never accent-fill, per the global contrast constraint (2.10:1
// on ivory if it were accent-fill).
export function ChefBio() {
  return (
    <section className="mx-auto max-w-[1200px] px-6 py-20">
      <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-3 md:gap-10">
        <div>
          <Eyebrow dashes="right">MEET OUR CHEF</Eyebrow>
          <h2 className="mt-4 font-[family-name:var(--font-playfair)] text-3xl text-primary sm:text-4xl">
            {CHEF.name}
          </h2>
          <p className="mt-1 italic text-accent">{CHEF.title}</p>
          <span className="mt-4 block h-px w-10 bg-accent" aria-hidden />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">{CHEF.bio}</p>
          <p className="mt-6 font-[family-name:var(--font-script)] text-4xl text-primary">{CHEF.signatureName}</p>
        </div>

        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-card md:mx-auto md:max-w-xs">
          <Image
            src={CHEF.portrait}
            alt={CHEF.name}
            fill
            sizes="(min-width: 768px) 25vw, 80vw"
            className="object-cover"
          />
        </div>

        <div className="relative rounded-card border border-hairline p-8">
          <Quote className="h-8 w-8 text-accent" strokeWidth={1.25} aria-hidden />
          <p className="mt-4 font-[family-name:var(--font-playfair)] text-xl italic leading-relaxed text-primary">
            {`"${CHEF.quote}"`}
          </p>
        </div>
      </div>
    </section>
  );
}
