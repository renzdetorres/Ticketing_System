import type { InputHTMLAttributes } from 'react';
import { cx } from '@/utils/format';

export interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

/**
 * A bare input. Use it inside `FormField`, which supplies the label, the `id`
 * and the `aria-describedby` wiring — an input rendered without an accessible
 * name is a bug.
 */
export function TextInput({ invalid = false, className, ...rest }: TextInputProps) {
  return (
    <input
      {...rest}
      aria-invalid={invalid || undefined}
      className={cx(
        'min-h-11 w-full rounded-md border bg-white px-3 py-2 text-slate-900',
        'placeholder:text-slate-500 disabled:bg-slate-100 disabled:text-slate-500',
        invalid ? 'border-red-600' : 'border-slate-300',
        className,
      )}
    />
  );
}
