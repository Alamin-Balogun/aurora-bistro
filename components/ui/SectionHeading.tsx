import { Eyebrow } from './Eyebrow';

type Props = { eyebrow?: string; primary: string; accent?: string; align?: 'center' | 'left'; className?: string };

export function SectionHeading({ eyebrow, primary, accent, align = 'center', className = '' }: Props) {
  return (
    <div className={`flex flex-col gap-4 ${align === 'center' ? 'items-center text-center' : 'items-start text-left'} ${className}`}>
      {eyebrow && <Eyebrow dashes={align === 'center' ? 'both' : 'right'}>{eyebrow}</Eyebrow>}
      <h2 className="font-[family-name:var(--font-playfair)] text-4xl leading-[1.15] md:text-5xl">
        <span className="text-primary">{primary}</span>
        {accent && <><br /><span className="italic text-accent">{accent}</span></>}
      </h2>
    </div>
  );
}
