import { Transaction } from '@/types';

export function formatLKR(amount: number): string {
  const abs = Math.abs(amount);
  if (abs >= 1_000_000) {
    return `Rs ${(abs / 1_000_000).toFixed(2)}M`;
  }
  return `Rs ${abs.toLocaleString('en-LK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateShort(iso: string): string {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

export function getMonthName(month: number): string {
  return new Date(2000, month).toLocaleString('en', { month: 'long' });
}

export function groupTransactionsByDate(
  transactions: Transaction[]
): [string, Transaction[]][] {
  const map = new Map<string, Transaction[]>();
  for (const tx of transactions) {
    const key = formatDateShort(tx.date);
    const arr = map.get(key) ?? [];
    arr.push(tx);
    map.set(key, arr);
  }
  return Array.from(map.entries());
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
