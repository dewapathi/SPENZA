import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { Transaction, UserProfile } from '@/types';
import { StorageService } from '@/services/storage';
import { generateId } from '@/utils/format';

interface AppContextType {
  transactions: Transaction[];
  profile: UserProfile;
  loading: boolean;
  addTransaction: (tx: Omit<Transaction, 'id' | 'currency'>) => Promise<void>;
  updateTransaction: (tx: Transaction) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  updateProfile: (profile: UserProfile) => Promise<void>;
  refreshTransactions: () => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [profile, setProfile] = useState<UserProfile>({
    name: 'My Name',
    currency: 'LKR',
    theme: 'system',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [txs, prof] = await Promise.all([
        StorageService.getTransactions(),
        StorageService.getProfile(),
      ]);
      setTransactions(txs);
      setProfile(prof);
      setLoading(false);
    })();
  }, []);

  const refreshTransactions = useCallback(async () => {
    const txs = await StorageService.getTransactions();
    setTransactions(txs);
  }, []);

  const addTransaction = useCallback(
    async (tx: Omit<Transaction, 'id' | 'currency'>) => {
      const newTx: Transaction = { ...tx, id: generateId(), currency: 'LKR' };
      await StorageService.saveTransaction(newTx);
      setTransactions(prev => [newTx, ...prev]);
    },
    []
  );

  const updateTransaction = useCallback(async (tx: Transaction) => {
    await StorageService.updateTransaction(tx);
    setTransactions(prev => prev.map(t => (t.id === tx.id ? tx : t)));
  }, []);

  const deleteTransaction = useCallback(async (id: string) => {
    await StorageService.deleteTransaction(id);
    setTransactions(prev => prev.filter(t => t.id !== id));
  }, []);

  const updateProfile = useCallback(async (p: UserProfile) => {
    await StorageService.saveProfile(p);
    setProfile(p);
  }, []);

  return (
    <AppContext.Provider
      value={{
        transactions,
        profile,
        loading,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        updateProfile,
        refreshTransactions,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
