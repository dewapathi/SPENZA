import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { useApp } from '@/context/app-context';
import { COLORS, SPACING, RADIUS, FONT_SIZE } from '@/constants/theme';
import { getCategoryById } from '@/constants/categories';
import { formatLKR, formatDate, groupTransactionsByDate } from '@/utils/format';
import { Transaction } from '@/types';

type FilterType = 'all' | 'income' | 'expense';

export default function TransactionsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = isDark ? COLORS.dark : COLORS.light;
  const { transactions, deleteTransaction } = useApp();
  const insets = useSafeAreaInsets();

  const [filter, setFilter] = useState<FilterType>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    let result = transactions;
    if (filter !== 'all') result = result.filter(t => t.type === filter);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(t => {
        const cat = getCategoryById(t.category);
        return (
          cat.name.toLowerCase().includes(q) ||
          t.note.toLowerCase().includes(q) ||
          t.amount.toString().includes(q)
        );
      });
    }
    return result;
  }, [transactions, filter, search]);

  const grouped = useMemo(() => groupTransactionsByDate(filtered), [filtered]);

  const handleDelete = (tx: Transaction) => {
    Alert.alert('Delete Transaction', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteTransaction(tx.id),
      },
    ]);
  };

  const renderTransaction = (tx: Transaction) => {
    const cat = getCategoryById(tx.category);
    return (
      <TouchableOpacity
        key={tx.id}
        style={[styles.txRow, { backgroundColor: theme.card }]}
        onPress={() => router.push({ pathname: '/add-transaction', params: { id: tx.id } })}
        onLongPress={() => handleDelete(tx)}
        activeOpacity={0.7}
      >
        <View style={[styles.txIcon, { backgroundColor: cat.color + '22' }]}>
          <Ionicons name={cat.icon as any} size={20} color={cat.color} />
        </View>
        <View style={styles.txMid}>
          <Text style={[styles.txName, { color: theme.text }]}>{cat.name}</Text>
          <Text style={[styles.txNote, { color: theme.textSecondary }]} numberOfLines={1}>
            {tx.note || formatDate(tx.date)}
          </Text>
        </View>
        <View style={styles.txRight}>
          <Text
            style={[
              styles.txAmount,
              { color: tx.type === 'income' ? COLORS.income : COLORS.expense },
            ]}
          >
            {tx.type === 'income' ? '+' : '-'}{formatLKR(tx.amount)}
          </Text>
          <Text style={[styles.txSource, { color: theme.textMuted }]}>
            {tx.source === 'sms' ? '📱 SMS' : '✍️ Manual'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          { paddingTop: insets.top + SPACING.sm, backgroundColor: theme.bg },
        ]}
      >
        <Text style={[styles.title, { color: theme.text }]}>Transactions</Text>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: COLORS.primary }]}
          onPress={() => router.push('/add-transaction')}
        >
          <Ionicons name="add" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={[styles.searchWrap, { backgroundColor: theme.card }]}>
        <Ionicons name="search-outline" size={18} color={theme.textSecondary} />
        <TextInput
          placeholder="Search transactions..."
          placeholderTextColor={theme.textSecondary}
          value={search}
          onChangeText={setSearch}
          style={[styles.searchInput, { color: theme.text }]}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={theme.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Filter Tabs */}
      <View style={[styles.filterRow, { backgroundColor: theme.card }]}>
        {(['all', 'income', 'expense'] as FilterType[]).map(f => (
          <TouchableOpacity
            key={f}
            style={[
              styles.filterBtn,
              filter === f && styles.filterBtnActive,
              filter === f && {
                backgroundColor:
                  f === 'income'
                    ? COLORS.income + '22'
                    : f === 'expense'
                    ? COLORS.expense + '22'
                    : COLORS.primary + '22',
              },
            ]}
            onPress={() => setFilter(f)}
          >
            <Text
              style={[
                styles.filterText,
                {
                  color:
                    filter === f
                      ? f === 'income'
                        ? COLORS.income
                        : f === 'expense'
                        ? COLORS.expense
                        : COLORS.primary
                      : theme.textSecondary,
                },
              ]}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* List */}
      {filtered.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>🔍</Text>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>
            No transactions found
          </Text>
          <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
            {search ? 'Try a different search term' : 'Add a transaction to get started'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={grouped}
          keyExtractor={([date]) => date}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + 80 },
          ]}
          showsVerticalScrollIndicator={false}
          renderItem={({ item: [date, txs] }) => (
            <View style={styles.group}>
              <View style={styles.groupHeader}>
                <Text style={[styles.groupDate, { color: theme.textSecondary }]}>
                  {date}
                </Text>
                <Text style={[styles.groupTotal, { color: theme.textSecondary }]}>
                  {txs.reduce(
                    (s, t) => s + (t.type === 'income' ? t.amount : -t.amount),
                    0
                  ) >= 0
                    ? '+'
                    : ''}
                  {formatLKR(
                    Math.abs(
                      txs.reduce(
                        (s, t) => s + (t.type === 'income' ? t.amount : -t.amount),
                        0
                      )
                    )
                  )}
                </Text>
              </View>
              <View style={[styles.groupCard, { borderColor: theme.border }]}>
                {txs.map((tx, i) => (
                  <View key={tx.id}>
                    {renderTransaction(tx)}
                    {i < txs.length - 1 && (
                      <View
                        style={[styles.divider, { backgroundColor: theme.border }]}
                      />
                    )}
                  </View>
                ))}
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.md,
  },
  title: { fontSize: FONT_SIZE.xxl, fontWeight: '800' },
  addBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },

  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    gap: SPACING.sm,
  },
  searchInput: { flex: 1, fontSize: FONT_SIZE.md, paddingVertical: 0 },

  filterRow: {
    flexDirection: 'row',
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    borderRadius: RADIUS.lg,
    padding: 4,
    gap: 4,
  },
  filterBtn: {
    flex: 1,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  filterBtnActive: {},
  filterText: { fontSize: FONT_SIZE.sm, fontWeight: '600' },

  listContent: { paddingHorizontal: SPACING.md },
  group: { marginBottom: SPACING.md },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
    paddingHorizontal: 4,
  },
  groupDate: { fontSize: FONT_SIZE.sm, fontWeight: '600' },
  groupTotal: { fontSize: FONT_SIZE.sm, fontWeight: '600' },
  groupCard: { borderRadius: RADIUS.xl, overflow: 'hidden', borderWidth: 1 },

  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  txIcon: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txMid: { flex: 1 },
  txName: { fontSize: FONT_SIZE.md, fontWeight: '600', marginBottom: 2 },
  txNote: { fontSize: FONT_SIZE.sm },
  txRight: { alignItems: 'flex-end' },
  txAmount: { fontSize: FONT_SIZE.md, fontWeight: '700' },
  txSource: { fontSize: FONT_SIZE.xs, marginTop: 2 },
  divider: { height: 1, marginLeft: 72 },

  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xxl },
  emptyEmoji: { fontSize: 48, marginBottom: SPACING.md },
  emptyTitle: { fontSize: FONT_SIZE.lg, fontWeight: '700', marginBottom: 6 },
  emptySubtitle: { fontSize: FONT_SIZE.sm, textAlign: 'center' },
});
