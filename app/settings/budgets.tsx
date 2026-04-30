import { AddBudgetModal } from "@/components/Modals/AddBudgetModal";
import { EditBudgetModal } from "@/components/Modals/EditBudgetModal";
import { useBudget } from "@/hooks/useBudget";
import { deleteBudget } from "@/services/BudgetService";
import { Budget } from "@/types";
import { formatAmount } from "@/utils/formatters";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type IoniconsName = React.ComponentProps<typeof Ionicons>["name"];

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function BudgetIconBox({ icon }: { icon?: string | null }) {
  const name = (icon ?? "wallet-outline") as IoniconsName;
  return (
    <View style={styles.iconBox}>
      <Ionicons name={name} size={19} color="#fff" />
    </View>
  );
}

export default function BudgetsSettingsScreen() {
  const router = useRouter();
  const { budgets, loading, error, refetch } = useBudget();
  const [showAddModal, setShowAddModal]   = useState(false);
  const [editTarget,   setEditTarget]     = useState<Budget | null>(null);
  const [deletingId,   setDeletingId]     = useState<string | null>(null);

  const handleDelete = (id: string, label: string) => {
    Alert.alert("Delete budget", `Delete budget for "${label}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          setDeletingId(id);
          try {
            await deleteBudget(id);
            refetch();
          } catch {
            Alert.alert("Error", "Could not delete budget.");
          } finally {
            setDeletingId(null);
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.page}>

        {/* ── Header on dark background ── */}
        <View style={styles.header}>
          <View style={{ width: 34 }} />
          <Text style={styles.title}>Budgets</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
            <Ionicons name="close" size={18} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* ── White card: list + footer ── */}
        <View style={styles.card}>
          <View style={styles.listWrapper}>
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
                  <Text style={styles.emptyText}>No budgets yet. Tap + to create one.</Text>
                }
                renderItem={({ item }) => {
                  const categoryName = item.category?.name ?? "Uncategorized";
                  const monthName    = MONTH_NAMES[(item.month ?? 1) - 1];
                  const sub          = `₹${formatAmount(item.amount)} · ${monthName} ${item.year}`;

                  return (
                    <View style={styles.row}>
                      <BudgetIconBox icon={item.icon} />
                      <View style={styles.rowText}>
                        <Text style={styles.rowName}>{categoryName}</Text>
                        <Text style={styles.rowSub}>{sub}</Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => setEditTarget(item)}
                        style={styles.actionBtn}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Ionicons name="pencil-outline" size={17} color="#888" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleDelete(item.id, categoryName)}
                        disabled={deletingId === item.id}
                        style={styles.actionBtn}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        {deletingId === item.id ? (
                          <ActivityIndicator size="small" color="#ef4444" />
                        ) : (
                          <Ionicons name="trash-outline" size={17} color="#ef4444" />
                        )}
                      </TouchableOpacity>
                    </View>
                  );
                }}
              />
            )}
          </View>

          {/* Fixed footer */}
          <View style={styles.cardFooter}>
            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => setShowAddModal(true)}
              activeOpacity={0.7}
            >
              <Ionicons name="add" size={18} color="#F97316" />
              <Text style={styles.addBtnText}>Add new budget</Text>
            </TouchableOpacity>
          </View>
        </View>

      </View>

      <AddBudgetModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={() => { setShowAddModal(false); refetch(); }}
      />

      {editTarget && (
        <EditBudgetModal
          visible
          budget={editTarget}
          onClose={() => setEditTarget(null)}
          onSuccess={() => { setEditTarget(null); refetch(); }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#111111" },
  page: { flex: 1, paddingHorizontal: 16, paddingTop: 20, paddingBottom: 20, justifyContent: "space-between" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    marginBottom: 16,
  },
  title: { flex: 1, color: "#fff", fontSize: 26, fontWeight: "700", textAlign: "center" },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#2C2C2E",
    alignItems: "center",
    justifyContent: "center",
  },

  card: {
    height: "72%",
    backgroundColor: "#fff",
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  listWrapper: { flex: 1 },

  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: "#F97316",
    gap: 10,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 11,
    backgroundColor: "#3A3A3C",
    alignItems: "center",
    justifyContent: "center",
  },
  rowText:   { flex: 1 },
  rowName:   { color: "#111", fontSize: 15, fontWeight: "600" },
  rowSub:    { color: "#999", fontSize: 12, marginTop: 2 },
  actionBtn: { padding: 4 },

  cardFooter: {
    paddingVertical: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#EBEBEB",
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1.5,
    borderColor: "#F97316",
    borderRadius: 14,
    paddingVertical: 13,
  },
  addBtnText: { color: "#F97316", fontSize: 14, fontWeight: "600" },

  emptyText: { color: "#aaa", textAlign: "center", marginTop: 40, fontSize: 14 },
  errorText: { color: "#ef4444", marginTop: 16 },
});
