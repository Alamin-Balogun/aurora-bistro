import { Camera } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { InstagramIcon } from '@/components/ui/SocialIcons';

// href="#" — same placeholder convention Footer/AwardsAmbiance already use
// for links with no real destination in this app (SITE.socials' Instagram
// entry is itself "#"; see PROGRESS.md's "VIEW ALL AWARDS" row for the
// precedent this follows).
export function InstagramStrip() {
  return (
    <section className="mx-auto max-w-[1200px] px-6 py-16">
      <div
        className="flex flex-col items-center gap-6 rounded-2xl border border-hairline bg-surface px-6 py-8
                   text-center sm:flex-row sm:justify-between sm:gap-8 sm:px-10 sm:text-left"
      >
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <span
            aria-hidden
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-accent-fill"
          >
            <Camera className="h-6 w-6 text-accent" strokeWidth={1.5} />
          </span>
          <div>
            <h2 className="font-[family-name:var(--font-playfair)] text-2xl text-primary">
              Have a Special Moment to Share?
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
              Tag us on Instagram <span className="text-accent">@aurorabistro</span> or use{' '}
              <span className="text-accent">#AuroraMoments</span> for a chance to be featured on our
              gallery.
            </p>
          </div>
        </div>

        <Button variant="secondary" href="#" arrow={false} className="shrink-0">
          Follow Us on Instagram
          <InstagramIcon className="h-4 w-4" />
        </Button>
      </div>
    </section>
  );
}
