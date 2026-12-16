import type { SelectHTMLAttributes } from 'react';
import { cx } from '@/utils/format';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options: SelectOption[];
  /** Rendered as a disabled first option when the value is empty. */
  placeholder?: string;
  invalid?: boolean;
}

/** A native `<select>` — keyboard and screen-reader behaviour comes for free. */
export function Select({
  options,
  placeholder,
  invalid = false,
  className,
  value,
  ...rest
}: SelectProps) {
  return (
    <select
      {...rest}
      value={value}
      aria-invalid={invalid || undefined}
      className={cx(
        'min-h-11 w-full rounded-md border bg-white px-3 py-2 text-slate-900',
        'disabled:bg-slate-100 disabled:text-slate-500',
        invalid ? 'border-red-600' : 'border-slate-300',
        className,
      )}
    >
      {placeholder && (
        <option value="" disabled>
          {placeholder}
        </option>
      )}
      {options.map((option) => (
        <option key={option.value} value={option.value} disabled={option.disabled}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
