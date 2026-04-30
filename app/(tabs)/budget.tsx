import { BudgetCard } from "@/components/Budget/BudgetCard";
import { AddBudgetModal } from "@/components/Modals/AddBudgetModal";
import { Ionicons } from "@expo/vector-icons";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, scale, TAB_CLEARANCE } from "../../constants/Theme";
import { useBudget } from "../../hooks/useBudget";
import { useDashboard } from "../../hooks/useDashboard";
import { formatAmount } from "../../utils/formatters";

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function BudgetScreen() {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();
  const [showModal, setShowModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  // Data fetching
  const { budgets, loading, error, refetch } = useBudget({ month, year });
  const { data: dashboard, refetch: refetchDashboard } = useDashboard();

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refetch(), refetchDashboard()]);
    setRefreshing(false);
  }, [refetch, refetchDashboard]);

  return (
    <SafeAreaView style={styles.root}>
      {/* ── 1 · Header Section ────────────────────────────────────────── */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Budgeting</Text>
        <Text style={styles.headerSub}>Total Balance</Text>
        <Text style={styles.headerBalance}>
          ₹ {formatAmount(dashboard?.totalBalance ?? 0)}
        </Text>
      </View>

      {/* ── 2 · Main Content Card ─────────────────────────────────────── */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Your Budget</Text>

        <View style={styles.listArea}>
          {/* Loading State */}
          {loading && (
            <View style={styles.centered}>
              <ActivityIndicator size="large" color={COLORS.orange} />
            </View>
          )}

          {/* Error State */}
          {!loading && error && (
            <View style={styles.centered}>
              <Ionicons name="cloud-offline-outline" size={scale(36)} color="#CCC" />
              <Text style={styles.statusText}>{error}</Text>
            </View>
          )}

          {/* Empty State */}
        {!loading && !error && budgets.length === 0 && (
            <View style={styles.centered}>
              <Ionicons name="wallet-outline" size={scale(36)} color="#CCC" />
              <Text style={styles.statusText}>No budgets for this month</Text>
            </View>
          )}

          {/* Budget Grid */}
        {!loading && !error && budgets.length > 0 && (
            <FlatList
            data={budgets}
              keyExtractor={(item) => item.id}
              numColumns={2}
              columnWrapperStyle={styles.gridRow}
            renderItem={({ item }) => (
              <BudgetCard item={item} spentOverride={item.spent} />
            )}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.gridContent}
              style={styles.gridList}
              onRefresh={onRefresh}
              refreshing={refreshing}
            />
          )}
        </View>

        {/* Add Button */}
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => setShowModal(true)}
          activeOpacity={0.85}
        >
          <Text style={styles.addBtnText}>+ Add new budgeting</Text>
        </TouchableOpacity>
      </View>

      {/* ── 3 · Modals ────────────────────────────────────────────────── */}
      <AddBudgetModal
        visible={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={refetch}
      />
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
    paddingBottom: TAB_CLEARANCE,
  },

  header: {
    alignItems: "center",
    paddingVertical: scale(24),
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
    fontSize: scale(36),
    fontWeight: "900",
    marginTop: scale(4),
    letterSpacing: -1,
  },

  card: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: scale(28),
    marginHorizontal: scale(15),
    padding: scale(20),
  },
  listArea: {
    flex: 1,
    minHeight: 0,
  },
  cardTitle: {
    fontSize: scale(16),
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: scale(16),
  },

  gridList: {
    flex: 1,
  },
  gridContent: {
    gap: scale(12),
    paddingBottom: scale(8),
  },
  gridRow: { gap: scale(12) },

  budgetCard: {
    flex: 1,
    backgroundColor: COLORS.cardBg,
    borderRadius: scale(16),
    padding: scale(14),
    borderWidth: 1,
    borderColor: "#F0F0F0",
  },
  budgetIcon: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    backgroundColor: "#FFF3E8",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: scale(8),
  },
  budgetCategory: {
    fontSize: scale(13),
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: scale(4),
  },
  budgetAmounts: {
    fontSize: scale(10),
    color: COLORS.textGrey,
    marginBottom: scale(8),
  },
  progressBg: {
    height: scale(4),
    backgroundColor: "#F0F0F0",
    borderRadius: scale(2),
    overflow: "hidden",
    marginBottom: scale(4),
  },
  progressFill: {
    height: "100%",
    borderRadius: scale(2),
  },
  budgetPct: {
    fontSize: scale(10),
    fontWeight: "600",
    textAlign: "right",
  },

  addBtn: {
    marginTop: scale(12),
    borderWidth: 1.5,
    borderColor: COLORS.orange,
    borderRadius: scale(14),
    paddingVertical: scale(14),
    alignItems: "center",
  },
  addBtnText: {
    color: COLORS.orange,
    fontSize: scale(14),
    fontWeight: "600",
  },

  centered: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: scale(40),
    gap: scale(10),
  },
  statusText: {
    color: COLORS.textGrey,
    fontSize: scale(14),
  },

});
