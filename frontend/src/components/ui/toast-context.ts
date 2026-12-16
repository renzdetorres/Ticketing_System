import { createContext, useContext } from 'react';

export type ToastTone = 'info' | 'success' | 'error';

export interface Toast {
  id: string;
  message: string;
  tone: ToastTone;
}

export interface ToastContextValue {
  toasts: Toast[];
  /** Returns the toast id so a caller can dismiss it early. */
  showToast: (message: string, tone?: ToastTone, durationMs?: number) => string;
  dismissToast: (id: string) => void;
}

/** Kept in its own module so the provider file only exports components. */
export const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used inside a <ToastProvider>.');
  }
  return context;
}
