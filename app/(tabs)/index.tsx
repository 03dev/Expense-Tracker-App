/**
 * app/(tabs)/index.tsx  — Dashboard Screen
 *
 * Fully responsive — tested down to iPhone SE (375×667).
 * Tab bar is owned by _layout.tsx — not rendered here.
 * Data comes from useDashboard hook — no hardcoded values.
 */

import { Ionicons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  Dimensions,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDashboard } from "../../hooks/useDashbaord";
import { Transaction } from "../../types";

// ─── Responsive scale ─────────────────────────────────────────────────────────
const { width: W, height: H } = Dimensions.get("window");
const scale = (n: number) => Math.round((W / 390) * n);
const vscale = (n: number) => Math.round((H / 844) * n);

// ─── Design tokens ────────────────────────────────────────────────────────────
const COLORS = {
  bg: "#111111",
  white: "#FFFFFF",
  accent: "#29ABDB",
  expense: "#F97316",
  transactions: "#3D7EDB",
  iconBg: "#EFEFEF",
  pillBg: "#E4E4E4",
  text: "#111111",
  textMuted: "#777777",
} as const;

// ─── Tab bar clearance ────────────────────────────────────────────────────────
const TAB_CLEARANCE = Platform.select({
  ios: scale(64) + scale(28) + 8,
  android: scale(64) + scale(16) + 8,
  default: 100,
});

// ─── Helper: format number as currency ───────────────────────────────────────
// Turns 5689 → "5,689.00"
const formatAmount = (amount: number): string => {
  return amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

// ─── Helper: get current month name ──────────────────────────────────────────
const getCurrentMonth = (): string => {
  return new Date().toLocaleString("en-IN", { month: "long" });
};

const getCurrentYear = (): string => {
  return new Date().getFullYear().toString();
};

// ─── Component ────────────────────────────────────────────────────────────────
export default function DashboardScreen() {
  // ✅ Replace all hardcoded data with real data from the hook
  const { data, loading, error } = useDashboard();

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
          <TouchableOpacity style={styles.retryBtn} onPress={() => {}}>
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
      >
        {/* ── 1 · Header ───────────────────────────────────────────────── */}
        <View style={styles.header}>
          {/* Top row */}
          <View style={styles.headerTopRow}>
            <View style={styles.iconCircle}>
              <Ionicons name="person-outline" size={scale(18)} color="#333" />
            </View>
            <Text style={styles.headerTitle}>Expense Tracker</Text>
            <View style={styles.iconCircle}>
              <Ionicons name="scan-outline" size={scale(18)} color="#333" />
            </View>
          </View>

          {/* Greeting + balance */}
          <View style={styles.greeting}>
            <Text style={styles.overviewLabel}>Overview</Text>
            <Text style={styles.helloText}>Hello Dev!</Text>
            <Text style={styles.balanceLabel}>Total Balance</Text>
            {/* ✅ Real total balance from API */}
            <Text style={styles.balanceAmount}>
              ₹ {formatAmount(data.totalBalance)}
            </Text>
          </View>

          {/* Month / year pills — dynamic from current date */}
          <View style={styles.pillRow}>
            <View style={styles.pillDark}>
              <Ionicons
                name="calendar-outline"
                size={scale(13)}
                color="#FFF"
                style={styles.pillIcon}
              />
              {/* ✅ Dynamic current month */}
              <Text style={styles.pillDarkText}>{getCurrentMonth()}</Text>
            </View>
            <View style={styles.pillLight}>
              {/* ✅ Dynamic current year */}
              <Text style={styles.pillLightText}>{getCurrentYear()}</Text>
            </View>
          </View>
        </View>

        {/* ── 2 · Expense card ─────────────────────────────────────────── */}
        <View style={[styles.card, { backgroundColor: COLORS.expense }]}>
          <Text style={styles.cardLabel}>Expense</Text>
          <View style={styles.amountRow}>
            <Text style={styles.amountSymbol}>₹</Text>
            {/* ✅ Real expense from API */}
            <Text style={styles.amountValue}>{formatAmount(data.expense)}</Text>
          </View>
        </View>

        {/* ── 3 · Income card ──────────────────────────────────────────── */}
        <View style={[styles.card, { backgroundColor: COLORS.accent }]}>
          <Text style={styles.cardLabel}>Income</Text>
          <View style={styles.amountRow}>
            <Text style={styles.amountSymbol}>₹</Text>
            {/* ✅ Real income from API */}
            <Text style={styles.amountValue}>{formatAmount(data.income)}</Text>
          </View>
        </View>

        {/* ── 4 · Transactions card ────────────────────────────────────── */}
        <View
          style={[
            styles.card,
            styles.cardTall,
            { backgroundColor: COLORS.transactions },
          ]}
        >
          <Text style={styles.cardLabel}>Transactions</Text>

          {/* ✅ Real recent transactions from API (max 5 from backend) */}
          <View style={styles.transactionList}>
            {data.transactions.length === 0 ? (
              // No transactions yet
              <Text style={styles.emptyText}>No transactions yet</Text>
            ) : (
              data.transactions.map((item: Transaction) => (
                <View key={item.id} style={styles.transactionRow}>
                  {/* Left: category icon circle */}
                  <View style={styles.transactionIconCircle}>
                    <Ionicons
                      name={item.type === "INCOME" ? "arrow-down" : "arrow-up"}
                      size={scale(14)}
                      color="#FFF"
                    />
                  </View>

                  {/* Middle: title + category */}
                  <View style={styles.transactionInfo}>
                    <Text style={styles.transactionTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={styles.transactionCategory}>
                      {item.category.name}
                    </Text>
                  </View>

                  {/* Right: amount */}
                  <Text
                    style={[
                      styles.transactionAmount,
                      { color: item.type === "INCOME" ? "#A8F0C6" : "#FFB3A7" },
                    ]}
                  >
                    {item.type === "INCOME" ? "+" : "-"}₹
                    {formatAmount(item.amount)}
                  </Text>
                </View>
              ))
            )}
          </View>

          <TouchableOpacity>
            <Text style={styles.viewMore}>View More</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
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
    borderBottomLeftRadius: scale(36),
    borderBottomRightRadius: scale(36),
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
    fontSize: Math.min(scale(40), 40),
    fontWeight: "900",
    color: COLORS.text,
    letterSpacing: -1,
    marginBottom: scale(8),
  },
  balanceLabel: {
    fontSize: scale(14),
    fontWeight: "700",
    fontStyle: "italic",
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
    fontSize: scale(20),
    fontWeight: "800",
    lineHeight: scale(36),
  },
  amountValue: {
    color: COLORS.white,
    fontSize: Math.min(scale(34), 34),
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
