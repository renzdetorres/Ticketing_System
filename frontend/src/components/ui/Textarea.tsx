import type { TextareaHTMLAttributes } from 'react';
import { cx } from '@/utils/format';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

/** Use inside `FormField`; see `TextInput` for why. */
export function Textarea({ invalid = false, className, rows = 4, ...rest }: TextareaProps) {
  return (
    <textarea
      {...rest}
      rows={rows}
      aria-invalid={invalid || undefined}
      className={cx(
        'w-full rounded-md border bg-white px-3 py-2 text-slate-900',
        'placeholder:text-slate-500 disabled:bg-slate-100 disabled:text-slate-500',
        invalid ? 'border-red-600' : 'border-slate-300',
        className,
      )}
    />
  );
}
