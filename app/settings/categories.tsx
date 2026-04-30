import { AddCategoryModal } from "@/components/Modals/AddCategoryModal";
import { EditCategoryModal } from "@/components/Modals/EditCategoryModal";
import { useCategories } from "@/hooks/useCategories";
import { deleteCategory } from "@/services/CategoryService";
import { Category } from "@/types";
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

function CategoryIconBox({ icon }: { icon?: string | null }) {
  const name = (icon ?? "shapes-outline") as IoniconsName;
  return (
    <View style={styles.iconBox}>
      <Ionicons name={name} size={19} color="#fff" />
    </View>
  );
}

export default function CategoriesSettingsScreen() {
  const router = useRouter();
  const { categories, loading, error, refetch } = useCategories();
  const [showAddModal, setShowAddModal] = useState(false);
  const [editTarget, setEditTarget]     = useState<Category | null>(null);
  const [deletingId, setDeletingId]     = useState<string | null>(null);

  const handleDelete = (id: string, name: string) => {
    Alert.alert("Delete category", `Delete "${name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          setDeletingId(id);
          try {
            await deleteCategory(id);
            refetch();
          } catch {
            Alert.alert("Error", "Could not delete category.");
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
          <Text style={styles.title}>Categories</Text>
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
                data={categories}
                keyExtractor={(item) => item.id}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 8 }}
                ListEmptyComponent={
                  <Text style={styles.emptyText}>No categories yet. Tap + to create one.</Text>
                }
                renderItem={({ item }) => (
                  <View style={styles.row}>
                    <CategoryIconBox icon={item.icon} />
                    <View style={styles.rowText}>
                      <Text style={styles.rowName}>{item.name}</Text>
                      <Text style={styles.rowSub}>{item._count?.transactions ?? 0} transactions</Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => setEditTarget(item)}
                      style={styles.actionBtn}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Ionicons name="pencil-outline" size={17} color="#888" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleDelete(item.id, item.name)}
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
                )}
              />
            )}
          </View>

          {/* Fixed footer — always at bottom of card */}
          <View style={styles.cardFooter}>
            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => setShowAddModal(true)}
              activeOpacity={0.7}
            >
              <Ionicons name="add" size={18} color="#F97316" />
              <Text style={styles.addBtnText}>Add new category</Text>
            </TouchableOpacity>
          </View>
        </View>

      </View>

      <AddCategoryModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={() => { setShowAddModal(false); refetch(); }}
      />

      {editTarget && (
        <EditCategoryModal
          visible
          category={editTarget}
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

  /* Header sits on the dark background */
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

  /* White card — fixed height so footer stays put */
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
