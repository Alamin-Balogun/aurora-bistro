'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { MapPin, Phone, Mail, Send } from 'lucide-react';
import { SITE } from '@/lib/data/site';
import { Wordmark } from '@/components/ui/Wordmark';
import { PinterestIcon } from '@/components/ui/PinterestIcon';
import { FacebookIcon, InstagramIcon, TwitterIcon } from '@/components/ui/SocialIcons';

// Keys must match SITE.socials[number]['name'] exactly (a narrow literal
// union from `as const`) so indexing below stays type-safe without widening.
const SOCIAL_ICONS = {
  Facebook: FacebookIcon,
  Instagram: InstagramIcon,
  Twitter: TwitterIcon,
  Pinterest: PinterestIcon,
} as const;

function NewsletterForm() {
  const [sent, setSent] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSent(true);
  }

  if (sent) {
    return <p className="text-sm font-medium text-accent">Thanks for subscribing!</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2">
      <input
        type="email"
        required
        aria-label="Email address"
        placeholder="Your email address"
        className="w-full min-w-0 rounded-md border border-hairline bg-bg px-4 py-2.5 text-sm text-primary
                   placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2
                   focus-visible:outline-accent"
      />
      <button
        type="submit"
        aria-label="Subscribe"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-accent-fill text-[#0F0F0F]
                   transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2
                   focus-visible:outline-accent"
      >
        <Send className="h-4 w-4" aria-hidden />
      </button>
    </form>
  );
}

export function Footer() {
  return (
    <footer className="mt-20 border-t border-hairline bg-surface">
      <div className="mx-auto max-w-[1200px] px-6 py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5 lg:gap-8">
          <div className="lg:col-span-1">
            <Link href="/" aria-label="Aurora Bistro home" className="inline-block">
              <Wordmark />
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-muted">{SITE.blurb}</p>
            <ul className="mt-5 flex items-center gap-3">
              {SITE.socials.map((s) => {
                const Icon = SOCIAL_ICONS[s.name];
                return (
                  <li key={s.name}>
                    <a
                      href={s.href}
                      aria-label={s.name}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline
                                 text-muted transition-colors hover:border-accent hover:text-accent
                                 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-primary">Quick Links</h3>
            <ul className="mt-5 space-y-3">
              {SITE.quickLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-muted transition-colors hover:text-accent">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-primary">Opening Hours</h3>
            <ul className="mt-5 space-y-3">
              {SITE.hours.map((h) => (
                <li key={h.days} className="text-sm">
                  <p className="text-muted">{h.days}</p>
                  <p className="text-primary">{h.time}</p>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-primary">Contact Info</h3>
            <ul className="mt-5 space-y-3 text-sm text-muted">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                <span>
                  {SITE.address.line1}
                  <br />
                  {SITE.address.line2}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-accent" aria-hidden />
                <a href={`tel:${SITE.phone}`} className="transition-colors hover:text-accent">{SITE.phone}</a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-accent" aria-hidden />
                <a href={`mailto:${SITE.email}`} className="transition-colors hover:text-accent">{SITE.email}</a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-primary">Newsletter</h3>
            <p className="mt-5 text-sm text-muted">
              Subscribe to get special offers and restaurant updates.
            </p>
            <div className="mt-4">
              <NewsletterForm />
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-hairline">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-3 px-6 py-6 text-xs text-muted
                        sm:flex-row sm:justify-between">
          <p>&copy; 2026 Aurora Bistro. All Rights Reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#" className="transition-colors hover:text-accent">Privacy Policy</a>
            <a href="#" className="transition-colors hover:text-accent">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
