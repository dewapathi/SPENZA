import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { useApp } from '@/context/app-context';
import { COLORS, SPACING, RADIUS, FONT_SIZE } from '@/constants/theme';
import { getExpenseCategories, getIncomeCategories } from '@/constants/categories';
import { TransactionType } from '@/types';

const NUMPAD = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['.', '0', '⌫'],
];

export default function AddTransactionScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = isDark ? COLORS.dark : COLORS.light;
  const { addTransaction, updateTransaction, transactions } = useApp();
  const insets = useSafeAreaInsets();

  const params = useLocalSearchParams<{
    type?: string;
    id?: string;
  }>();

  // Edit mode: find existing transaction by id
  const existing = params.id
    ? transactions.find(t => t.id === params.id)
    : undefined;
  const isEditMode = !!existing;

  const [type, setType] = useState<TransactionType>(
    (existing?.type ?? params.type ?? 'expense') as TransactionType
  );
  const [amount, setAmount] = useState(existing ? String(existing.amount) : '');
  const [category, setCategory] = useState(existing?.category ?? '');
  const [note, setNote] = useState(existing?.note ?? '');
  const [saving, setSaving] = useState(false);

  const categories = type === 'income' ? getIncomeCategories() : getExpenseCategories();

  const handleNumpad = (key: string) => {
    if (key === '⌫') {
      setAmount(prev => prev.slice(0, -1));
      return;
    }
    if (key === '.' && amount.includes('.')) return;
    if (amount === '0' && key !== '.') {
      setAmount(key);
      return;
    }
    const parts = amount.split('.');
    if (parts[1]?.length >= 2) return;
    if (amount.replace('.', '').length >= 10) return;
    setAmount(prev => prev + key);
  };

  const handleSave = async () => {
    const num = parseFloat(amount);
    if (!amount || isNaN(num) || num <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount greater than 0.');
      return;
    }
    if (!category) {
      Alert.alert('Select Category', 'Please select a category.');
      return;
    }

    setSaving(true);
    try {
      if (isEditMode && existing) {
        await updateTransaction({
          ...existing,
          type,
          amount: num,
          category,
          note: note.trim(),
        });
      } else {
        await addTransaction({
          type,
          amount: num,
          category,
          note: note.trim(),
          date: new Date().toISOString(),
          source: 'manual',
        });
      }
      router.back();
    } finally {
      setSaving(false);
    }
  };

  const isIncome = type === 'income';
  const accentColor = isIncome ? COLORS.income : COLORS.expense;
  const gradientColors: [string, string] = isIncome
    ? ['#10B981', '#059669']
    : ['#F43F5E', '#DC2626'];

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      {/* Drag Handle */}
      <View style={[styles.handle, { backgroundColor: theme.border }]} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <Ionicons name="close" size={22} color={theme.textSecondary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>
          {isEditMode ? 'Edit Transaction' : 'Add Transaction'}
        </Text>
        <TouchableOpacity
          onPress={handleSave}
          disabled={saving}
          style={[styles.saveBtn, { backgroundColor: accentColor }]}
        >
          <Text style={styles.saveBtnText}>{saving ? '...' : 'Save'}</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.scroll,
            { paddingBottom: insets.bottom + SPACING.lg },
          ]}
        >
          {/* Type Toggle */}
          <View style={[styles.typeToggle, { backgroundColor: theme.card }]}>
            <TouchableOpacity
              style={[styles.typeBtn, !isIncome && { backgroundColor: COLORS.expense }]}
              onPress={() => { setType('expense'); setCategory(''); }}
            >
              <Ionicons name="arrow-up" size={16} color={!isIncome ? '#fff' : theme.textSecondary} />
              <Text style={[styles.typeBtnText, { color: !isIncome ? '#fff' : theme.textSecondary }]}>
                Expense
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.typeBtn, isIncome && { backgroundColor: COLORS.income }]}
              onPress={() => { setType('income'); setCategory(''); }}
            >
              <Ionicons name="arrow-down" size={16} color={isIncome ? '#fff' : theme.textSecondary} />
              <Text style={[styles.typeBtnText, { color: isIncome ? '#fff' : theme.textSecondary }]}>
                Income
              </Text>
            </TouchableOpacity>
          </View>

          {/* Amount Display */}
          <LinearGradient colors={gradientColors} style={styles.amountCard}>
            <Text style={styles.amountPrefix}>LKR</Text>
            <Text style={styles.amountDisplay}>{amount || '0.00'}</Text>
            <Text style={styles.amountHint}>
              {isEditMode ? 'Edit amount below' : 'Tap numbers below to enter'}
            </Text>
          </LinearGradient>

          {/* Numpad */}
          <View style={[styles.numpad, { backgroundColor: theme.card }]}>
            {NUMPAD.map((row, ri) => (
              <View key={ri} style={styles.numrow}>
                {row.map(key => (
                  <TouchableOpacity
                    key={key}
                    style={[
                      styles.numkey,
                      key === '⌫' && { backgroundColor: accentColor + '22' },
                      { borderColor: theme.border },
                    ]}
                    onPress={() => handleNumpad(key)}
                    activeOpacity={0.6}
                  >
                    {key === '⌫' ? (
                      <Ionicons name="backspace-outline" size={20} color={accentColor} />
                    ) : (
                      <Text style={[styles.numkeyText, { color: theme.text }]}>{key}</Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            ))}
          </View>

          {/* Category Picker */}
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>CATEGORY</Text>
          <View style={styles.catGrid}>
            {categories.map(cat => (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.catBtn,
                  { backgroundColor: theme.card },
                  category === cat.id && {
                    backgroundColor: cat.color + '33',
                    borderColor: cat.color,
                    borderWidth: 1.5,
                  },
                ]}
                onPress={() => setCategory(cat.id)}
                activeOpacity={0.7}
              >
                <View style={[styles.catIcon, { backgroundColor: cat.color + (category === cat.id ? '44' : '22') }]}>
                  <Ionicons name={cat.icon as any} size={18} color={cat.color} />
                </View>
                <Text
                  style={[
                    styles.catLabel,
                    {
                      color: category === cat.id ? cat.color : theme.textSecondary,
                      fontWeight: category === cat.id ? '700' : '500',
                    },
                  ]}
                  numberOfLines={1}
                >
                  {cat.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Note */}
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>NOTE (OPTIONAL)</Text>
          <View style={[styles.noteWrap, { backgroundColor: theme.card }]}>
            <Ionicons name="create-outline" size={18} color={theme.textSecondary} />
            <TextInput
              placeholder="Add a note..."
              placeholderTextColor={theme.textSecondary}
              value={note}
              onChangeText={setNote}
              style={[styles.noteInput, { color: theme.text }]}
              returnKeyType="done"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: SPACING.sm },
  flex: { flex: 1 },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: SPACING.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.md,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: FONT_SIZE.lg, fontWeight: '700' },
  saveBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
  },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: FONT_SIZE.sm },

  scroll: { paddingHorizontal: SPACING.md },

  typeToggle: {
    flexDirection: 'row',
    borderRadius: RADIUS.xl,
    padding: 4,
    marginBottom: SPACING.md,
    gap: 4,
  },
  typeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.lg,
    gap: 6,
  },
  typeBtnText: { fontSize: FONT_SIZE.md, fontWeight: '700' },

  amountCard: {
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  amountPrefix: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    letterSpacing: 1,
  },
  amountDisplay: {
    color: '#fff',
    fontSize: FONT_SIZE.display,
    fontWeight: '800',
    letterSpacing: -2,
    marginVertical: 4,
  },
  amountHint: { color: 'rgba(255,255,255,0.55)', fontSize: FONT_SIZE.xs },

  numpad: {
    borderRadius: RADIUS.xl,
    padding: SPACING.sm,
    marginBottom: SPACING.md,
    gap: 4,
  },
  numrow: { flexDirection: 'row', gap: 4 },
  numkey: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  numkeyText: { fontSize: FONT_SIZE.xl, fontWeight: '600' },

  sectionLabel: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: SPACING.sm,
    marginTop: SPACING.sm,
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  catBtn: {
    width: '30%',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    gap: SPACING.xs,
  },
  catIcon: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catLabel: { fontSize: FONT_SIZE.xs, textAlign: 'center' },

  noteWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  noteInput: { flex: 1, fontSize: FONT_SIZE.md, paddingVertical: 0 },
});
