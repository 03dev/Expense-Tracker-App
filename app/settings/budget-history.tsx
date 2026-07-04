import { BudgetHistoryMonth, fetchBudgetHistory } from "@/services/BudgetService";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator, FlatList, StyleSheet,
  Text, TouchableOpacity, View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function BudgetHistoryScreen() {
  const router = useRouter();
  const [history, setHistory] = useState<BudgetHistoryMonth[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchBudgetHistory()
      .then(setHistory)
      .catch(() => setError("Failed to load budget history"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.page}>
        <View style={styles.header}>
          <View style={{ width: 34 }} />
          <Text style={styles.title}>Budget History</Text>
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
              data={history}
              keyExtractor={(item) => `${item.year}-${item.month}`}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 8 }}
              ListEmptyComponent={
                <Text style={styles.emptyText}>No budget history yet.</Text>
              }
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.row}
                  activeOpacity={0.7}
                  onPress={() =>
                    router.push({
                      pathname: "/settings/budget-history-detail",
                      params: { month: item.month, year: item.year },
                    })
                  }
                >
                  <View style={styles.iconBox}>
                    <Ionicons name="calendar-outline" size={19} color="#fff" />
                  </View>
                  <View style={styles.rowText}>
                    <Text style={styles.rowName}>
                      {MONTH_NAMES[item.month - 1]} {item.year}
                    </Text>
                    <Text style={styles.rowSub}>Tap to view budgets</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="#ccc" />
                </TouchableOpacity>
              )}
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
  title: { flex: 1, color: "#fff", fontSize: 26, fontWeight: "700", textAlign: "center" },
  closeBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: "#2C2C2E", alignItems: "center", justifyContent: "center" },
  card: { flex: 1, backgroundColor: "#fff", borderRadius: 24, paddingHorizontal: 20, paddingTop: 8 },
  row: { flexDirection: "row", alignItems: "center", paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: "#F97316", gap: 10 },
  iconBox: { width: 42, height: 42, borderRadius: 11, backgroundColor: "#3A3A3C", alignItems: "center", justifyContent: "center" },
  rowText: { flex: 1 },
  rowName: { color: "#111", fontSize: 15, fontWeight: "600" },
  rowSub: { color: "#999", fontSize: 12, marginTop: 2 },
  emptyText: { color: "#aaa", textAlign: "center", marginTop: 40, fontSize: 14 },
  errorText: { color: "#ef4444", marginTop: 16 },
});