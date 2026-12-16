import type { ReactNode } from 'react';

export interface PagePlaceholderProps {
  title: string;
  /** What this screen will do once the backend API exists. */
  description: string;
  /** The capabilities this screen owns, from the role scope in the requirements. */
  responsibilities?: string[];
  /** Named so a reader can see which stub feeds the screen. */
  backedBy?: string[];
  children?: ReactNode;
}

/**
 * Shell for a scaffolded page. Every role page is a placeholder in this slice:
 * the routing, layout and access rules are real, the contents are not, because
 * no API contract exists to build them against.
 */
export function PagePlaceholder({
  title,
  description,
  responsibilities,
  backedBy,
  children,
}: PagePlaceholderProps) {
  return (
    <div className="mx-auto max-w-5xl">
      <header className="mb-6">
        <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">{title}</h1>
        <p className="mt-1 max-w-prose text-sm text-slate-600">{description}</p>
      </header>

      {children}

      {responsibilities && responsibilities.length > 0 && (
        <section className="mt-6" aria-labelledby="page-scope">
          <h2 id="page-scope" className="text-sm font-semibold text-slate-800">
            Planned for this screen
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
            {responsibilities.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      )}

      <p className="mt-6 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        <strong className="font-semibold">Not wired to a backend.</strong> This screen reads
        local mock fixtures through the stubbed API client.
        {backedBy && backedBy.length > 0 && (
          <> Stubs in use: {backedBy.map((name) => `api.${name}()`).join(', ')}.</>
        )}
      </p>
    </div>
  );
}
