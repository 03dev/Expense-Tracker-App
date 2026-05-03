import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { COLORS, scale } from "../../constants/Theme";
import { Transaction } from "../../types";
import { formatAmount, formatDate } from "../../utils/formatters";

export function TransactionItem({ item }: { item: Transaction }) {
  const isIncome = item.type === "INCOME";
  const displayName = item.merchant ?? item.note ?? "Transaction";

  return (
    <TouchableOpacity
      style={styles.txRow}
      activeOpacity={0.7}
      onPress={() => router.push(`/transaction/${item.id}`)}
    >
      <View
        style={[
          styles.txIcon,
          { backgroundColor: isIncome ? "#DCFCE7" : "#FEE2E2" },
        ]}
      >
        <Ionicons
          name={isIncome ? "arrow-down" : "arrow-up"}
          size={scale(16)}
          color={isIncome ? COLORS.income : COLORS.orange}
        />
      </View>

      <View style={styles.txInfo}>
        <Text style={styles.txTitle} numberOfLines={1}>
          {displayName}
        </Text>
        <Text style={styles.txDate}>{formatDate(item.date)}</Text>
      </View>

      <View style={styles.txRight}>
        <Text
          style={[
            styles.txAmount,
            { color: isIncome ? COLORS.income : COLORS.orange },
          ]}
        >
          {isIncome ? "+" : "-"}₹{formatAmount(item.amount)}
        </Text>
        <Text style={styles.txCategory}>
          {item.category?.name ?? "Uncategorized"}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

// Extract styles specific to the row here...
const styles = StyleSheet.create({
  txRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: scale(16),
    paddingVertical: scale(12),
    gap: scale(12),
  },
  txIcon: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    justifyContent: "center",
    alignItems: "center",
  },
  txInfo: { flex: 1 },
  txTitle: { fontSize: scale(14), fontWeight: "600", color: COLORS.text },
  txDate: { fontSize: scale(12), color: COLORS.textGrey, marginTop: scale(2) },
  txRight: { alignItems: "flex-end" },
  txAmount: { fontSize: scale(14), fontWeight: "700" },
  txCategory: {
    fontSize: scale(11),
    color: COLORS.textGrey,
    marginTop: scale(2),
  },
});
