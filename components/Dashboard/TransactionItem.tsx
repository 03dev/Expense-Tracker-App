import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { COLORS, scale } from "@/constants/Theme";
import { RecentTransaction } from "@/types";
import { formatAmount } from "@/utils/formatters";

interface Props {
  item: RecentTransaction;
  onPress?: () => void;
}

export const TransactionItem = ({ item, onPress }: Props) => {
  const title = item.merchant?.trim() || item.note?.trim() || "Transaction";

  const Row = onPress ? TouchableOpacity : View;
  const rowProps = onPress
    ? { activeOpacity: 0.7 as const, onPress }
    : {};

  return (
    <Row style={styles.transactionRow} {...rowProps}>
      <View style={styles.transactionIconCircle}>
        <Ionicons
          name={item.type === "INCOME" ? "arrow-down" : "arrow-up"}
          size={scale(14)}
          color="#FFF"
        />
      </View>

      <View style={styles.transactionInfo}>
        <Text style={styles.transactionTitle} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.transactionCategory}>
          {item.category?.name ?? "Uncategorized"}
        </Text>
      </View>

      <Text
        style={[
          styles.transactionAmount,
          { color: item.type === "INCOME" ? "#A8F0C6" : "#FFB3A7" },
        ]}
      >
        {item.type === "INCOME" ? "+" : "-"}₹
        {formatAmount(item.amount)}
      </Text>
    </Row>
  );
};

const styles = StyleSheet.create({
  transactionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(10),
    marginBottom: scale(10),
  },
  transactionIconCircle: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  transactionInfo: {
    flex: 1,
  },
  transactionTitle: {
    color: COLORS.white,
    fontSize: scale(13),
    fontWeight: "600",
  },
  transactionCategory: {
    color: "rgba(255,255,255,0.6)",
    fontSize: scale(12),
    marginTop: scale(2),
  },
  transactionAmount: {
    fontSize: scale(14),
    fontWeight: "700",
  },
});
