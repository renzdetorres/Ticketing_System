/**
 * Client-side form validation helpers.
 *
 * These exist for immediate feedback only. The server remains the authority on
 * every rule here; nothing in this file may be treated as a security boundary.
 */

export type FieldErrors<TValues> = Partial<Record<keyof TValues, string>>;

export type Validator<TValue> = (value: TValue) => string | undefined;

/** Composes validators and returns the first error, if any. */
export function validateField<TValue>(
  value: TValue,
  validators: Validator<TValue>[],
): string | undefined {
  for (const validator of validators) {
    const error = validator(value);
    if (error) return error;
  }
  return undefined;
}

export const required =
  (label = 'This field'): Validator<string> =>
  (value) =>
    value.trim().length === 0 ? `${label} is required.` : undefined;

export const minLength =
  (length: number, label = 'This field'): Validator<string> =>
  (value) =>
    value.trim().length < length
      ? `${label} must be at least ${length} characters.`
      : undefined;

export const maxLength =
  (length: number, label = 'This field'): Validator<string> =>
  (value) =>
    value.length > length ? `${label} must be ${length} characters or fewer.` : undefined;

/**
 * Deliberately permissive: a single `@` with text either side and a dot in the
 * domain. Stricter patterns reject valid addresses. `users.email` is
 * `@db.VarChar(320)`, so the length cap mirrors the column.
 */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const email =
  (label = 'Email'): Validator<string> =>
  (value) => {
    const trimmed = value.trim();
    if (trimmed.length === 0) return `${label} is required.`;
    if (trimmed.length > 320) return `${label} must be 320 characters or fewer.`;
    return EMAIL_PATTERN.test(trimmed) ? undefined : `Enter a valid ${label.toLowerCase()}.`;
  };

/**
 * Length check only. No composition rules are asserted here, because the
 * backend's password policy is not defined yet.
 * TODO: mirror the real password policy once the backend API contract exists.
 */
export const password =
  (label = 'Password'): Validator<string> =>
  (value) => {
    if (value.length === 0) return `${label} is required.`;
    if (value.length < 8) return `${label} must be at least 8 characters.`;
    return undefined;
  };

/**
 * Ticket numbers follow `TK-<year>-<4-digit sequence>` and are allocated by the
 * database (`allocate_ticket_number()`). This validates a number the user typed
 * into a search box; the UI must never construct one.
 */
export const TICKET_NUMBER_PATTERN = /^TK-\d{4}-\d{4}$/;

export function isTicketNumber(value: string): boolean {
  return TICKET_NUMBER_PATTERN.test(value.trim().toUpperCase());
}

export const ticketNumber =
  (label = 'Ticket number'): Validator<string> =>
  (value) =>
    isTicketNumber(value) ? undefined : `${label} must look like TK-2026-0001.`;

/** True when every entry of a `FieldErrors` map is empty. */
export function isValid<TValues>(errors: FieldErrors<TValues>): boolean {
  return Object.values(errors).every((error) => !error);
}

/** Runs a validator map over a values object and collects the errors. */
export function validateForm<TValues extends Record<string, string>>(
  values: TValues,
  rules: { [K in keyof TValues]?: Validator<string>[] },
): FieldErrors<TValues> {
  const errors: FieldErrors<TValues> = {};
  for (const key of Object.keys(rules) as (keyof TValues)[]) {
    const validators = rules[key];
    if (!validators) continue;
    const error = validateField(values[key], validators);
    if (error) errors[key] = error;
  }
  return errors;
}
