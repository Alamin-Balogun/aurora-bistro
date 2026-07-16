import type { Metadata } from 'next';
import { Playfair_Display, Poppins, Dancing_Script } from 'next/font/google';
import { ThemeScript } from '@/components/layout/ThemeScript';
import { MotionProvider } from '@/components/layout/MotionProvider';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
  style: ['normal', 'italic'],
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-poppins',
  display: 'swap',
});

// Script face for the chef's signature only (Global Constraints: "script face
// (chef signature only)"). No page used this role before Task 8, so it was
// never wired into the root layout — added here, scoped to its one call site
// via the CSS variable, the same pattern as the other two fonts.
const dancingScript = Dancing_Script({
  subsets: ['latin'],
  variable: '--font-script',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Aurora Bistro',
  description: 'Fine dining, exceptional service, and unforgettable moments.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning
          className={`${playfair.variable} ${poppins.variable} ${dancingScript.variable}`}>
      <head>
        <ThemeScript />
      </head>
      <body className="bg-bg text-primary font-[family-name:var(--font-poppins)] antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60]
                     focus:rounded-md focus:bg-accent-fill focus:px-4 focus:py-2 focus:text-[#0F0F0F]"
        >
          Skip to content
        </a>
        <MotionProvider>
          <Navbar />
          <main id="main">{children}</main>
          <Footer />
        </MotionProvider>
      </body>
    </html>
  );
}
