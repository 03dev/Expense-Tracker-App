import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AddTransactionModal } from "@/components/Modals/AddTransactionModal";
import {
  DEFAULT_FILTERS,
  DateRangeKey,
  FilterModal,
  FilterValues,
  toLocalISO,
} from "@/components/Modals/FilterModal";
import { TransactionItem } from "@/components/Transactions/TransactionItem";
import { COLORS, scale, TAB_CLEARANCE } from "@/constants/Theme";
import { useTransactions } from "@/hooks/useTransactions";
import { Transaction } from "@/types";
import { StyleSheet } from "react-native";

const getDateRange = (range: DateRangeKey, from: string, to: string) => {
  if (!range)
    return { startDate: undefined, endDate: undefined, clientEnd: undefined };
  if (range === "custom") {
    return {
      startDate: from || undefined,
      endDate: to || undefined,
      clientEnd: to || undefined,
    };
  }
  const months = (
    { "1m": 1, "3m": 3, "6m": 6, "1y": 12 } as Record<string, number>
  )[range];
  const now = new Date();
  const start = new Date(
    now.getFullYear(),
    now.getMonth() - months,
    now.getDate(),
  );
  // Send tomorrow as endDate so the API includes today's transactions (exclusive upper bound)
  const tomorrow = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
  );
  return {
    startDate: toLocalISO(start),
    endDate: toLocalISO(tomorrow),
    clientEnd: toLocalISO(now), // used for client-side filtering (inclusive)
  };
};

export default function TransactionsScreen() {
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [appliedFilters, setAppliedFilters] =
    useState<FilterValues>(DEFAULT_FILTERS);

  const activeFilterCount = [
    appliedFilters.amount,
    appliedFilters.txType !== "ALL" ? appliedFilters.txType : null,
    appliedFilters.dateRange,
  ].filter(Boolean).length;

  const { startDate, endDate, clientEnd } = useMemo(
    () =>
      getDateRange(
        appliedFilters.dateRange,
        appliedFilters.customFrom,
        appliedFilters.customTo,
      ),
    [
      appliedFilters.dateRange,
      appliedFilters.customFrom,
      appliedFilters.customTo,
    ],
  );

  const query = useMemo(
    () => ({
      type: appliedFilters.txType === "ALL" ? undefined : appliedFilters.txType,
      limit: 10,
      startDate,
      endDate,
    }),
    [appliedFilters.txType, startDate, endDate],
  );

  const {
    transactions,
    loading,
    loadingMore,
    refreshing,
    error,
    refresh,
    loadMore,
    hasMore,
  } = useTransactions(query);

  const filtered = useMemo(() => {
    let result = transactions as Transaction[];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((t) => {
        const name = (t.merchant ?? t.note ?? "").toLowerCase();
        const cat = (t.category?.name ?? "").toLowerCase();
        return name.includes(q) || cat.includes(q);
      });
    }

    // Client-side date guard — slice(0,10) normalises datetime strings to YYYY-MM-DD
    if (startDate) {
      result = result.filter((t) => t.date.slice(0, 10) >= startDate);
    }
    if (clientEnd) {
      result = result.filter((t) => t.date.slice(0, 10) <= clientEnd);
    }

    if (appliedFilters.amount) {
      result = result.filter((t) => {
        switch (appliedFilters.amount) {
          case "0-1000":
            return t.amount <= 1000;
          case "1000-10000":
            return t.amount > 1000 && t.amount <= 10000;
          case "10000-100000":
            return t.amount > 10000 && t.amount <= 100000;
          case "100000+":
            return t.amount > 100000;
          default:
            return true;
        }
      });
    }

    return result;
  }, [transactions, search, startDate, clientEnd, appliedFilters.amount]);

  return (
    <SafeAreaView style={styles.root} edges={["top"]}>
      {/* ── Header ── */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Transactions</Text>
        <TouchableOpacity
          style={styles.filterToggleBtn}
          onPress={() => setShowFilter(true)}
          activeOpacity={0.8}
        >
          <Ionicons
            name="options-outline"
            size={scale(20)}
            color={activeFilterCount > 0 ? COLORS.orange : COLORS.white}
          />
          {activeFilterCount > 0 && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* ── Search ── */}
      <View style={styles.searchWrapper}>
        <Ionicons
          name="search-outline"
          size={scale(16)}
          color={COLORS.textGrey}
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Search for name"
          placeholderTextColor={COLORS.textGrey}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* ── Transactions card ── */}
      <View style={styles.card}>
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <TransactionItem item={item} />}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.listContent,
            filtered.length === 0 && { flexGrow: 1 },
          ]}
          onEndReached={loadMore}
          onEndReachedThreshold={0.4}
          onRefresh={refresh}
          refreshing={refreshing}
          ListEmptyComponent={
            loading && !refreshing ? (
              <View style={styles.centered}>
                <ActivityIndicator size="large" color={COLORS.orange} />
                <Text style={styles.statusText}>Loading transactions…</Text>
              </View>
            ) : error ? (
              <View style={styles.centered}>
                <Ionicons name="cloud-offline-outline" size={scale(40)} color="#CCC" />
                <Text style={styles.statusText}>{error}</Text>
              </View>
            ) : (
              <View style={styles.centered}>
                <Ionicons name="receipt-outline" size={scale(40)} color="#CCC" />
                <Text style={styles.statusText}>
                  {search.trim() ? "No results found" : "No transactions yet"}
                </Text>
              </View>
            )
          }
          ListFooterComponent={
            filtered.length > 0
              ? loadingMore
                ? (
                  <View style={styles.footerLoader}>
                    <ActivityIndicator size="small" color={COLORS.orange} />
                    <Text style={styles.footerText}>Loading more...</Text>
                  </View>
                )
                : !hasMore
                  ? (
                    <View style={styles.footerLoader}>
                      <Text style={styles.footerText}>You've reached the end</Text>
                    </View>
                  )
                  : null
              : null
          }
        />
      </View>

      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.85}
        onPress={() => setShowModal(true)}
      >
        <Ionicons name="add" size={scale(28)} color={COLORS.white} />
      </TouchableOpacity>

      <AddTransactionModal
        visible={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={refresh}
      />

      <FilterModal
        visible={showFilter}
        onClose={() => setShowFilter(false)}
        onApply={setAppliedFilters}
        initial={appliedFilters}
      />
    </SafeAreaView>
  );
}

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
    paddingBottom: TAB_CLEARANCE,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: scale(20),
    paddingTop: scale(16),
    paddingBottom: scale(12),
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: scale(20),
    fontWeight: "700",
  },

  searchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: scale(20),
    marginBottom: scale(16),
    borderWidth: 1.5,
    borderColor: COLORS.orange,
    borderRadius: scale(12),
    paddingHorizontal: scale(12),
    paddingVertical: scale(10),
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  searchIcon: { marginRight: scale(8) },
  searchInput: {
    flex: 1,
    color: COLORS.white,
    fontSize: scale(14),
    padding: 0,
  },

  card: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: scale(24),
    marginHorizontal: scale(15),
    overflow: "hidden",
  },
  listContent: { paddingVertical: scale(8) },
  separator: {
    height: 1,
    backgroundColor: "#F3F4F6",
    marginHorizontal: scale(16),
  },

  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: scale(10),
    paddingVertical: scale(60),
  },
  statusText: {
    color: COLORS.textGrey,
    fontSize: scale(14),
    marginTop: scale(4),
  },

  footerLoader: {
    paddingVertical: scale(14),
    justifyContent: "center",
    alignItems: "center",
    gap: scale(6),
  },
  footerText: {
    fontSize: scale(12),
    color: COLORS.textGrey,
  },

  fab: {
    position: "absolute",
    bottom: TAB_CLEARANCE! + scale(16),
    right: scale(24),
    width: scale(54),
    height: scale(54),
    borderRadius: scale(27),
    backgroundColor: COLORS.orange,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },

  filterToggleBtn: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    backgroundColor: "rgba(255,255,255,0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  filterBadge: {
    position: "absolute",
    top: scale(1),
    right: scale(1),
    minWidth: scale(14),
    height: scale(14),
    borderRadius: scale(7),
    backgroundColor: COLORS.orange,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: scale(2),
  },
  filterBadgeText: {
    color: "#FFF",
    fontSize: scale(8),
    fontWeight: "700",
  },
});
