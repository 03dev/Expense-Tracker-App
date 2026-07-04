import { usePaymentMethods } from "@/hooks/usePaymentMethods";
import { deletePaymentMethod } from "@/services/PaymentMethodService";
import { PaymentMethod } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator, Alert, FlatList, StyleSheet,
  Text, TouchableOpacity, View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type IoniconsName = React.ComponentProps<typeof Ionicons>["name"];

const TYPE_ICONS: Record<PaymentMethod["type"], IoniconsName> = {
  BANK:        "business-outline",
  CASH:        "cash-outline",
  UPI:         "phone-portrait-outline",
  CREDIT_CARD: "card-outline",
  DEBIT_CARD:  "card-outline",
  WALLET:      "wallet-outline",
};

const TYPE_LABELS: Record<PaymentMethod["type"], string> = {
  BANK:        "Bank",
  CASH:        "Cash",
  UPI:         "UPI",
  CREDIT_CARD: "Credit Card",
  DEBIT_CARD:  "Debit Card",
  WALLET:      "Wallet",
};

export default function PaymentMethodsScreen() {
  const router = useRouter();
  const { paymentMethods, loading, error, refetch } = usePaymentMethods();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = (id: string, name: string) => {
    Alert.alert("Delete", `Delete "${name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          setDeletingId(id);
          try {
            await deletePaymentMethod(id);
            refetch();
          } catch {
            Alert.alert("Error", "Could not delete payment method.");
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
        <View style={styles.header}>
          <View style={{ width: 34 }} />
          <Text style={styles.title}>Payment Methods</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
            <Ionicons name="close" size={18} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <View style={styles.listWrapper}>
            {loading ? (
              <ActivityIndicator style={{ marginTop: 32 }} color="#F97316" />
            ) : error ? (
              <Text style={styles.errorText}>{error}</Text>
            ) : (
              <FlatList
                data={paymentMethods}
                keyExtractor={(item) => item.id}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 8 }}
                ListEmptyComponent={
                  <Text style={styles.emptyText}>No payment methods yet.</Text>
                }
                renderItem={({ item }) => (
                  <View style={styles.row}>
                    <View style={styles.iconBox}>
                      <Ionicons name={TYPE_ICONS[item.type]} size={19} color="#fff" />
                    </View>
                    <View style={styles.rowText}>
                      <View style={styles.nameRow}>
                        <Text style={styles.rowName}>{item.name}</Text>
                        {item.isDefault && (
                          <View style={styles.defaultBadge}>
                            <Text style={styles.defaultText}>Default</Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.rowSub}>
                        {TYPE_LABELS[item.type]}
                        {item.lastFourDigits ? ` · ****${item.lastFourDigits}` : ""}
                      </Text>
                    </View>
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

          <View style={styles.cardFooter}>
            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => router.push("/settings/add-payment-method")}
              activeOpacity={0.7}
            >
              <Ionicons name="add" size={18} color="#F97316" />
              <Text style={styles.addBtnText}>Add payment method</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#111111" },
  page: { flex: 1, paddingHorizontal: 16, paddingTop: 20, paddingBottom: 20, justifyContent: "space-between" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 4, marginBottom: 16 },
  title: { flex: 1, color: "#fff", fontSize: 26, fontWeight: "700", textAlign: "center" },
  closeBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: "#2C2C2E", alignItems: "center", justifyContent: "center" },
  card: { height: "72%", backgroundColor: "#fff", borderRadius: 24, paddingHorizontal: 20, paddingTop: 8 },
  listWrapper: { flex: 1 },
  row: { flexDirection: "row", alignItems: "center", paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: "#F97316", gap: 10 },
  iconBox: { width: 42, height: 42, borderRadius: 11, backgroundColor: "#3A3A3C", alignItems: "center", justifyContent: "center" },
  rowText: { flex: 1 },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  rowName: { color: "#111", fontSize: 15, fontWeight: "600" },
  rowSub: { color: "#999", fontSize: 12, marginTop: 2 },
  defaultBadge: { backgroundColor: "#F97316", borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  defaultText: { color: "#fff", fontSize: 10, fontWeight: "700" },
  actionBtn: { padding: 4 },
  cardFooter: { paddingVertical: 14, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: "#EBEBEB" },
  addBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderWidth: 1.5, borderColor: "#F97316", borderRadius: 14, paddingVertical: 13 },
  addBtnText: { color: "#F97316", fontSize: 14, fontWeight: "600" },
  emptyText: { color: "#aaa", textAlign: "center", marginTop: 40, fontSize: 14 },
  errorText: { color: "#ef4444", marginTop: 16 },
});