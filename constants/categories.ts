import { Category } from '@/types';

export const CATEGORIES: Category[] = [
  { id: 'food', name: 'Food & Dining', icon: 'restaurant-outline', color: '#FF6B6B', type: 'expense' },
  { id: 'transport', name: 'Transport', icon: 'bus-outline', color: '#4ECDC4', type: 'expense' },
  { id: 'shopping', name: 'Shopping', icon: 'bag-outline', color: '#45B7D1', type: 'expense' },
  { id: 'bills', name: 'Bills & Utilities', icon: 'flash-outline', color: '#96CEB4', type: 'expense' },
  { id: 'health', name: 'Health', icon: 'medkit-outline', color: '#FF6B9D', type: 'expense' },
  { id: 'education', name: 'Education', icon: 'school-outline', color: '#C3A6FF', type: 'expense' },
  { id: 'entertainment', name: 'Entertainment', icon: 'game-controller-outline', color: '#FFD93D', type: 'expense' },
  { id: 'fuel', name: 'Fuel', icon: 'car-outline', color: '#6BCB77', type: 'expense' },
  { id: 'groceries', name: 'Groceries', icon: 'cart-outline', color: '#FF9F43', type: 'expense' },
  { id: 'telecom', name: 'Telecom', icon: 'phone-portrait-outline', color: '#54A0FF', type: 'expense' },
  { id: 'rent', name: 'Rent / Housing', icon: 'home-outline', color: '#A29BFE', type: 'expense' },
  { id: 'salary', name: 'Salary', icon: 'cash-outline', color: '#10B981', type: 'income' },
  { id: 'freelance', name: 'Freelance', icon: 'laptop-outline', color: '#059669', type: 'income' },
  { id: 'interest', name: 'Bank Interest', icon: 'business-outline', color: '#34D399', type: 'income' },
  { id: 'investment', name: 'Investment', icon: 'trending-up-outline', color: '#6EE7B7', type: 'income' },
  { id: 'transfer', name: 'Transfer', icon: 'swap-horizontal-outline', color: '#94A3B8', type: 'both' },
  { id: 'other', name: 'Other', icon: 'ellipsis-horizontal-outline', color: '#64748B', type: 'both' },
];

export const getCategoryById = (id: string): Category =>
  CATEGORIES.find(c => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];

export const getExpenseCategories = () =>
  CATEGORIES.filter(c => c.type === 'expense' || c.type === 'both');

export const getIncomeCategories = () =>
  CATEGORIES.filter(c => c.type === 'income' || c.type === 'both');
