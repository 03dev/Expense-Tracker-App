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
import { COLORS, scale } from "@/constants/Theme";
import { useTransactions } from "@/hooks/useTransactions";
import { Transaction } from "@/types";
import { styles } from "./transactions.styles";

const getDateRange = (range: DateRangeKey, from: string, to: string) => {
  if (!range) return { startDate: undefined, endDate: undefined, clientEnd: undefined };
  if (range === "custom") {
    return { startDate: from || undefined, endDate: to || undefined, clientEnd: to || undefined };
  }
  const months = ({ "1m": 1, "3m": 3, "6m": 6, "1y": 12 } as Record<string, number>)[range];
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - months, now.getDate());
  // Send tomorrow as endDate so the API includes today's transactions (exclusive upper bound)
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return {
    startDate: toLocalISO(start),
    endDate: toLocalISO(tomorrow),
    clientEnd: toLocalISO(now),   // used for client-side filtering (inclusive)
  };
};

export default function TransactionsScreen() {
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState<FilterValues>(DEFAULT_FILTERS);

  const activeFilterCount = [
    appliedFilters.amount,
    appliedFilters.txType !== "ALL" ? appliedFilters.txType : null,
    appliedFilters.dateRange,
  ].filter(Boolean).length;

  const { startDate, endDate, clientEnd } = useMemo(
    () => getDateRange(appliedFilters.dateRange, appliedFilters.customFrom, appliedFilters.customTo),
    [appliedFilters.dateRange, appliedFilters.customFrom, appliedFilters.customTo],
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
    refetch,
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
          case "0-1000":       return t.amount <= 1000;
          case "1000-10000":   return t.amount > 1000  && t.amount <= 10000;
          case "10000-100000": return t.amount > 10000 && t.amount <= 100000;
          case "100000+":      return t.amount > 100000;
          default:             return true;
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
        {loading && (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={COLORS.orange} />
            <Text style={styles.statusText}>Loading transactions…</Text>
          </View>
        )}
        {!loading && error && (
          <View style={styles.centered}>
            <Ionicons name="cloud-offline-outline" size={scale(40)} color="#CCC" />
            <Text style={styles.statusText}>{error}</Text>
          </View>
        )}
        {!loading && !error && filtered.length === 0 && (
          <View style={styles.centered}>
            <Ionicons name="receipt-outline" size={scale(40)} color="#CCC" />
            <Text style={styles.statusText}>
              {search.trim() ? "No results found" : "No transactions yet"}
            </Text>
          </View>
        )}
        {!loading && !error && filtered.length > 0 && (
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <TransactionItem item={item} />}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            onEndReached={loadMore}
            onEndReachedThreshold={0.4}
            onRefresh={refresh}
            refreshing={refreshing}
            ListFooterComponent={
              loadingMore ? (
                <View style={styles.footerLoader}>
                  <ActivityIndicator size="small" color={COLORS.orange} />
                  <Text style={styles.footerText}>Loading more...</Text>
                </View>
              ) : !hasMore ? (
                <View style={styles.footerLoader}>
                  <Text style={styles.footerText}>You've reached the end</Text>
                </View>
              ) : null
            }
          />
        )}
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
        onSuccess={refetch}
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
