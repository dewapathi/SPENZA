import AsyncStorage from '@react-native-async-storage/async-storage';
import { Transaction, UserProfile } from '@/types';

const KEYS = {
  TRANSACTIONS: 'spenza_transactions',
  PROFILE: 'spenza_profile',
};

const DEFAULT_PROFILE: UserProfile = {
  name: 'My Name',
  currency: 'LKR',
  theme: 'system',
};

export const StorageService = {
  async getTransactions(): Promise<Transaction[]> {
    const data = await AsyncStorage.getItem(KEYS.TRANSACTIONS);
    return data ? JSON.parse(data) : [];
  },

  async saveTransaction(tx: Transaction): Promise<void> {
    const existing = await this.getTransactions();
    await AsyncStorage.setItem(
      KEYS.TRANSACTIONS,
      JSON.stringify([tx, ...existing])
    );
  },

  async updateTransaction(updated: Transaction): Promise<void> {
    const existing = await this.getTransactions();
    await AsyncStorage.setItem(
      KEYS.TRANSACTIONS,
      JSON.stringify(existing.map(t => (t.id === updated.id ? updated : t)))
    );
  },

  async deleteTransaction(id: string): Promise<void> {
    const existing = await this.getTransactions();
    await AsyncStorage.setItem(
      KEYS.TRANSACTIONS,
      JSON.stringify(existing.filter(t => t.id !== id))
    );
  },

  async getProfile(): Promise<UserProfile> {
    const data = await AsyncStorage.getItem(KEYS.PROFILE);
    return data ? JSON.parse(data) : DEFAULT_PROFILE;
  },

  async saveProfile(profile: UserProfile): Promise<void> {
    await AsyncStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
  },
};
