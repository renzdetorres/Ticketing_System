import type { ReactNode } from 'react';
import { useId } from 'react';
import { cx } from '@/utils/format';

export interface FormFieldRenderProps {
  /** Wire onto the control so the `<label>` points at it. */
  id: string;
  /** Pass to `aria-describedby`; already combines hint and error ids. */
  describedBy: string | undefined;
  invalid: boolean;
}

export interface FormFieldProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  /** Receives the ids to wire onto the control. */
  children: (props: FormFieldRenderProps) => ReactNode;
}

/**
 * Wraps a control with its label, hint and error message, and wires the
 * `id` / `aria-describedby` / `aria-invalid` relationships so each control is
 * announced with its name and its error.
 */
export function FormField({
  label,
  hint,
  error,
  required = false,
  className,
  children,
}: FormFieldProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cx('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-slate-800">
        {label}
        {required && (
          <span className="ml-1 text-red-700" aria-hidden="true">
            *
          </span>
        )}
        {required && <span className="sr-only"> (required)</span>}
      </label>

      {hint && (
        <p id={hintId} className="text-xs text-slate-600">
          {hint}
        </p>
      )}

      {children({ id, describedBy, invalid: Boolean(error) })}

      {error && (
        <p id={errorId} className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
