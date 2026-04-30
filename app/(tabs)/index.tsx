import { TransactionItem } from "@/components/Dashboard/TransactionItem";
import { useAuth } from "@/hooks/AuthContext";
import { useUnreadCount } from "@/hooks/useNotifications";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useCallback } from "react";
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, scale } from "@/constants/Theme";
import { useDashboard } from "@/hooks/useDashboard";
import { RecentTransaction } from "@/types";
import { formatAmount, getCurrentMonth, getCurrentYear } from "@/utils/formatters";
import { styles } from "./dashboard.styles";

export default function DashboardScreen() {
  const { user } = useAuth();
  const { data, loading, error, refreshing, refetch } = useDashboard();
  const unreadCount = useUnreadCount();
  const displayName = user?.name?.trim() || "User";
  const avatarUri = user?.avatarUrl ?? user?.profilePhotoUrl;
  const onRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  const handleViewMore = () => {
    router.push("/transactions");
  }

  const handleNotifications = () => {
    router.push("/notifications");
  }

  // ── Loading state ──────────────────────────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={styles.root}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.accent} />
          <Text style={styles.loadingText}>Loading dashboard...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ── Error state ────────────────────────────────────────────────────────────
  if (error || !data) {
    return (
      <SafeAreaView style={styles.root}>
        <View style={styles.centered}>
          <Ionicons
            name="cloud-offline-outline"
            size={scale(48)}
            color="#888"
          />
          <Text style={styles.errorText}>
            {error ?? "Something went wrong"}
          </Text>
          <TouchableOpacity style={styles.retryBtn} onPress={refetch}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ── Success state — render dashboard ──────────────────────────────────────
  return (
    <SafeAreaView style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        bounces={false}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.white}
          />
        }
      >
        {/* ── 1 · Header Section ── */}
        <View style={styles.header}>
          <View style={styles.headerTopRow}>
            <View style={styles.iconCircle}>
              {avatarUri ? (
                <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
              ) : (
                <Ionicons name="person-outline" size={scale(18)} color="#333" />
              )}
            </View>
            <Text style={styles.headerTitle}>Expense Tracker</Text>
            <TouchableOpacity style={styles.iconCircle} onPress={handleNotifications} activeOpacity={0.7}>
              <Ionicons name="notifications-outline" size={scale(18)} color="#333" />
              {unreadCount > 0 && (
                <View style={styles.notifBadge}>
                  <Text style={styles.notifBadgeText}>
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
  
          <View style={styles.greeting}>
            <Text style={styles.overviewLabel}>Overview</Text>
            <Text style={styles.helloText}>Hello {displayName}!</Text>
            <Text style={styles.balanceLabel}>Total Balance</Text>
            <Text style={styles.balanceAmount}>
              ₹ {formatAmount(data.totalBalance)}
            </Text>
          </View>
  
          <View style={styles.pillRow}>
            <View style={styles.pillDark}>
              <Ionicons name="calendar-outline" size={scale(13)} color="#FFF" style={styles.pillIcon} />
              <Text style={styles.pillDarkText}>{getCurrentMonth()}</Text>
            </View>
            <View style={styles.pillLight}>
              <Text style={styles.pillLightText}>{getCurrentYear()}</Text>
            </View>
          </View>
        </View>
  
        {/* ── 2 · Expense Card ── */}
        <View style={[styles.card, { backgroundColor: COLORS.orange }]}>
          <Text style={styles.cardLabel}>Expense</Text>
          <View style={styles.amountRow}>
            <Text style={styles.amountSymbol}>₹</Text>
            <Text style={styles.amountValue}>{formatAmount(data.expense)}</Text>
          </View>
        </View>
  
        {/* ── 3 · Income Card ── */}
        <View style={[styles.card, { backgroundColor: COLORS.accent }]}>
          <Text style={styles.cardLabel}>Income</Text>
          <View style={styles.amountRow}>
            <Text style={styles.amountSymbol}>₹</Text>
            <Text style={styles.amountValue}>{formatAmount(data.income)}</Text>
          </View>
        </View>
  
        {/* ── 4 · Transactions Card ── */}
        <View style={[styles.card, styles.cardTall, { backgroundColor: COLORS.transactions }]}>
          <Text style={styles.cardLabel}>Transactions</Text>
  
          <View style={styles.transactionList}>
            {data.recentTransactions.length === 0 ? (
              <Text style={styles.emptyText}>No transactions yet</Text>
            ) : (
              data.recentTransactions.map((item: RecentTransaction) => (
                <TransactionItem
                    key={item.id}
                    item={item}
                    onPress={() => router.push(`/transaction/${item.id}`)}
                />
            ))
            )}
          </View>
  
          <TouchableOpacity onPress={handleViewMore}>
            <Text style={styles.viewMore}>View More</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}