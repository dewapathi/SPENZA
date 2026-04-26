export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: string;
  note: string;
  date: string;
  source: 'manual' | 'sms';
  currency: 'LKR';
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: TransactionType | 'both';
}

export interface UserProfile {
  name: string;
  currency: 'LKR';
  theme: 'dark' | 'light' | 'system';
}
