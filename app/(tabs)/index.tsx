import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { useApp } from '@/context/app-context';
import { COLORS, SPACING, RADIUS, FONT_SIZE } from '@/constants/theme';
import { getCategoryById } from '@/constants/categories';
import { formatLKR, formatDateShort, getMonthName } from '@/utils/format';

export default function DashboardScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = isDark ? COLORS.dark : COLORS.light;
  const { transactions, profile } = useApp();
  const insets = useSafeAreaInsets();

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const stats = useMemo(() => {
    const all = transactions;
    const monthly = all.filter(tx => {
      const d = new Date(tx.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    const totalIncome = all
      .filter(t => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0);
    const totalExpense = all
      .filter(t => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);
    const monthlyIncome = monthly
      .filter(t => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0);
    const monthlyExpense = monthly
      .filter(t => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);

    return {
      balance: totalIncome - totalExpense,
      monthlyIncome,
      monthlyExpense,
    };
  }, [transactions, currentMonth, currentYear]);

  const recentTransactions = transactions.slice(0, 6);

  const greeting = () => {
    const h = now.getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + SPACING.md },
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: theme.textSecondary }]}>
              {greeting()},
            </Text>
            <Text style={[styles.userName, { color: theme.text }]}>
              {profile.name} 👋
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.avatar, { backgroundColor: COLORS.primary + '22' }]}
            onPress={() => router.push('/(tabs)/profile')}
          >
            <Text style={[styles.avatarText, { color: COLORS.primary }]}>
              {profile.name.charAt(0).toUpperCase()}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Balance Card */}
        <LinearGradient
          colors={['#7C3AED', '#4F46E5']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.balanceCard}
        >
          <View style={styles.balanceCardOverlay}>
            <Text style={styles.balanceLabel}>Total Balance</Text>
            <Text style={styles.balanceAmount}>{formatLKR(stats.balance)}</Text>
            <Text style={styles.balancePeriod}>
              {getMonthName(currentMonth)} {currentYear}
            </Text>

            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <View style={[styles.statIcon, { backgroundColor: 'rgba(16,185,129,0.25)' }]}>
                  <Ionicons name="arrow-down" size={14} color="#10B981" />
                </View>
                <View>
                  <Text style={styles.statLabel}>Income</Text>
                  <Text style={styles.statValue}>
                    {formatLKR(stats.monthlyIncome)}
                  </Text>
                </View>
              </View>

              <View style={styles.statDivider} />

              <View style={styles.statItem}>
                <View style={[styles.statIcon, { backgroundColor: 'rgba(244,63,94,0.25)' }]}>
                  <Ionicons name="arrow-up" size={14} color="#F43F5E" />
                </View>
                <View>
                  <Text style={styles.statLabel}>Expense</Text>
                  <Text style={styles.statValue}>
                    {formatLKR(stats.monthlyExpense)}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </LinearGradient>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: 'rgba(16,185,129,0.12)' }]}
            activeOpacity={0.7}
            onPress={() =>
              router.push({ pathname: '/add-transaction', params: { type: 'income' } })
            }
          >
            <View style={[styles.actionIcon, { backgroundColor: COLORS.income }]}>
              <Ionicons name="add" size={20} color="#fff" />
            </View>
            <Text style={[styles.actionLabel, { color: COLORS.income }]}>Income</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: 'rgba(244,63,94,0.12)' }]}
            activeOpacity={0.7}
            onPress={() =>
              router.push({ pathname: '/add-transaction', params: { type: 'expense' } })
            }
          >
            <View style={[styles.actionIcon, { backgroundColor: COLORS.expense }]}>
              <Ionicons name="remove" size={20} color="#fff" />
            </View>
            <Text style={[styles.actionLabel, { color: COLORS.expense }]}>Expense</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: 'rgba(124,58,237,0.12)' }]}
            activeOpacity={0.7}
            onPress={() => router.push('/(tabs)/analytics')}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#7C3AED' }]}>
              <Ionicons name="bar-chart" size={18} color="#fff" />
            </View>
            <Text style={[styles.actionLabel, { color: '#7C3AED' }]}>Analytics</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: 'rgba(245,158,11,0.12)' }]}
            activeOpacity={0.7}
          >
            <View style={[styles.actionIcon, { backgroundColor: COLORS.warning }]}>
              <Ionicons name="chatbubbles-outline" size={18} color="#fff" />
            </View>
            <Text style={[styles.actionLabel, { color: COLORS.warning }]}>SMS</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Transactions */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Recent Transactions
          </Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/transactions')}>
            <Text style={[styles.seeAll, { color: COLORS.primary }]}>See all</Text>
          </TouchableOpacity>
        </View>

        {recentTransactions.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: theme.card }]}>
            <Text style={styles.emptyEmoji}>💸</Text>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              No transactions yet
            </Text>
            <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
              Tap + to add your first transaction
            </Text>
          </View>
        ) : (
          <View style={[styles.txList, { backgroundColor: theme.card }]}>
            {recentTransactions.map((tx, i) => {
              const cat = getCategoryById(tx.category);
              const isLast = i === recentTransactions.length - 1;
              return (
                <View key={tx.id}>
                  <View style={styles.txRow}>
                    <View
                      style={[
                        styles.txIconWrap,
                        { backgroundColor: cat.color + '22' },
                      ]}
                    >
                      <Ionicons
                        name={cat.icon as any}
                        size={20}
                        color={cat.color}
                      />
                    </View>
                    <View style={styles.txMid}>
                      <Text style={[styles.txName, { color: theme.text }]}>
                        {cat.name}
                      </Text>
                      <Text
                        style={[styles.txNote, { color: theme.textSecondary }]}
                        numberOfLines={1}
                      >
                        {tx.note || formatDateShort(tx.date)}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.txAmount,
                        {
                          color:
                            tx.type === 'income' ? COLORS.income : COLORS.expense,
                        },
                      ]}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatLKR(tx.amount)}
                    </Text>
                  </View>
                  {!isLast && (
                    <View
                      style={[styles.txDivider, { backgroundColor: theme.border }]}
                    />
                  )}
                </View>
              );
            })}
          </View>
        )}

        <View style={{ height: SPACING.xxl }} />
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        style={[styles.fab, { bottom: insets.bottom + 70 }]}
        activeOpacity={0.85}
        onPress={() => router.push('/add-transaction')}
      >
        <LinearGradient
          colors={['#7C3AED', '#4F46E5']}
          style={styles.fabInner}
        >
          <Ionicons name="add" size={30} color="#fff" />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: SPACING.md },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  greeting: { fontSize: FONT_SIZE.sm, fontWeight: '500' },
  userName: { fontSize: FONT_SIZE.xl, fontWeight: '700', marginTop: 2 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: FONT_SIZE.lg, fontWeight: '700' },

  balanceCard: {
    borderRadius: RADIUS.xl,
    marginBottom: SPACING.lg,
    overflow: 'hidden',
  },
  balanceCardOverlay: { padding: SPACING.lg + 4 },
  balanceLabel: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: FONT_SIZE.sm,
    fontWeight: '500',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  balanceAmount: {
    color: '#fff',
    fontSize: FONT_SIZE.display,
    fontWeight: '800',
    marginTop: SPACING.xs,
    letterSpacing: -1,
  },
  balancePeriod: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: FONT_SIZE.sm,
    marginTop: 4,
    marginBottom: SPACING.lg,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
  },
  statItem: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  statIcon: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statLabel: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: FONT_SIZE.xs,
    marginBottom: 2,
  },
  statValue: { color: '#fff', fontSize: FONT_SIZE.md, fontWeight: '700' },
  statDivider: {
    width: 1,
    height: 36,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginHorizontal: SPACING.sm,
  },

  quickActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  actionBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  actionLabel: { fontSize: FONT_SIZE.xs, fontWeight: '600' },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  sectionTitle: { fontSize: FONT_SIZE.lg, fontWeight: '700' },
  seeAll: { fontSize: FONT_SIZE.sm, fontWeight: '600' },

  emptyCard: {
    borderRadius: RADIUS.xl,
    padding: SPACING.xxl,
    alignItems: 'center',
  },
  emptyEmoji: { fontSize: 40, marginBottom: SPACING.sm },
  emptyTitle: { fontSize: FONT_SIZE.lg, fontWeight: '700', marginBottom: 6 },
  emptySubtitle: { fontSize: FONT_SIZE.sm, textAlign: 'center' },

  txList: { borderRadius: RADIUS.xl, overflow: 'hidden' },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  txIconWrap: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txMid: { flex: 1 },
  txName: { fontSize: FONT_SIZE.md, fontWeight: '600', marginBottom: 2 },
  txNote: { fontSize: FONT_SIZE.sm },
  txAmount: { fontSize: FONT_SIZE.md, fontWeight: '700' },
  txDivider: { height: 1, marginLeft: 72 },

  fab: {
    position: 'absolute',
    right: SPACING.lg,
    borderRadius: RADIUS.full,
    elevation: 6,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  fabInner: {
    width: 58,
    height: 58,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
