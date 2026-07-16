export function Eyebrow({ children, dashes = 'both' }: { children: React.ReactNode; dashes?: 'both' | 'left' | 'right' | 'none' }) {
  const dash = <span className="h-px w-6 bg-accent" aria-hidden />;
  return (
    <p className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.22em] text-accent">
      {(dashes === 'both' || dashes === 'left') && dash}
      {children}
      {(dashes === 'both' || dashes === 'right') && dash}
    </p>
  );
}
