/**
 * app/(tabs)/stats.tsx — Statistics & spending breakdown
 *
 * Matches budget / dashboard: dark shell, white card, Theme tokens.
 * Month-scoped transactions are fetched locally so the global list is unchanged.
 */

import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Svg, { G, Path, Text as SvgText } from "react-native-svg";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, scale, TAB_CLEARANCE } from "../../constants/Theme";
import { useDashboard } from "../../hooks/useDashboard";
import { fetchTransactionsPage } from "../../services/TransactionService";
import { Transaction } from "../../types";
import { formatAmount } from "../../utils/formatters";

const { width: SCREEN_W } = Dimensions.get("window");

const BAR_FILL_COLORS = [
  COLORS.transactions,
  COLORS.orange,
  COLORS.accent,
  "#8B5CF6",
  "#14B8A6",
  "#EC4899",
] as const;

const PIE_SIZE = scale(200);
const PIE_RADIUS = PIE_SIZE / 2;
const PIE_INNER = PIE_RADIUS * 0.52; // donut hole

function polarToXY(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function slicePath(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  startDeg: number,
  endDeg: number,
): string {
  const o1 = polarToXY(cx, cy, outerR, startDeg);
  const o2 = polarToXY(cx, cy, outerR, endDeg);
  const i1 = polarToXY(cx, cy, innerR, endDeg);
  const i2 = polarToXY(cx, cy, innerR, startDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return [
    `M ${o1.x} ${o1.y}`,
    `A ${outerR} ${outerR} 0 ${large} 1 ${o2.x} ${o2.y}`,
    `L ${i1.x} ${i1.y}`,
    `A ${innerR} ${innerR} 0 ${large} 0 ${i2.x} ${i2.y}`,
    "Z",
  ].join(" ");
}

const SLICE_COLORS = [
  COLORS.transactions,
  COLORS.orange,
  COLORS.accent,
  "#8B5CF6",
  "#14B8A6",
  "#EC4899",
  "#F59E0B",
  "#6366F1",
];

function SpendingPieChart({
  categories,
  total,
}: {
  categories: [string, number][];
  total: number;
}) {
  const cx = PIE_RADIUS;
  const cy = PIE_RADIUS;
  let cursor = 0;

  return (
    <View style={pieStyles.wrapper}>
      <Svg width={PIE_SIZE} height={PIE_SIZE}>
        <G>
          {categories.map(([name, amount], i) => {
            const sweep = (amount / total) * 360;
            const start = cursor;
            const end = cursor + sweep;
            cursor = end;
            const path = slicePath(cx, cy, PIE_RADIUS - 4, PIE_INNER, start, end);
            return <Path key={name} d={path} fill={SLICE_COLORS[i % SLICE_COLORS.length]} />;
          })}
        </G>
        {/* Centre label */}
        <SvgText
          x={cx}
          y={cy - scale(14)}
          textAnchor="middle"
          fontSize={scale(11)}
          fontWeight="600"
          fill={COLORS.textGrey}
        >
          Total spent
        </SvgText>
        <SvgText
          x={cx}
          y={cy + scale(2)}
          textAnchor="middle"
          fontSize={scale(10)}
          fontWeight="600"
          fill={COLORS.textMuted}
        >
          ₹
        </SvgText>
        <SvgText
          x={cx}
          y={cy + scale(16)}
          textAnchor="middle"
          fontSize={scale(13)}
          fontWeight="800"
          fill={COLORS.text}
        >
          {formatAmount(total)}
        </SvgText>
      </Svg>

      {/* Legend */}
      <View style={pieStyles.legend}>
        {categories.map(([name, amount], i) => (
          <View key={name} style={pieStyles.legendRow}>
            <View style={[pieStyles.dot, { backgroundColor: SLICE_COLORS[i % SLICE_COLORS.length] }]} />
            <Text style={pieStyles.legendName} numberOfLines={1}>{name}</Text>
            <Text style={pieStyles.legendPct}>
              {Math.round((amount / total) * 100)}%
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const pieStyles = StyleSheet.create({
  wrapper: {
    alignItems: "center",
    marginTop: scale(8),
    marginBottom: scale(4),
    gap: scale(16),
  },
  legend: {
    width: "100%",
    gap: scale(8),
  },
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(8),
  },
  dot: {
    width: scale(10),
    height: scale(10),
    borderRadius: scale(5),
  },
  legendName: {
    flex: 1,
    fontSize: scale(13),
    color: COLORS.text,
    fontWeight: "500",
  },
  legendPct: {
    fontSize: scale(12),
    fontWeight: "700",
    color: COLORS.textMuted,
  },
});

function monthLabel(month: number, year: number): string {
  return new Date(year, month - 1, 1).toLocaleString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

function shiftMonth(
  month: number,
  year: number,
  delta: number,
): { month: number; year: number } {
  const d = new Date(year, month - 1 + delta, 1);
  return { month: d.getMonth() + 1, year: d.getFullYear() };
}

export default function StatsScreen() {
  const {
    data: dashboard,
    loading: dashLoading,
    error: dashError,
    refetch: refetchDashboard,
    refreshing: dashboardRefreshing,
  } =
    useDashboard();

  const today = new Date();
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [year, setYear] = useState(today.getFullYear());

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [txLoading, setTxLoading] = useState(true);
  const [txRefreshing, setTxRefreshing] = useState(false);
  const [txError, setTxError] = useState<string | null>(null);

  const loadMonth = useCallback(async () => {
    setTxLoading(true);
    setTxError(null);
    try {
      let all: Transaction[] = [];
      let page = 1;
      while (true) {
        const result = await fetchTransactionsPage({ month, year, page, limit: 50 });
        all = [...all, ...result.transactions];
        if (!result.hasMore) break;
        page++;
      }
      setTransactions(all);
    } catch {
      setTxError("Could not load activity for this month.");
    } finally {
      setTxLoading(false);
    }
  }, [month, year]);

  const onRefresh = useCallback(async () => {
    setTxRefreshing(true);
    await Promise.all([refetchDashboard(), loadMonth()]);
    setTxRefreshing(false);
  }, [loadMonth, refetchDashboard]);

  useEffect(() => {
    loadMonth();
  }, [loadMonth]);

  const insights = useMemo(() => {
    let income = 0;
    let expense = 0;
    const byCategory: Record<string, number> = {};

    for (const t of transactions) {
      if (t.type === "INCOME") income += t.amount;
      else {
        expense += t.amount;
        const label = t.category?.name ?? "Uncategorized";
        byCategory[label] = (byCategory[label] ?? 0) + t.amount;
      }
    }

    const categories = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
    const maxCat = categories[0]?.[1] ?? 0;

    return {
      income,
      expense,
      net: income - expense,
      count: transactions.length,
      categories,
      maxCategoryAmount: maxCat,
      topCategory: categories[0]?.[0] ?? null,
    };
  }, [transactions]);

  const canGoNext = useMemo(() => {
    const now = new Date();
    const cm = now.getMonth() + 1;
    const cy = now.getFullYear();
    return year < cy || (year === cy && month < cm);
  }, [month, year]);

  const goPrev = () => {
    const n = shiftMonth(month, year, -1);
    setMonth(n.month);
    setYear(n.year);
  };

  const goNext = () => {
    if (!canGoNext) return;
    const n = shiftMonth(month, year, 1);
    setMonth(n.month);
    setYear(n.year);
  };

  const barTrackWidth = SCREEN_W - scale(15) * 2 - scale(20) * 2;

  if (dashLoading && !dashboard) {
    return (
      <SafeAreaView style={styles.root}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.accent} />
          <Text style={styles.muted}>Loading statistics…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (dashError || !dashboard) {
    return (
      <SafeAreaView style={styles.root}>
        <View style={styles.centered}>
          <Ionicons
            name="cloud-offline-outline"
            size={scale(40)}
            color="#888"
          />
          <Text style={styles.muted}>
            {dashError ?? "Something went wrong"}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
        refreshControl={
          <RefreshControl
            refreshing={txRefreshing || dashboardRefreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.white}
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Statistics</Text>
          <Text style={styles.headerSub}>Total Balance</Text>
          <Text style={styles.headerBalance}>
            ₹ {formatAmount(dashboard.totalBalance)}
          </Text>

          <View style={styles.periodRow}>
            <TouchableOpacity
              onPress={goPrev}
              style={styles.periodChevron}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="Previous month"
            >
              <Ionicons name="chevron-back" size={scale(22)} color={COLORS.white} />
            </TouchableOpacity>
            <Text style={styles.periodLabel}>{monthLabel(month, year)}</Text>
            <TouchableOpacity
              onPress={goNext}
              style={[styles.periodChevron, !canGoNext && { opacity: 0.35 }]}
              hitSlop={12}
              disabled={!canGoNext}
              accessibilityRole="button"
              accessibilityLabel="Next month"
            >
              <Ionicons
                name="chevron-forward"
                size={scale(22)}
                color={COLORS.white}
              />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Monthly overview</Text>

          <View style={styles.summaryRow}>
            <View style={[styles.summaryTile, { backgroundColor: COLORS.accent }]}>
              <Text style={styles.summaryLabel}>Income</Text>
              {txLoading ? (
                <ActivityIndicator color={COLORS.white} style={{ marginTop: 8 }} />
              ) : (
                <Text style={styles.summaryValue}>
                  ₹{formatAmount(insights.income)}
                </Text>
              )}
            </View>
            <View style={[styles.summaryTile, { backgroundColor: COLORS.orange }]}>
              <Text style={styles.summaryLabel}>Expenses</Text>
              {txLoading ? (
                <ActivityIndicator color={COLORS.white} style={{ marginTop: 8 }} />
              ) : (
                <Text style={styles.summaryValue}>
                  ₹{formatAmount(insights.expense)}
                </Text>
              )}
            </View>
          </View>

          {!txLoading && (
            <>
              <View style={styles.netRow}>
                <Text style={styles.netLabel}>Net flow</Text>
                <Text
                  style={[
                    styles.netValue,
                    { color: insights.net >= 0 ? "#15803D" : "#DC2626" },
                  ]}
                >
                  {insights.net >= 0 ? "+" : "−"}₹
                  {formatAmount(Math.abs(insights.net))}
                </Text>
              </View>
              <View style={styles.countRow}>
                <Ionicons name="receipt-outline" size={scale(18)} color={COLORS.textGrey} />
                <Text style={styles.countText}>
                  {insights.count} transaction{insights.count === 1 ? "" : "s"} this month
                </Text>
              </View>
            </>
          )}

          {txError && <Text style={styles.errorInline}>{txError}</Text>}

          {!txLoading && insights.categories.length > 0 && (
            <SpendingPieChart
              categories={insights.categories}
              total={insights.expense}
            />
          )}

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Spending by category</Text>

          {txLoading ? (
            <View style={styles.centeredSoft}>
              <ActivityIndicator size="small" color={COLORS.orange} />
            </View>
          ) : insights.categories.length === 0 ? (
            <View style={styles.emptyBlock}>
              <Ionicons name="pie-chart-outline" size={scale(36)} color="#CCC" />
              <Text style={styles.emptyText}>No expense data for this month</Text>
            </View>
          ) : (
            <View style={styles.categoryList}>
              {insights.categories.map(([name, amount], i) => {
                const pct =
                  insights.maxCategoryAmount > 0
                    ? Math.round((amount / insights.maxCategoryAmount) * 100)
                    : 0;
                const fillColor = BAR_FILL_COLORS[i % BAR_FILL_COLORS.length];
                return (
                  <View key={name} style={styles.categoryItem}>
                    <View style={styles.categoryTop}>
                      <Text style={styles.categoryName} numberOfLines={1}>
                        {name}
                      </Text>
                      <Text style={styles.categoryAmount}>
                        ₹{formatAmount(amount)}
                      </Text>
                    </View>
                    <View style={[styles.barTrack, { width: barTrackWidth }]}>
                      <View
                        style={[
                          styles.barFill,
                          {
                            width: `${pct}%`,
                            backgroundColor: fillColor,
                          },
                        ]}
                      />
                    </View>
                  </View>
                );
              })}
            </View>
          )}

          {!txLoading && insights.topCategory && insights.expense > 0 && (
            <View style={styles.insightBanner}>
              <Ionicons name="trophy-outline" size={scale(20)} color={COLORS.orange} />
              <Text style={styles.insightText}>
                Top spend:{" "}
                <Text style={styles.insightBold}>{insights.topCategory}</Text>
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
    paddingBottom: TAB_CLEARANCE,
  },
  scrollContent: {
    paddingBottom: scale(8),
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: scale(10),
  },
  centeredSoft: {
    paddingVertical: scale(24),
    alignItems: "center",
  },
  muted: {
    color: "rgba(255,255,255,0.55)",
    fontSize: scale(14),
  },

  header: {
    alignItems: "center",
    paddingVertical: scale(22),
    paddingHorizontal: scale(20),
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: scale(18),
    fontWeight: "700",
  },
  headerSub: {
    color: "rgba(255,255,255,0.6)",
    fontSize: scale(13),
    marginTop: scale(4),
  },
  headerBalance: {
    color: COLORS.white,
    fontSize: scale(34),
    fontWeight: "900",
    marginTop: scale(4),
    letterSpacing: -1,
  },
  periodRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: scale(16),
    marginTop: scale(18),
  },
  periodChevron: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    backgroundColor: "rgba(255,255,255,0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  periodLabel: {
    color: COLORS.white,
    fontSize: scale(15),
    fontWeight: "700",
    minWidth: scale(160),
    textAlign: "center",
  },

  card: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: scale(28),
    marginHorizontal: scale(15),
    padding: scale(20),
    marginBottom: scale(12),
  },
  cardTitle: {
    fontSize: scale(16),
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: scale(14),
  },
  summaryRow: {
    flexDirection: "row",
    gap: scale(12),
  },
  summaryTile: {
    flex: 1,
    borderRadius: scale(18),
    padding: scale(16),
    minHeight: scale(96),
    justifyContent: "space-between",
  },
  summaryLabel: {
    color: "rgba(255,255,255,0.85)",
    fontSize: scale(13),
    fontWeight: "600",
  },
  summaryValue: {
    color: COLORS.white,
    fontSize: scale(17),
    fontWeight: "900",
    letterSpacing: -0.3,
    marginTop: scale(6),
  },
  netRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: scale(18),
    paddingVertical: scale(12),
    paddingHorizontal: scale(4),
  },
  netLabel: {
    fontSize: scale(14),
    fontWeight: "600",
    color: COLORS.textMuted,
  },
  netValue: {
    fontSize: scale(16),
    fontWeight: "800",
  },
  countRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(8),
    marginTop: scale(4),
  },
  countText: {
    fontSize: scale(13),
    color: COLORS.textGrey,
  },
  errorInline: {
    color: "#DC2626",
    fontSize: scale(13),
    marginTop: scale(10),
  },
  divider: {
    height: 1,
    backgroundColor: "#F0F0F0",
    marginVertical: scale(18),
  },
  sectionTitle: {
    fontSize: scale(15),
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: scale(12),
  },
  emptyBlock: {
    alignItems: "center",
    paddingVertical: scale(28),
    gap: scale(8),
  },
  emptyText: {
    fontSize: scale(14),
    color: COLORS.textGrey,
    textAlign: "center",
  },
  categoryList: {
    gap: scale(16),
  },
  categoryItem: {
    gap: scale(8),
  },
  categoryTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: scale(8),
  },
  categoryName: {
    flex: 1,
    fontSize: scale(14),
    fontWeight: "600",
    color: COLORS.text,
  },
  categoryAmount: {
    fontSize: scale(13),
    fontWeight: "700",
    color: COLORS.textMuted,
  },
  barTrack: {
    height: scale(8),
    borderRadius: scale(4),
    backgroundColor: "#F0F0F0",
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: scale(4),
  },
  insightBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(10),
    marginTop: scale(20),
    padding: scale(14),
    backgroundColor: "#FFF7ED",
    borderRadius: scale(14),
    borderWidth: 1,
    borderColor: "rgba(249,115,22,0.25)",
  },
  insightText: {
    flex: 1,
    fontSize: scale(13),
    color: COLORS.text,
  },
  insightBold: {
    fontWeight: "700",
    color: COLORS.orange,
  },
});
