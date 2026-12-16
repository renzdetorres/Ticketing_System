import { describe, expect, it } from 'vitest';
import {
  email,
  isTicketNumber,
  isValid,
  maxLength,
  minLength,
  password,
  required,
  ticketNumber,
  validateField,
  validateForm,
} from './validation';

describe('required', () => {
  it('rejects empty and whitespace-only values', () => {
    expect(required('Email')('')).toBe('Email is required.');
    expect(required('Email')('   ')).toBe('Email is required.');
    expect(required('Email')('a')).toBeUndefined();
  });
});

describe('email', () => {
  it('accepts ordinary addresses', () => {
    expect(email()('user@example.test')).toBeUndefined();
    expect(email()('  user@example.test  ')).toBeUndefined();
    expect(email()('first.last+tag@sub.example.test')).toBeUndefined();
  });

  it('rejects malformed addresses', () => {
    expect(email()('user')).toBeDefined();
    expect(email()('user@')).toBeDefined();
    expect(email()('user@example')).toBeDefined();
    expect(email()('a b@example.test')).toBeDefined();
  });

  it('enforces the 320-character column limit', () => {
    const tooLong = `${'a'.repeat(313)}@ex.test`;
    expect(tooLong.length).toBeGreaterThan(320);
    expect(email()(tooLong)).toBe('Email must be 320 characters or fewer.');
  });
});

describe('password', () => {
  it('requires at least eight characters', () => {
    expect(password()('')).toBe('Password is required.');
    expect(password()('short')).toBe('Password must be at least 8 characters.');
    expect(password()('longenough')).toBeUndefined();
  });
});

describe('length rules', () => {
  it('measures minLength on the trimmed value', () => {
    expect(minLength(3, 'Reason')('  a  ')).toBe('Reason must be at least 3 characters.');
    expect(minLength(3, 'Reason')('abc')).toBeUndefined();
  });

  it('measures maxLength on the raw value', () => {
    expect(maxLength(4, 'Code')('abcde')).toBe('Code must be 4 characters or fewer.');
    expect(maxLength(4, 'Code')('abcd')).toBeUndefined();
  });
});

describe('ticket numbers', () => {
  it('accepts the TK-<year>-<4 digit> format', () => {
    expect(isTicketNumber('TK-2026-0001')).toBe(true);
    expect(isTicketNumber(' tk-2026-0042 ')).toBe(true);
  });

  it('rejects anything else', () => {
    expect(isTicketNumber('TKT-2026-0001')).toBe(false);
    expect(isTicketNumber('TK-2026-1')).toBe(false);
    expect(isTicketNumber('TK-26-0001')).toBe(false);
    expect(isTicketNumber('0001')).toBe(false);
    expect(ticketNumber()('nope')).toBe('Ticket number must look like TK-2026-0001.');
  });
});

describe('validateField', () => {
  it('returns the first failing rule and stops', () => {
    expect(validateField('', [required('Reason'), minLength(5, 'Reason')])).toBe(
      'Reason is required.',
    );
    expect(validateField('abc', [required('Reason'), minLength(5, 'Reason')])).toBe(
      'Reason must be at least 5 characters.',
    );
    expect(validateField('abcdef', [required('Reason'), minLength(5, 'Reason')])).toBeUndefined();
  });
});

describe('validateForm', () => {
  it('collects one error per field and reports validity', () => {
    const errors = validateForm(
      { email: 'bad', password: '' },
      { email: [email('Email')], password: [password('Password')] },
    );
    expect(errors.email).toBe('Enter a valid email.');
    expect(errors.password).toBe('Password is required.');
    expect(isValid(errors)).toBe(false);
  });

  it('returns an empty map for valid input', () => {
    const errors = validateForm(
      { email: 'user@example.test', password: 'longenough' },
      { email: [email('Email')], password: [password('Password')] },
    );
    expect(errors).toEqual({});
    expect(isValid(errors)).toBe(true);
  });
});
