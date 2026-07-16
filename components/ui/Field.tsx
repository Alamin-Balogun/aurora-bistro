import { ChevronDown, type LucideIcon } from 'lucide-react';

type Shared = {
  id: string;
  label: string;
  icon?: LucideIcon;
  error?: string;
  hint?: string;
  className?: string;
};

type InputVariant = Shared & {
  as?: 'input';
  children?: never;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id' | 'className'>;

type SelectVariant = Shared & {
  as: 'select';
  children: React.ReactNode;
} & Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'id' | 'className'>;

type TextareaVariant = Shared & {
  as: 'textarea';
  children?: never;
} & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'id' | 'className'>;

type Props = InputVariant | SelectVariant | TextareaVariant;

// Label + optional leading icon + control (input/select/textarea) + error
// text, wired for accessibility: `aria-invalid`/`aria-describedby` point the
// control at its error message, which itself carries `role="alert"` so
// screen readers announce it the moment it appears. No ref forwarding here —
// the `id` prop is the hook the form uses to focus the first invalid field
// (`document.getElementById(id)?.focus()` in the submit handler), the
// simpler of the two options the brief allows.
export function Field(props: Props) {
  const { id, label, icon: Icon, error, hint, className = '', as = 'input', ...rest } = props;
  const errorId = `${id}-error`;

  const control =
    'w-full rounded-md border bg-surface py-3 text-sm text-primary placeholder:text-muted/70 ' +
    'transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ' +
    `${Icon ? 'pl-11 pr-4' : 'px-4'} ${error ? 'border-danger' : 'border-hairline'}`;

  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-2 block text-[11px] font-medium uppercase tracking-[0.12em] text-primary"
      >
        {label}
        {hint && <span className="ml-1 normal-case tracking-normal text-muted">({hint})</span>}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            aria-hidden
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            strokeWidth={1.75}
          />
        )}

        {as === 'select' ? (
          <select
            id={id}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={error ? errorId : undefined}
            className={`${control} appearance-none pr-10`}
            {...(rest as React.SelectHTMLAttributes<HTMLSelectElement>)}
          >
            {(props as SelectVariant).children}
          </select>
        ) : as === 'textarea' ? (
          <textarea
            id={id}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={error ? errorId : undefined}
            className={`${control} resize-none`}
            {...(rest as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
          />
        ) : (
          <input
            id={id}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={error ? errorId : undefined}
            className={control}
            {...(rest as React.InputHTMLAttributes<HTMLInputElement>)}
          />
        )}

        {as === 'select' && (
          <ChevronDown
            aria-hidden
            className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          />
        )}
      </div>

      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
