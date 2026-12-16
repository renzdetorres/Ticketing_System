import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ApiError } from '@/api/client';
import { useAuth } from '@/auth/auth-context';
import { Button, FormField, TextInput } from '@/components/ui';
import { ROLE_HOME_PATH } from '@/utils/permissions';
import { email as emailRule, required, validateForm } from '@/utils/validation';

interface LoginValues extends Record<string, string> {
  email: string;
  password: string;
}

const EMPTY: LoginValues = { email: '', password: '' };

/**
 * Sign-in screen. Validation here is client-side only, for immediate feedback;
 * the credentials themselves are checked by `api.login`, which is a stub.
 */
export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;

  const [values, setValues] = useState<LoginValues>(EMPTY);
  const [errors, setErrors] = useState<Partial<LoginValues>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const update = (field: keyof LoginValues) => (value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    // Clear a field's error as soon as the user edits it; re-validated on submit.
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const nextErrors = validateForm(values, {
      email: [emailRule('Email')],
      password: [required('Password')],
    });
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    setIsSubmitting(true);
    try {
      const user = await signIn(values.email, values.password);
      navigate(from ?? ROLE_HOME_PATH[user.role], { replace: true });
    } catch (error) {
      setFormError(
        error instanceof ApiError ? error.message : 'Could not sign in. Try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <h1 className="text-center text-2xl font-semibold text-slate-900">Ticketing System</h1>
        <p className="mt-1 text-center text-sm text-slate-600">
          Sign in to submit or manage complaints.
        </p>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-6 flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-6"
        >
          {/* role="alert" so a failed sign-in is announced, not only shown. */}
          {formError && (
            <p
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
            >
              {formError}
            </p>
          )}

          <FormField label="Email" error={errors.email} required>
            {({ id, describedBy, invalid }) => (
              <TextInput
                id={id}
                name="email"
                type="email"
                autoComplete="email"
                value={values.email}
                onChange={(event) => update('email')(event.target.value)}
                aria-describedby={describedBy}
                invalid={invalid}
                required
              />
            )}
          </FormField>

          <FormField label="Password" error={errors.password} required>
            {({ id, describedBy, invalid }) => (
              <TextInput
                id={id}
                name="password"
                type="password"
                autoComplete="current-password"
                value={values.password}
                onChange={(event) => update('password')(event.target.value)}
                aria-describedby={describedBy}
                invalid={invalid}
                required
              />
            )}
          </FormField>

          <Button type="submit" isLoading={isSubmitting} loadingLabel="Signing in…">
            Sign in
          </Button>

          <Link
            to="/forgot-password"
            className="self-center rounded text-sm font-medium text-brand-700 underline underline-offset-2"
          >
            Forgot your password?
          </Link>
        </form>

        <p className="mt-4 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <strong className="font-semibold">Mock sign-in.</strong> No authentication service
          exists yet. Any password works for a fixture address, for example{' '}
          <code className="font-mono">requester@example.test</code>,{' '}
          <code className="font-mono">support@example.test</code>,{' '}
          <code className="font-mono">supervisor@example.test</code> or{' '}
          <code className="font-mono">admin@example.test</code>.
        </p>
      </div>
    </main>
  );
}
