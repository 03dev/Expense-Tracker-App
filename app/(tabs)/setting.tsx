import { useAuth } from '@/hooks/AuthContext';
import { useBudget } from '@/hooks/useBudget';
import { useCategories } from '@/hooks/useCategories';
import { usePaymentMethods } from '@/hooks/usePaymentMethods';
import api from '@/services/api';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const BG = '#111111';
const CARD = '#1C1C1E';
const BORDER = '#2C2C2E';
const ORANGE = '#F97316';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

function MenuRow({
  icon,
  title,
  sub,
  onPress,
}: {
  icon: IoniconsName;
  title: string;
  sub?: string;
  onPress?: () => void;
}) {
  const Wrapper = onPress ? TouchableOpacity : View;
  return (
    <Wrapper style={styles.menuCard} activeOpacity={0.7} onPress={onPress}>
      <View style={styles.iconBox}>
        <Ionicons name={icon} size={17} color="#fff" />
      </View>
      <View style={styles.menuBody}>
        <Text style={styles.menuTitle}>{title}</Text>
        {sub ? <Text style={styles.menuSub}>{sub}</Text> : null}
      </View>
    </Wrapper>
  );
}

function ToggleRow({
  icon,
  title,
  sub,
  value,
  onToggle,
  loading,
}: {
  icon: IoniconsName;
  title: string;
  sub?: string;
  value: boolean;
  onToggle: (v: boolean) => void;
  loading: boolean;
}) {
  return (
    <View style={styles.menuCard}>
      <View style={styles.iconBox}>
        <Ionicons name={icon} size={17} color="#fff" />
      </View>
      <View style={styles.menuBody}>
        <Text style={styles.menuTitle}>{title}</Text>
        {sub ? <Text style={styles.menuSub}>{sub}</Text> : null}
      </View>
      {loading ? (
        <ActivityIndicator size="small" color={ORANGE} />
      ) : (
        <Switch
          value={value}
          onValueChange={onToggle}
          trackColor={{ false: '#3a3a3a', true: ORANGE }}
          thumbColor="#fff"
          ios_backgroundColor="#3a3a3a"
        />
      )}
    </View>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const { logout, user, updateUser } = useAuth();
  const { categories } = useCategories();
  const { budgets } = useBudget();
  const { paymentMethods } = usePaymentMethods();
  const avatarUri = user?.avatarUrl ?? user?.profilePhotoUrl;

  const [twoFactorEnabled, setTwoFactorEnabled] = useState(user?.isTwoFactorEnabled ?? false);

  useEffect(() => {
    setTwoFactorEnabled(user?.isTwoFactorEnabled ?? false);
  }, [user?.isTwoFactorEnabled]);
  const [twoFactorLoading, setTwoFactorLoading] = useState(false);

  const handleTwoFactorToggle = async (value: boolean) => {
    setTwoFactorLoading(true);
    try {
      await api.patch('/auth/two-factor', { enabled: value });
      setTwoFactorEnabled(value);
      await updateUser({ ...user!, isTwoFactorEnabled: value });
    } catch {
      Alert.alert('Error', 'Could not update two-factor authentication. Please try again.');
    } finally {
      setTwoFactorLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageTitle}>Settings</Text>

        {/* ── Profile card ── */}
        <View style={styles.profileCard}>
          <View style={styles.profileText}>
            <Text style={styles.profileName}>{user?.name ?? 'User'}</Text>
            <Text style={styles.profileEmail}>{user?.email ?? 'user@example.com'}</Text>
          </View>
          <View style={styles.avatarRing}>
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={styles.avatarImg} />
            ) : (
              <Ionicons name="person" size={28} color="#888" />
            )}
          </View>
        </View>

        {/* ── Menu rows ── */}
        <MenuRow
          icon="person-outline"
          title="Identify Lab"
          sub={`${user?.name ?? 'Name'} | Member`}
          onPress={() => router.push('/settings/update-profile')}
        />
        <MenuRow
          icon="key-outline"
          title="Change password"
          onPress={() => router.push('/settings/change-password')}
        />
        <ToggleRow
          icon="shield-checkmark-outline"
          title="Two-Factor Authentication"
          sub={twoFactorEnabled ? 'Enabled' : 'Disabled'}
          value={twoFactorEnabled}
          onToggle={handleTwoFactorToggle}
          loading={twoFactorLoading}
        />
        <MenuRow
          icon="shapes-outline"
          title="Categories"
          sub={`${categories.length} DEFINED`}
          onPress={() => router.push('/settings/categories')}
        />
        <MenuRow
          icon="bookmark-outline"
          title="Budgets"
          sub={`${budgets.length} DEFINED`}
          onPress={() => router.push('/settings/budgets')}
        />
        <MenuRow
          icon="card-outline"
          title="Payment Methods"
          sub={`${paymentMethods.length} DEFINED`}
          onPress={() => router.push('/settings/payment-methods')}
        />
        <MenuRow
          icon="time-outline"
          title="Budget History"
          onPress={() => router.push('/settings/budget-history')}
        />
      </ScrollView>

      {/* ── Logout button ── */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.logoutBtn} onPress={logout} activeOpacity={0.85}>
          <Text style={styles.logoutText}>Log out</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 20 },

  pageTitle: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 24,
  },

  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CARD,
    borderRadius: 20,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: BORDER,
  },
  profileText: { flex: 1 },
  profileName: { color: '#fff', fontSize: 20, fontWeight: '700' },
  profileEmail: { color: '#888', fontSize: 13, marginTop: 4 },
  avatarRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#2a2a2a',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: ORANGE,
  },
  avatarImg: { width: '100%', height: '100%' },

  menuCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CARD,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: BORDER,
    gap: 14,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#2a2a2a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuBody: { flex: 1 },
  menuTitle: { color: '#fff', fontSize: 15, fontWeight: '600' },
  menuSub: { color: '#888', fontSize: 12, marginTop: 3 },

  footer: {
    paddingHorizontal: 20,
    paddingBottom: 110,
    paddingTop: 12,
  },
  logoutBtn: {
    backgroundColor: ORANGE,
    borderRadius: 16,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: { color: '#fff', fontWeight: '700', fontSize: 17 },
});
