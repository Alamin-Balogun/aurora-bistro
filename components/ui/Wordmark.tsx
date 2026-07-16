export function Wordmark({ size = 'sm' }: { size?: 'sm' | 'lg' }) {
  const big = size === 'lg';
  return (
    <span className="inline-flex flex-col items-center leading-none">
      <span className={`font-[family-name:var(--font-playfair)] tracking-[0.3em] text-primary ${big ? 'text-3xl' : 'text-xl'}`}>
        AURORA
      </span>
      <span className="mt-1 flex w-full items-center gap-2">
        <span className="h-px flex-1 bg-accent/60" aria-hidden />
        <span className={`tracking-[0.35em] text-accent ${big ? 'text-[11px]' : 'text-[9px]'}`}>BISTRO</span>
        <span className="h-px flex-1 bg-accent/60" aria-hidden />
      </span>
    </span>
  );
}
