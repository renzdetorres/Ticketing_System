import type { ReactNode } from 'react';
import { cx } from '@/utils/format';
import { Skeleton } from './Skeleton';

export interface Column<TRow> {
  /** Stable key, also used as the React key for the cell. */
  key: string;
  header: string;
  render: (row: TRow) => ReactNode;
  /** Hides the column below `sm`, for tables that are wide on mobile. */
  hideOnMobile?: boolean;
  align?: 'left' | 'right';
}

export interface DataTableProps<TRow> {
  /** Names the table for screen readers; shown above it unless `hideCaption`. */
  caption: string;
  hideCaption?: boolean;
  columns: Column<TRow>[];
  rows: TRow[];
  rowKey: (row: TRow) => string;
  isLoading?: boolean;
  /** Shown instead of rows when `rows` is empty and not loading. */
  emptyMessage?: ReactNode;
  /** Shown instead of rows when a load failed. */
  errorMessage?: ReactNode;
  skeletonRows?: number;
  className?: string;
}

/**
 * A semantic `<table>` with built-in loading, empty and error states.
 *
 * The body is an `aria-live` region so a screen-reader user hears the table go
 * from "Loading" to its contents without having to re-read the page.
 */
export function DataTable<TRow>({
  caption,
  hideCaption = false,
  columns,
  rows,
  rowKey,
  isLoading = false,
  emptyMessage = 'Nothing to show yet.',
  errorMessage,
  skeletonRows = 3,
  className,
}: DataTableProps<TRow>) {
  const colSpan = columns.length;

  return (
    <div
      className={cx('overflow-x-auto rounded-lg border border-slate-200 bg-white', className)}
    >
      <table className="w-full border-collapse text-left text-sm">
        <caption
          className={cx(
            hideCaption ? 'sr-only' : 'px-4 py-3 text-left text-sm font-medium text-slate-700',
          )}
        >
          {caption}
        </caption>
        <thead className="bg-slate-50 text-xs tracking-wide text-slate-700 uppercase">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cx(
                  'px-4 py-3 font-semibold',
                  column.align === 'right' && 'text-right',
                  column.hideOnMobile && 'hidden sm:table-cell',
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody
          aria-live="polite"
          aria-busy={isLoading || undefined}
          className="divide-y divide-slate-200"
        >
          {isLoading &&
            Array.from({ length: skeletonRows }, (_, rowIndex) => (
              <tr key={`skeleton-${rowIndex}`}>
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cx('px-4 py-3', column.hideOnMobile && 'hidden sm:table-cell')}
                  >
                    <Skeleton className="h-4 w-full max-w-36" />
                  </td>
                ))}
              </tr>
            ))}

          {isLoading && (
            <tr>
              <td colSpan={colSpan} className="sr-only">
                Loading {caption.toLowerCase()}…
              </td>
            </tr>
          )}

          {!isLoading && errorMessage && (
            <tr>
              <td colSpan={colSpan} className="px-4 py-8 text-center text-sm text-red-700">
                {errorMessage}
              </td>
            </tr>
          )}

          {!isLoading && !errorMessage && rows.length === 0 && (
            <tr>
              <td colSpan={colSpan} className="px-4 py-10 text-center text-sm text-slate-600">
                {emptyMessage}
              </td>
            </tr>
          )}

          {!isLoading &&
            !errorMessage &&
            rows.map((row) => (
              <tr key={rowKey(row)} className="hover:bg-slate-50">
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cx(
                      'px-4 py-3 text-slate-800',
                      column.align === 'right' && 'text-right',
                      column.hideOnMobile && 'hidden sm:table-cell',
                    )}
                  >
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
