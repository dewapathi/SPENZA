import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { useApp } from '@/context/app-context';
import { COLORS, SPACING, RADIUS, FONT_SIZE } from '@/constants/theme';
import { CATEGORIES, getCategoryById } from '@/constants/categories';
import { formatLKR, getMonthName } from '@/utils/format';
import { Transaction } from '@/types';

type Period = 'week' | 'month' | '3months';

export default function AnalyticsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = isDark ? COLORS.dark : COLORS.light;
  const { transactions } = useApp();
  const insets = useSafeAreaInsets();
  const [period, setPeriod] = useState<Period>('month');

  const now = new Date();

  const filtered = useMemo<Transaction[]>(() => {
    const cutoff = new Date();
    if (period === 'week') cutoff.setDate(now.getDate() - 7);
    else if (period === 'month') cutoff.setMonth(now.getMonth() - 1);
    else cutoff.setMonth(now.getMonth() - 3);
    return transactions.filter(t => new Date(t.date) >= cutoff);
  }, [transactions, period]);

  const totals = useMemo(() => {
    const income = filtered.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    return { income, expense, net: income - expense };
  }, [filtered]);

  const categoryBreakdown = useMemo(() => {
    const expenses = filtered.filter(t => t.type === 'expense');
    const total = expenses.reduce((s, t) => s + t.amount, 0);
    const map = new Map<string, number>();
    expenses.forEach(t => map.set(t.category, (map.get(t.category) ?? 0) + t.amount));
    return Array.from(map.entries())
      .map(([id, amount]) => ({
        category: getCategoryById(id),
        amount,
        pct: total > 0 ? (amount / total) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 8);
  }, [filtered]);

  const monthlyTrend = useMemo(() => {
    const months: { label: string; income: number; expense: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const m = d.getMonth();
      const y = d.getFullYear();
      const monthTxs = transactions.filter(t => {
        const td = new Date(t.date);
        return td.getMonth() === m && td.getFullYear() === y;
      });
      months.push({
        label: getMonthName(m).slice(0, 3),
        income: monthTxs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0),
        expense: monthTxs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
      });
    }
    return months;
  }, [transactions]);

  const maxBar = useMemo(
    () => Math.max(...monthlyTrend.flatMap(m => [m.income, m.expense]), 1),
    [monthlyTrend]
  );

  const savingsRate = totals.income > 0
    ? Math.max(0, Math.round(((totals.income - totals.expense) / totals.income) * 100))
    : 0;

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + SPACING.sm }]}>
        <Text style={[styles.title, { color: theme.text }]}>Analytics</Text>
        <View style={[styles.periodToggle, { backgroundColor: theme.card }]}>
          {(['week', 'month', '3months'] as Period[]).map(p => (
            <TouchableOpacity
              key={p}
              style={[
                styles.periodBtn,
                period === p && { backgroundColor: COLORS.primary },
              ]}
              onPress={() => setPeriod(p)}
            >
              <Text
                style={[
                  styles.periodText,
                  { color: period === p ? '#fff' : theme.textSecondary },
                ]}
              >
                {p === 'week' ? '7D' : p === 'month' ? '1M' : '3M'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 80 },
        ]}
      >
        {/* Summary Cards */}
        <View style={styles.summaryRow}>
          <LinearGradient
            colors={['rgba(16,185,129,0.15)', 'rgba(16,185,129,0.05)']}
            style={[styles.summaryCard, { borderColor: COLORS.income + '44' }]}
          >
            <Ionicons name="arrow-down" size={18} color={COLORS.income} />
            <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Income</Text>
            <Text style={[styles.summaryValue, { color: COLORS.income }]}>
              {formatLKR(totals.income)}
            </Text>
          </LinearGradient>

          <LinearGradient
            colors={['rgba(244,63,94,0.15)', 'rgba(244,63,94,0.05)']}
            style={[styles.summaryCard, { borderColor: COLORS.expense + '44' }]}
          >
            <Ionicons name="arrow-up" size={18} color={COLORS.expense} />
            <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Expense</Text>
            <Text style={[styles.summaryValue, { color: COLORS.expense }]}>
              {formatLKR(totals.expense)}
            </Text>
          </LinearGradient>

          <LinearGradient
            colors={['rgba(124,58,237,0.15)', 'rgba(124,58,237,0.05)']}
            style={[styles.summaryCard, { borderColor: COLORS.primary + '44' }]}
          >
            <Ionicons name="wallet-outline" size={18} color={COLORS.primary} />
            <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Saved</Text>
            <Text style={[styles.summaryValue, { color: COLORS.primary }]}>
              {savingsRate}%
            </Text>
          </LinearGradient>
        </View>

        {/* Monthly Bar Chart */}
        <View style={[styles.card, { backgroundColor: theme.card }]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>6-Month Overview</Text>
          <View style={styles.barChart}>
            {monthlyTrend.map((m, i) => (
              <View key={i} style={styles.barGroup}>
                <View style={styles.bars}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: Math.max(4, (m.income / maxBar) * 80),
                        backgroundColor: COLORS.income,
                        marginRight: 2,
                      },
                    ]}
                  />
                  <View
                    style={[
                      styles.bar,
                      {
                        height: Math.max(4, (m.expense / maxBar) * 80),
                        backgroundColor: COLORS.expense,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.barLabel, { color: theme.textSecondary }]}>{m.label}</Text>
              </View>
            ))}
          </View>
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: COLORS.income }]} />
              <Text style={[styles.legendText, { color: theme.textSecondary }]}>Income</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: COLORS.expense }]} />
              <Text style={[styles.legendText, { color: theme.textSecondary }]}>Expense</Text>
            </View>
          </View>
        </View>

        {/* Category Breakdown */}
        <View style={[styles.card, { backgroundColor: theme.card }]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Spending by Category</Text>
          {categoryBreakdown.length === 0 ? (
            <View style={styles.noData}>
              <Text style={[styles.noDataText, { color: theme.textSecondary }]}>
                No expense data for this period
              </Text>
            </View>
          ) : (
            categoryBreakdown.map(({ category, amount, pct }) => (
              <View key={category.id} style={styles.catRow}>
                <View style={[styles.catIcon, { backgroundColor: category.color + '22' }]}>
                  <Ionicons name={category.icon as any} size={16} color={category.color} />
                </View>
                <View style={styles.catMid}>
                  <View style={styles.catTop}>
                    <Text style={[styles.catName, { color: theme.text }]}>{category.name}</Text>
                    <Text style={[styles.catAmount, { color: theme.text }]}>
                      {formatLKR(amount)}
                    </Text>
                  </View>
                  <View style={[styles.progressBg, { backgroundColor: theme.border }]}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${pct}%`, backgroundColor: category.color },
                      ]}
                    />
                  </View>
                  <Text style={[styles.catPct, { color: theme.textSecondary }]}>
                    {pct.toFixed(1)}%
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>

        {/* Net Balance Insight */}
        <LinearGradient
          colors={
            totals.net >= 0
              ? ['rgba(16,185,129,0.15)', 'rgba(16,185,129,0.05)']
              : ['rgba(244,63,94,0.15)', 'rgba(244,63,94,0.05)']
          }
          style={[
            styles.insightCard,
            {
              borderColor: (totals.net >= 0 ? COLORS.income : COLORS.expense) + '44',
            },
          ]}
        >
          <Ionicons
            name={totals.net >= 0 ? 'trending-up' : 'trending-down'}
            size={24}
            color={totals.net >= 0 ? COLORS.income : COLORS.expense}
          />
          <View style={styles.insightText}>
            <Text style={[styles.insightTitle, { color: theme.text }]}>
              {totals.net >= 0 ? '🎉 Great job!' : '⚠️ Overspending'}
            </Text>
            <Text style={[styles.insightSub, { color: theme.textSecondary }]}>
              {totals.net >= 0
                ? `You saved ${formatLKR(totals.net)} this period`
                : `You spent ${formatLKR(Math.abs(totals.net))} more than earned`}
            </Text>
          </View>
        </LinearGradient>
      </ScrollView>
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
  periodToggle: {
    flexDirection: 'row',
    borderRadius: RADIUS.full,
    padding: 3,
    gap: 2,
  },
  periodBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  periodText: { fontSize: FONT_SIZE.sm, fontWeight: '700' },

  scroll: { paddingHorizontal: SPACING.md },
  summaryRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.md },
  summaryCard: {
    flex: 1,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    gap: 4,
  },
  summaryLabel: { fontSize: FONT_SIZE.xs, fontWeight: '500' },
  summaryValue: { fontSize: FONT_SIZE.md, fontWeight: '800' },

  card: {
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  cardTitle: { fontSize: FONT_SIZE.lg, fontWeight: '700', marginBottom: SPACING.md },

  barChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 100,
    gap: 4,
    marginBottom: SPACING.sm,
  },
  barGroup: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  bars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 4,
    flex: 1,
    justifyContent: 'center',
    width: '100%',
  },
  bar: { width: 8, borderRadius: 3 },
  barLabel: { fontSize: FONT_SIZE.xs, fontWeight: '600' },
  legend: { flexDirection: 'row', gap: SPACING.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: FONT_SIZE.xs },

  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  catIcon: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catMid: { flex: 1 },
  catTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  catName: { fontSize: FONT_SIZE.sm, fontWeight: '600' },
  catAmount: { fontSize: FONT_SIZE.sm, fontWeight: '700' },
  progressBg: { height: 6, borderRadius: 3, overflow: 'hidden', marginBottom: 2 },
  progressFill: { height: '100%', borderRadius: 3 },
  catPct: { fontSize: FONT_SIZE.xs },

  noData: { paddingVertical: SPACING.lg, alignItems: 'center' },
  noDataText: { fontSize: FONT_SIZE.sm },

  insightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  insightText: { flex: 1 },
  insightTitle: { fontSize: FONT_SIZE.md, fontWeight: '700', marginBottom: 2 },
  insightSub: { fontSize: FONT_SIZE.sm },
});
