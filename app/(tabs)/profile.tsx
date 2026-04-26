import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { useApp } from '@/context/app-context';
import { COLORS, SPACING, RADIUS, FONT_SIZE } from '@/constants/theme';
import { formatLKR } from '@/utils/format';

export default function ProfileScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = isDark ? COLORS.dark : COLORS.light;
  const { profile, updateProfile, transactions, deleteTransaction } = useApp();
  const insets = useSafeAreaInsets();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(profile.name);

  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((s, t) => s + t.amount, 0);

  const handleSaveName = async () => {
    if (!name.trim()) return;
    await updateProfile({ ...profile, name: name.trim() });
    setIsEditing(false);
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all your transactions. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            for (const tx of transactions) {
              await deleteTransaction(tx.id);
            }
          },
        },
      ]
    );
  };

  const SettingRow = ({
    icon,
    label,
    value,
    color = COLORS.primary,
    onPress,
    rightElement,
  }: {
    icon: string;
    label: string;
    value?: string;
    color?: string;
    onPress?: () => void;
    rightElement?: React.ReactNode;
  }) => (
    <TouchableOpacity
      style={[styles.settingRow, { borderBottomColor: theme.border }]}
      onPress={onPress}
      disabled={!onPress && !rightElement}
      activeOpacity={0.7}
    >
      <View style={[styles.settingIcon, { backgroundColor: color + '22' }]}>
        <Ionicons name={icon as any} size={18} color={color} />
      </View>
      <Text style={[styles.settingLabel, { color: theme.text }]}>{label}</Text>
      <View style={styles.settingRight}>
        {value && (
          <Text style={[styles.settingValue, { color: theme.textSecondary }]}>{value}</Text>
        )}
        {rightElement}
        {onPress && (
          <Ionicons name="chevron-forward" size={16} color={theme.textMuted} />
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + SPACING.sm, paddingBottom: insets.bottom + 80 },
        ]}
      >
        {/* Header */}
        <Text style={[styles.pageTitle, { color: theme.text }]}>Profile</Text>

        {/* Avatar & Name */}
        <LinearGradient
          colors={['#7C3AED', '#4F46E5']}
          style={styles.profileCard}
        >
          <View style={styles.avatarWrap}>
            <Text style={styles.avatarText}>
              {profile.name.charAt(0).toUpperCase()}
            </Text>
          </View>

          {isEditing ? (
            <View style={styles.editRow}>
              <TextInput
                value={name}
                onChangeText={setName}
                style={styles.nameInput}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={handleSaveName}
              />
              <TouchableOpacity onPress={handleSaveName} style={styles.saveBtn}>
                <Ionicons name="checkmark" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              onPress={() => setIsEditing(true)}
              style={styles.nameRow}
            >
              <Text style={styles.profileName}>{profile.name}</Text>
              <Ionicons name="pencil" size={14} color="rgba(255,255,255,0.7)" />
            </TouchableOpacity>
          )}
          <Text style={styles.profileSub}>SPENZA User · LKR</Text>
        </LinearGradient>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: theme.card }]}>
            <Text style={[styles.statValue, { color: COLORS.income }]}>
              {formatLKR(totalIncome)}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
              Total Income
            </Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.card }]}>
            <Text style={[styles.statValue, { color: COLORS.expense }]}>
              {formatLKR(totalExpense)}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
              Total Spent
            </Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.card }]}>
            <Text style={[styles.statValue, { color: COLORS.primary }]}>
              {transactions.length}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
              Transactions
            </Text>
          </View>
        </View>

        {/* Settings */}
        <View style={[styles.section, { backgroundColor: theme.card }]}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            PREFERENCES
          </Text>
          <SettingRow icon="cash-outline" label="Currency" value="Sri Lankan Rupee (LKR)" color="#10B981" />
          <SettingRow icon="notifications-outline" label="Bill Reminders" color="#F59E0B" rightElement={<Switch value={false} trackColor={{ true: COLORS.primary }} />} />
          <SettingRow icon="moon-outline" label="Dark Mode" color="#7C3AED" value={isDark ? 'On' : 'Off'} />
        </View>

        <View style={[styles.section, { backgroundColor: theme.card }]}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            DATA
          </Text>
          <SettingRow
            icon="download-outline"
            label="Export Transactions"
            color="#4F46E5"
            onPress={() => Alert.alert('Coming Soon', 'Export to CSV will be available in the next update.')}
          />
          <SettingRow
            icon="phone-portrait-outline"
            label="SMS Auto-Import"
            color="#54A0FF"
            value="Android only"
            onPress={() => Alert.alert('SMS Import', 'Auto-import from Sri Lankan bank SMS messages will be available soon!')}
          />
          <SettingRow
            icon="trash-outline"
            label="Clear All Data"
            color={COLORS.expense}
            onPress={handleClearData}
          />
        </View>

        <View style={[styles.section, { backgroundColor: theme.card }]}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            ABOUT
          </Text>
          <SettingRow icon="information-circle-outline" label="Version" value="1.0.0" color="#94A3B8" />
          <SettingRow icon="star-outline" label="Rate SPENZA" color="#F59E0B" onPress={() => Alert.alert('Thank you!', 'Rating will be available when published on Play Store.')} />
          <SettingRow icon="heart-outline" label="Made with ❤️ for Sri Lanka" color={COLORS.expense} />
        </View>

        {/* Tagline */}
        <View style={styles.tagline}>
          <Text style={styles.taglineText}>SPENZA</Text>
          <Text style={[styles.taglineSub, { color: theme.textSecondary }]}>
            Smart Spending, Smarter Living
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: SPACING.md },
  pageTitle: { fontSize: FONT_SIZE.xxl, fontWeight: '800', marginBottom: SPACING.md },

  profileCard: {
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  avatarWrap: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  avatarText: { fontSize: FONT_SIZE.xxxl, fontWeight: '800', color: '#fff' },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  profileName: { fontSize: FONT_SIZE.xl, fontWeight: '700', color: '#fff' },
  profileSub: { fontSize: FONT_SIZE.sm, color: 'rgba(255,255,255,0.65)', marginTop: 4 },
  editRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  nameInput: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    color: '#fff',
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    fontSize: FONT_SIZE.lg,
    minWidth: 140,
  },
  saveBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  statsRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.md },
  statCard: { flex: 1, borderRadius: RADIUS.xl, padding: SPACING.md, alignItems: 'center' },
  statValue: { fontSize: FONT_SIZE.md, fontWeight: '800', marginBottom: 4 },
  statLabel: { fontSize: FONT_SIZE.xs, textAlign: 'center' },

  section: {
    borderRadius: RADIUS.xl,
    marginBottom: SPACING.md,
    overflow: 'hidden',
  },
  sectionTitle: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '700',
    letterSpacing: 1,
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: SPACING.sm,
  },
  settingIcon: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingLabel: { flex: 1, fontSize: FONT_SIZE.md, fontWeight: '500' },
  settingRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  settingValue: { fontSize: FONT_SIZE.sm },

  tagline: { alignItems: 'center', paddingVertical: SPACING.xl },
  taglineText: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '900',
    color: COLORS.primary,
    letterSpacing: 2,
  },
  taglineSub: { fontSize: FONT_SIZE.sm, marginTop: 4 },
});
