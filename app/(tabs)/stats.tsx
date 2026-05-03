import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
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
import Svg, { Circle, G, Line, Polyline, Text as SvgText } from "react-native-svg";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, scale, TAB_CLEARANCE } from "../../constants/Theme";
import { useAnalytics } from "../../hooks/useAnalytics";
import { MonthlyTrend } from "../../services/AnalyticsService";
import { formatAmount } from "../../utils/formatters";

const { width: SCREEN_W } = Dimensions.get("window");

const CHART_H = scale(180);
const PL = scale(40);
const PR = scale(8);
const PT = scale(12);
const PB = scale(26);

const FILL_COLORS = [
  COLORS.transactions,
  COLORS.orange,
  COLORS.accent,
  "#8B5CF6",
  "#14B8A6",
  "#EC4899",
  "#F59E0B",
  "#6366F1",
];

function fmtY(v: number): string {
  if (v >= 100000) return `${(v / 100000).toFixed(1)}L`;
  if (v >= 1000) return `${Math.round(v / 1000)}K`;
  return `${Math.round(v)}`;
}

function monthLabel(month: number, year: number) {
  return new Date(year, month - 1, 1).toLocaleString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

function shiftMonth(month: number, year: number, delta: number) {
  const d = new Date(year, month - 1 + delta, 1);
  return { month: d.getMonth() + 1, year: d.getFullYear() };
}

// ─── Line chart ──────────────────────────────────────────────────────────────
function TrendChart({ trend }: { trend: MonthlyTrend[] }) {
  const chartW = SCREEN_W - scale(15) * 2 - scale(20) * 2;
  const plotW = chartW - PL - PR;
  const plotH = CHART_H - PT - PB;

  const maxVal = Math.max(...trend.flatMap((t) => [t.income, t.expense]), 1);

  const xOf = (i: number) =>
    PL + (trend.length > 1 ? (i / (trend.length - 1)) * plotW : plotW / 2);
  const yOf = (v: number) => PT + (1 - v / maxVal) * plotH;

  const incomePts = trend.map((t, i) => `${xOf(i)},${yOf(t.income)}`).join(" ");
  const expensePts = trend.map((t, i) => `${xOf(i)},${yOf(t.expense)}`).join(" ");

  const gridVals = [maxVal, maxVal * 0.5, 0];

  return (
    <View>
      <View style={chartStyles.legend}>
        <View style={chartStyles.legendItem}>
          <View style={[chartStyles.legendLine, { backgroundColor: COLORS.accent }]} />
          <Text style={chartStyles.legendLabel}>Income</Text>
        </View>
        <View style={chartStyles.legendItem}>
          <View style={[chartStyles.legendLine, { backgroundColor: COLORS.orange }]} />
          <Text style={chartStyles.legendLabel}>Expense</Text>
        </View>
      </View>

      <Svg width={chartW} height={CHART_H}>
        {gridVals.map((v, i) => {
          const y = yOf(v);
          return (
            <G key={i}>
              <Line
                x1={PL}
                y1={y}
                x2={PL + plotW}
                y2={y}
                stroke="#EBEBEB"
                strokeWidth={1}
                strokeDasharray={i < gridVals.length - 1 ? "4,3" : undefined}
              />
              <SvgText
                x={PL - scale(4)}
                y={y + scale(4)}
                textAnchor="end"
                fontSize={scale(9)}
                fill={COLORS.textGrey}
              >
                {fmtY(v)}
              </SvgText>
            </G>
          );
        })}

        {trend.length > 1 && (
          <>
            <Polyline
              points={incomePts}
              fill="none"
              stroke={COLORS.accent}
              strokeWidth={2.5}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <Polyline
              points={expensePts}
              fill="none"
              stroke={COLORS.orange}
              strokeWidth={2.5}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </>
        )}

        {trend.map((t, i) => (
          <G key={i}>
            <Circle cx={xOf(i)} cy={yOf(t.income)} r={scale(3.5)} fill={COLORS.accent} />
            <Circle cx={xOf(i)} cy={yOf(t.expense)} r={scale(3.5)} fill={COLORS.orange} />
            <SvgText
              x={xOf(i)}
              y={CHART_H - scale(4)}
              textAnchor="middle"
              fontSize={scale(9)}
              fill={COLORS.textGrey}
            >
              {t.label}
            </SvgText>
          </G>
        ))}
      </Svg>
    </View>
  );
}

const chartStyles = StyleSheet.create({
  legend: {
    flexDirection: "row",
    gap: scale(16),
    marginBottom: scale(10),
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(6),
  },
  legendLine: {
    width: scale(20),
    height: scale(2.5),
    borderRadius: scale(2),
  },
  legendLabel: {
    fontSize: scale(12),
    color: COLORS.textMuted,
    fontWeight: "500",
  },
});

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function StatsScreen() {
  const today = new Date();
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [year, setYear] = useState(today.getFullYear());

  const { data, loading, refreshing, error, refresh } = useAnalytics(month, year);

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

  const maxCatTotal = data?.spendingByCategory[0]?.total ?? 0;
  const barTrackW = SCREEN_W - scale(15) * 2 - scale(20) * 2;

  if (loading && !data) {
    return (
      <SafeAreaView style={styles.root}>
        <View style={styles.fullCenter}>
          <ActivityIndicator size="large" color={COLORS.orange} />
          <Text style={styles.muted}>Loading analytics…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error && !data) {
    return (
      <SafeAreaView style={styles.root}>
        <View style={styles.fullCenter}>
          <Ionicons name="cloud-offline-outline" size={scale(40)} color="#888" />
          <Text style={styles.muted}>{error}</Text>
        </View>
      </SafeAreaView>
    );
  }

  const expenseUp = (data?.expenseChange ?? 0) > 0;

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={COLORS.white}
          />
        }
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Statistics</Text>
          <View style={styles.periodRow}>
            <TouchableOpacity onPress={goPrev} style={styles.chevron} hitSlop={12}>
              <Ionicons name="chevron-back" size={scale(22)} color={COLORS.white} />
            </TouchableOpacity>
            <Text style={styles.periodLabel}>{monthLabel(month, year)}</Text>
            <TouchableOpacity
              onPress={goNext}
              style={[styles.chevron, !canGoNext && styles.chevronDisabled]}
              hitSlop={12}
              disabled={!canGoNext}
            >
              <Ionicons name="chevron-forward" size={scale(22)} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Loading indicator while switching months */}
        {loading && (
          <View style={styles.switchLoader}>
            <ActivityIndicator size="small" color={COLORS.white} />
          </View>
        )}

        {/* ── Summary tiles ── */}
        <View style={styles.tilesRow}>
          <View style={[styles.tile, { backgroundColor: COLORS.accent }]}>
            <Text style={styles.tileLabel}>Income</Text>
            <Text style={styles.tileValue}>₹{formatAmount(data?.totalIncome ?? 0)}</Text>
          </View>
          <View style={[styles.tile, { backgroundColor: COLORS.orange }]}>
            <View style={styles.tileHeader}>
              <Text style={styles.tileLabel}>Expenses</Text>
              {data && data.expenseChange !== 0 && (
                <View
                  style={[
                    styles.changeBadge,
                    {
                      backgroundColor: expenseUp
                        ? "rgba(220,38,38,0.25)"
                        : "rgba(21,128,61,0.25)",
                    },
                  ]}
                >
                  <Ionicons
                    name={expenseUp ? "arrow-up" : "arrow-down"}
                    size={scale(10)}
                    color={expenseUp ? "#FCA5A5" : "#86EFAC"}
                  />
                  <Text
                    style={[
                      styles.changeText,
                      { color: expenseUp ? "#FCA5A5" : "#86EFAC" },
                    ]}
                  >
                    {Math.abs(data.expenseChange)}%
                  </Text>
                </View>
              )}
            </View>
            <Text style={styles.tileValue}>₹{formatAmount(data?.totalExpense ?? 0)}</Text>
          </View>
        </View>

        {/* ── Net flow card ── */}
        <View style={styles.card}>
          <View style={styles.netRow}>
            <View>
              <Text style={styles.netLabel}>Net flow</Text>
              <Text
                style={[
                  styles.netValue,
                  { color: (data?.net ?? 0) >= 0 ? "#15803D" : "#DC2626" },
                ]}
              >
                {(data?.net ?? 0) >= 0 ? "+" : "−"}₹
                {formatAmount(Math.abs(data?.net ?? 0))}
              </Text>
            </View>
            <View style={styles.countChip}>
              <Ionicons name="receipt-outline" size={scale(14)} color={COLORS.textGrey} />
              <Text style={styles.countText}>
                {data?.transactionCount ?? 0} transactions
              </Text>
            </View>
          </View>
        </View>

        {/* ── 6-Month Trend ── */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>6-Month Trend</Text>
          {data?.monthlyTrend && data.monthlyTrend.length > 0 ? (
            <TrendChart trend={data.monthlyTrend} />
          ) : (
            <View style={styles.emptyBlock}>
              <Ionicons name="bar-chart-outline" size={scale(36)} color="#CCC" />
              <Text style={styles.emptyText}>No trend data available</Text>
            </View>
          )}
        </View>

        {/* ── Spending by Category ── */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Spending by Category</Text>
          {!data || data.spendingByCategory.length === 0 ? (
            <View style={styles.emptyBlock}>
              <Ionicons name="pie-chart-outline" size={scale(36)} color="#CCC" />
              <Text style={styles.emptyText}>No expense data this month</Text>
            </View>
          ) : (
            <View style={styles.catList}>
              {data.spendingByCategory.map((cat, i) => {
                const pct = maxCatTotal > 0 ? cat.total / maxCatTotal : 0;
                const color = FILL_COLORS[i % FILL_COLORS.length];
                return (
                  <View key={cat.categoryId ?? i} style={styles.catItem}>
                    <View style={styles.catTop}>
                      <View style={styles.catLeft}>
                        {cat.icon ? (
                          <Text style={styles.catIcon}>{cat.icon}</Text>
                        ) : (
                          <View style={[styles.catDot, { backgroundColor: color }]} />
                        )}
                        <Text style={styles.catName} numberOfLines={1}>
                          {cat.categoryName}
                        </Text>
                      </View>
                      <Text style={styles.catAmount}>₹{formatAmount(cat.total)}</Text>
                    </View>
                    <View style={[styles.barTrack, { width: barTrackW }]}>
                      <View
                        style={[
                          styles.barFill,
                          {
                            width: `${Math.round(pct * 100)}%`,
                            backgroundColor: color,
                          },
                        ]}
                      />
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {/* ── Top Merchants ── */}
        {data?.topMerchants && data.topMerchants.length > 0 && (
          <View style={[styles.card, styles.lastCard]}>
            <Text style={styles.cardTitle}>Top Merchants</Text>
            <View style={styles.merchantList}>
              {data.topMerchants.map((m, i) => (
                <View key={m.merchant} style={styles.merchantRow}>
                  <View style={styles.merchantRank}>
                    <Text style={styles.merchantRankText}>{i + 1}</Text>
                  </View>
                  <Text style={styles.merchantName} numberOfLines={1}>
                    {m.merchant}
                  </Text>
                  <Text style={styles.merchantAmount}>₹{formatAmount(m.total)}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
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
    paddingBottom: scale(16),
  },
  fullCenter: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: scale(12),
  },
  muted: {
    color: "rgba(255,255,255,0.55)",
    fontSize: scale(14),
  },

  header: {
    alignItems: "center",
    paddingTop: scale(20),
    paddingBottom: scale(16),
    paddingHorizontal: scale(20),
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: scale(18),
    fontWeight: "700",
    marginBottom: scale(14),
  },
  periodRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(16),
  },
  chevron: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    backgroundColor: "rgba(255,255,255,0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  chevronDisabled: { opacity: 0.35 },
  periodLabel: {
    color: COLORS.white,
    fontSize: scale(15),
    fontWeight: "700",
    minWidth: scale(160),
    textAlign: "center",
  },

  switchLoader: {
    alignItems: "center",
    marginBottom: scale(4),
  },

  tilesRow: {
    flexDirection: "row",
    gap: scale(12),
    marginHorizontal: scale(15),
    marginBottom: scale(12),
  },
  tile: {
    flex: 1,
    borderRadius: scale(18),
    padding: scale(16),
    minHeight: scale(96),
    justifyContent: "space-between",
    gap: scale(6),
  },
  tileHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tileLabel: {
    color: "rgba(255,255,255,0.85)",
    fontSize: scale(13),
    fontWeight: "600",
  },
  tileValue: {
    color: COLORS.white,
    fontSize: scale(16),
    fontWeight: "900",
    letterSpacing: -0.3,
  },
  changeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(2),
    paddingHorizontal: scale(6),
    paddingVertical: scale(2),
    borderRadius: scale(8),
  },
  changeText: {
    fontSize: scale(10),
    fontWeight: "700",
  },

  card: {
    backgroundColor: COLORS.card,
    borderRadius: scale(24),
    marginHorizontal: scale(15),
    padding: scale(20),
    marginBottom: scale(12),
  },
  lastCard: {
    marginBottom: scale(4),
  },
  cardTitle: {
    fontSize: scale(15),
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: scale(14),
  },

  netRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  netLabel: {
    fontSize: scale(13),
    color: COLORS.textMuted,
    fontWeight: "500",
    marginBottom: scale(4),
  },
  netValue: {
    fontSize: scale(22),
    fontWeight: "800",
  },
  countChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(6),
    backgroundColor: "#F3F4F6",
    paddingHorizontal: scale(12),
    paddingVertical: scale(8),
    borderRadius: scale(20),
  },
  countText: {
    fontSize: scale(12),
    color: COLORS.textGrey,
    fontWeight: "500",
  },

  emptyBlock: {
    alignItems: "center",
    paddingVertical: scale(28),
    gap: scale(8),
  },
  emptyText: {
    fontSize: scale(13),
    color: COLORS.textGrey,
    textAlign: "center",
  },

  catList: { gap: scale(14) },
  catItem: { gap: scale(8) },
  catTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  catLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(8),
    flex: 1,
  },
  catIcon: { fontSize: scale(16) },
  catDot: {
    width: scale(10),
    height: scale(10),
    borderRadius: scale(5),
  },
  catName: {
    flex: 1,
    fontSize: scale(13),
    fontWeight: "600",
    color: COLORS.text,
  },
  catAmount: {
    fontSize: scale(13),
    fontWeight: "700",
    color: COLORS.textMuted,
  },
  barTrack: {
    height: scale(7),
    borderRadius: scale(4),
    backgroundColor: "#F0F0F0",
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: scale(4),
  },

  merchantList: { gap: scale(12) },
  merchantRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(12),
  },
  merchantRank: {
    width: scale(28),
    height: scale(28),
    borderRadius: scale(14),
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },
  merchantRankText: {
    fontSize: scale(12),
    fontWeight: "700",
    color: COLORS.textMuted,
  },
  merchantName: {
    flex: 1,
    fontSize: scale(14),
    fontWeight: "500",
    color: COLORS.text,
  },
  merchantAmount: {
    fontSize: scale(13),
    fontWeight: "700",
    color: COLORS.text,
  },
});
