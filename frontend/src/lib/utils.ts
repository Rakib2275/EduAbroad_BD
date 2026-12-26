import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrencyUsd(amount?: number | null): string {
  if (amount === undefined || amount === null) return 'N/A';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCurrencyBdt(amount?: number | null): string {
  if (amount === undefined || amount === null) return 'Contact agency';
  return `৳${new Intl.NumberFormat('en-BD').format(amount)}`;
}

export function formatDate(date?: string | null): string {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (typeof error === 'object' && error !== null) {
    const err = error as {
      response?: { data?: { message?: string; errors?: Array<{ message: string }> } };
      message?: string;
    };
    if (err.response?.data?.errors?.length) {
      return err.response.data.errors[0].message;
    }
    if (err.response?.data?.message) {
      return err.response.data.message;
    }
    if (err.message) return err.message;
  }
  return fallback;
}
