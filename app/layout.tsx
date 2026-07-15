import type { Metadata } from 'next';
import { Playfair_Display, Poppins } from 'next/font/google';
import { ThemeScript } from '@/components/layout/ThemeScript';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { MotionProvider } from '@/components/layout/MotionProvider';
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

export const metadata: Metadata = {
  title: 'Aurora Bistro',
  description: 'Fine dining, exceptional service, and unforgettable moments.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning
          className={`${playfair.variable} ${poppins.variable}`}>
      <head>
        <ThemeScript />
      </head>
      <body className="bg-bg text-primary font-[family-name:var(--font-poppins)] antialiased">
        <MotionProvider>
          <div className="flex justify-end p-4">
            <ThemeToggle />
          </div>
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
