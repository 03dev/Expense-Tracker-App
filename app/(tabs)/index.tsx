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
import { COLORS, scale, TAB_CLEARANCE, vscale } from "@/constants/Theme";
import { useDashboard } from "@/hooks/useDashboard";
import { RecentTransaction } from "@/types";
import {
  formatAmount,
  getCurrentMonth,
  getCurrentYear,
} from "@/utils/formatters";
import { StyleSheet } from "react-native";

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
  };

  const handleNotifications = () => {
    router.push("/notifications");
  };

  const handleSmsTest = () => {
    router.push("/sms-test" as any)
  };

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
            <TouchableOpacity
              style={styles.iconCircle}
              onPress={handleNotifications}
              activeOpacity={0.7}
            >
              <Ionicons
                name="notifications-outline"
                size={scale(18)}
                color="#333"
              />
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
              <Ionicons
                name="calendar-outline"
                size={scale(13)}
                color="#FFF"
                style={styles.pillIcon}
              />
              <Text style={styles.pillDarkText}>{getCurrentMonth()}</Text>
            </View>
            <View style={styles.pillLight}>
              <Text style={styles.pillLightText}>{getCurrentYear()}</Text>
            </View>
            
          </View>
          {/* Test for sms  */}
          <TouchableOpacity
            onPress={handleSmsTest}
            style={{ marginTop: 16, padding: 12, backgroundColor: "#222", borderRadius: 10 }}
          >
            <Text style={{ color: "#FFF", textAlign: "center" }}>
              Open SMS Test
            </Text>
          </TouchableOpacity>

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
        <View
          style={[
            styles.card,
            styles.cardTall,
            { backgroundColor: COLORS.transactions },
          ]}
        >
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

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  scrollContent: {
    paddingBottom: TAB_CLEARANCE,
  },

  // Loading / error screens
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: scale(12),
  },
  loadingText: {
    color: "#888",
    fontSize: scale(14),
    marginTop: scale(8),
  },
  errorText: {
    color: "#888",
    fontSize: scale(14),
    textAlign: "center",
    marginTop: scale(8),
    paddingHorizontal: scale(40),
  },
  retryBtn: {
    marginTop: scale(8),
    backgroundColor: COLORS.accent,
    paddingHorizontal: scale(24),
    paddingVertical: scale(10),
    borderRadius: scale(20),
  },
  retryText: {
    color: COLORS.white,
    fontWeight: "700",
    fontSize: scale(14),
  },

  /* ── Header ── */
  header: {
    backgroundColor: COLORS.white,
    borderRadius: scale(36),
    // borderBottomLeftRadius: scale(36),
    // borderBottomRightRadius: scale(36),
    paddingHorizontal: scale(20),
    paddingTop: scale(16),
    paddingBottom: scale(28),
  },
  headerTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: scale(15),
    fontWeight: "600",
    color: COLORS.text,
  },
  iconCircle: {
    width: scale(38),
    height: scale(38),
    borderRadius: scale(19),
    backgroundColor: COLORS.iconBg,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: scale(19),
    overflow: "hidden",
  },
  notifBadge: {
    position: "absolute",
    top: scale(1),
    right: scale(1),
    minWidth: scale(14),
    height: scale(14),
    borderRadius: scale(7),
    backgroundColor: "#EF4444",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: scale(2),
    zIndex: 10,
  },
  notifBadgeText: {
    color: "#FFF",
    fontSize: scale(8),
    fontWeight: "700",
  },
  greeting: {
    marginTop: scale(16),
  },
  overviewLabel: {
    fontSize: scale(14),
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: scale(4),
  },
  helloText: {
    fontSize: Math.min(scale(35), 40),
    fontWeight: "900",
    color: COLORS.text,
    letterSpacing: -1,
    marginBottom: scale(8),
  },
  balanceLabel: {
    fontSize: scale(12),
    fontWeight: "700",
    color: COLORS.accent,
  },
  balanceAmount: {
    fontSize: scale(18),
    fontWeight: "700",
    color: COLORS.accent,
    marginTop: scale(2),
  },
  pillRow: {
    flexDirection: "row",
    gap: scale(10),
    marginTop: scale(18),
  },
  pillDark: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#111",
    borderRadius: scale(24),
    paddingVertical: scale(11),
  },
  pillIcon: {
    marginRight: scale(6),
  },
  pillLight: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.pillBg,
    borderRadius: scale(24),
    paddingVertical: scale(11),
  },
  pillDarkText: {
    color: COLORS.white,
    fontWeight: "700",
    fontSize: scale(14),
  },
  pillLightText: {
    color: COLORS.textMuted,
    fontWeight: "700",
    fontSize: scale(14),
  },

  /* ── Cards ── */
  card: {
    marginHorizontal: scale(15),
    marginTop: scale(12),
    borderRadius: scale(22),
    padding: scale(20),
    height: vscale(120),
    justifyContent: "space-between",
  },
  cardTall: {
    height: "auto", // let transactions card grow with content
    minHeight: vscale(180),
  },
  cardLabel: {
    color: COLORS.white,
    fontSize: scale(16),
    fontWeight: "700",
  },
  amountRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: scale(4),
  },
  amountSymbol: {
    color: COLORS.white,
    fontSize: scale(18),
    fontWeight: "800",
    lineHeight: scale(36),
  },
  amountValue: {
    color: COLORS.white,
    fontSize: Math.min(scale(30), 34),
    fontWeight: "900",
    letterSpacing: -0.5,
  },

  /* ── Transaction list inside card ── */
  transactionList: {
    marginTop: scale(12),
    gap: scale(10),
  },
  transactionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(10),
  },
  transactionIconCircle: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  transactionInfo: {
    flex: 1,
  },
  transactionTitle: {
    color: COLORS.white,
    fontSize: scale(13),
    fontWeight: "600",
  },
  transactionCategory: {
    color: "rgba(255,255,255,0.6)",
    fontSize: scale(11),
    marginTop: scale(2),
  },
  transactionAmount: {
    fontSize: scale(13),
    fontWeight: "700",
  },
  emptyText: {
    color: "rgba(255,255,255,0.5)",
    fontSize: scale(13),
    marginTop: scale(8),
  },

  /* View more */
  viewMore: {
    color: "rgba(255,255,255,0.75)",
    fontSize: scale(13),
    fontWeight: "500",
    marginTop: scale(12),
  },

  /* Ghost circles (shown while loading — not used now but kept for reference) */
  ghostList: {
    marginTop: scale(10),
    gap: scale(10),
  },
  ghostCircle: {
    width: scale(44),
    height: scale(44),
    borderRadius: scale(22),
    backgroundColor: "rgba(255,255,255,0.25)",
  },
});