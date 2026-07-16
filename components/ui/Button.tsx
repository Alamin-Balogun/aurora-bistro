import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

type Props = {
  variant?: 'primary' | 'secondary';
  href?: string;
  arrow?: boolean;
  children: React.ReactNode;
  type?: 'button' | 'submit';
  className?: string;
};

const base =
  'group inline-flex items-center justify-center gap-2.5 rounded-md px-6 py-3 ' +
  'text-xs font-medium uppercase tracking-[0.15em] transition-all duration-300 ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

const variants = {
  primary: 'bg-accent-fill text-[#0F0F0F] hover:brightness-110',
  secondary: 'border border-accent-fill text-accent hover:bg-accent-fill/10',
};

export function Button({ variant = 'primary', href, arrow = true, children, type = 'button', className = '' }: Props) {
  const cls = `${base} ${variants[variant]} ${className}`;
  const inner = (
    <>
      {children}
      {arrow && <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />}
    </>
  );
  return href ? <Link href={href} className={cls}>{inner}</Link> : <button type={type} className={cls}>{inner}</button>;
}
