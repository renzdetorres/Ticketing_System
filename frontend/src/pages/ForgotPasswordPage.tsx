import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '@/api/client';
import { Button, FormField, TextInput } from '@/components/ui';
import { email as emailRule, validateField } from '@/utils/validation';

/**
 * Password reset request.
 *
 * The confirmation is deliberately the same whether or not the address exists —
 * telling the visitor "no such account" would let anyone enumerate registered
 * users. `api.requestPasswordReset` is a stub that always resolves.
 */
export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationError = validateField(email, [emailRule('Email')]);
    setError(validationError);
    if (validationError) return;

    setIsSubmitting(true);
    try {
      await api.requestPasswordReset(email);
      setIsSent(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <h1 className="text-center text-2xl font-semibold text-slate-900">
          Reset your password
        </h1>

        {isSent ? (
          <div
            role="status"
            className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 p-6 text-sm text-emerald-900"
          >
            <p>
              If an account exists for <strong className="font-semibold">{email}</strong>, a
              reset link is on its way. Check your inbox and your spam folder.
            </p>
            <Link
              to="/login"
              className="mt-4 inline-block rounded font-medium text-emerald-900 underline underline-offset-2"
            >
              Back to sign in
            </Link>
          </div>
        ) : (
          <>
            <p className="mt-1 text-center text-sm text-slate-600">
              Enter your email address and we will send you a reset link.
            </p>
            <form
              onSubmit={handleSubmit}
              noValidate
              className="mt-6 flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-6"
            >
              <FormField
                label="Email"
                error={error}
                required
                hint="Use the address you sign in with."
              >
                {({ id, describedBy, invalid }) => (
                  <TextInput
                    id={id}
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setError(undefined);
                    }}
                    aria-describedby={describedBy}
                    invalid={invalid}
                    required
                  />
                )}
              </FormField>

              <Button type="submit" isLoading={isSubmitting} loadingLabel="Sending…">
                Send reset link
              </Button>

              <Link
                to="/login"
                className="self-center rounded text-sm font-medium text-brand-700 underline underline-offset-2"
              >
                Back to sign in
              </Link>
            </form>
          </>
        )}
      </div>
    </main>
  );
}
