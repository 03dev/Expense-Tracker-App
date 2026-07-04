import { fetchBudgets } from "@/services/BudgetService";
import { Budget } from "@/types";
import { formatAmount } from "@/utils/formatters";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator, FlatList, StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type IoniconsName = React.ComponentProps<typeof Ionicons>["name"];

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function BudgetIconBox({ icon }: { icon?: string | null }) {
  const name = (icon ?? "wallet-outline") as IoniconsName;
  return (
    <View style={styles.iconBox}>
      <Ionicons name={name} size={19} color="#fff" />
    </View>
  );
}

export default function BudgetHistoryDetailScreen() {
  const router = useRouter();
  const { month, year } = useLocalSearchParams<{ month: string; year: string }>();

  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchBudgets({ month: Number(month), year: Number(year) })
      .then(setBudgets)
      .catch(() => setError("Failed to load budgets."))
      .finally(() => setLoading(false));
  }, [month, year]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.page}>
        <View style={styles.header}>
          <View style={{ width: 34 }} />
          <Text style={styles.title}>
            {MONTH_NAMES[Number(month) - 1]} {year}
          </Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
            <Ionicons name="close" size={18} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          {loading ? (
            <ActivityIndicator style={{ marginTop: 32 }} color="#F97316" />
          ) : error ? (
            <Text style={styles.errorText}>{error}</Text>
          ) : (
            <FlatList
              data={budgets}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 8 }}
              ListEmptyComponent={
                <Text style={styles.emptyText}>No budgets for this month.</Text>
              }
              renderItem={({ item }) => {
                const categoryName = item.category?.name ?? "Uncategorized";
                const spent = item.spent ?? 0;
                const remaining = item.remaining ?? Number(item.amount);
                const percentage = Math.min((spent / Number(item.amount)) * 100, 100);
                const isExceeded = spent > Number(item.amount);

                return (
                  <View style={styles.row}>
                    <BudgetIconBox icon={item.icon} />
                    <View style={styles.rowContent}>
                      <View style={styles.rowTop}>
                        <Text style={styles.rowName}>{categoryName}</Text>
                        <Text style={[styles.rowAmount, isExceeded && styles.rowAmountExceeded]}>
                          ₹{formatAmount(spent)} / ₹{formatAmount(item.amount)}
                        </Text>
                      </View>
                      <View style={styles.progressBar}>
                        <View
                          style={[
                            styles.progressFill,
                            { width: `${percentage}%` as any },
                            isExceeded && styles.progressExceeded,
                          ]}
                        />
                      </View>
                      <Text style={styles.rowSub}>
                        {isExceeded
                          ? `Exceeded by ₹${formatAmount(Math.abs(remaining))}`
                          : `₹${formatAmount(remaining)} remaining`}
                      </Text>
                    </View>
                  </View>
                );
              }}
            />
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#111111" },
  page: { flex: 1, paddingHorizontal: 16, paddingTop: 20, paddingBottom: 20 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 4, marginBottom: 16 },
  title: { flex: 1, color: "#fff", fontSize: 22, fontWeight: "700", textAlign: "center" },
  closeBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: "#2C2C2E", alignItems: "center", justifyContent: "center" },
  card: { flex: 1, backgroundColor: "#fff", borderRadius: 24, paddingHorizontal: 20, paddingTop: 8 },
  row: { flexDirection: "row", alignItems: "flex-start", paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#F0F0F0", gap: 12 },
  iconBox: { width: 42, height: 42, borderRadius: 11, backgroundColor: "#3A3A3C", alignItems: "center", justifyContent: "center" },
  rowContent: { flex: 1 },
  rowTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  rowName: { color: "#111", fontSize: 15, fontWeight: "600" },
  rowAmount: { color: "#555", fontSize: 13, fontWeight: "500" },
  rowAmountExceeded: { color: "#ef4444" },
  progressBar: { height: 6, backgroundColor: "#F0F0F0", borderRadius: 3, overflow: "hidden", marginBottom: 4 },
  progressFill: { height: "100%", backgroundColor: "#F97316", borderRadius: 3 },
  progressExceeded: { backgroundColor: "#ef4444" },
  rowSub: { color: "#999", fontSize: 12 },
  emptyText: { color: "#aaa", textAlign: "center", marginTop: 40, fontSize: 14 },
  errorText: { color: "#ef4444", marginTop: 16 },
});