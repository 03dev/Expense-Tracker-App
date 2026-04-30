import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { COLORS, scale } from "../../constants/Theme";
import { Budget } from "../../types";
import { formatAmount } from "../../utils/formatters";

export function BudgetCard({
  item,
  spentOverride,
}: {
  item: Budget;
  spentOverride?: number;
}) {
  const spent = spentOverride ?? item.spent ?? 0;
  const limit = item.amount;
  const progress = limit > 0 ? Math.min(spent / limit, 1) : 0;
  const isOver = progress >= 1;

  return (
    <View style={styles.budgetCard}>
      <View style={styles.budgetIcon}>
        <Ionicons name="pricetag-outline" size={scale(18)} color={COLORS.orange} />
      </View>
      <Text style={styles.budgetCategory} numberOfLines={1}>{item.category?.name ?? "Unknown"}</Text>
      <Text style={styles.budgetAmounts}>₹{formatAmount(spent)} / ₹{formatAmount(limit)}</Text>
      <View style={styles.progressBg}>
        <View style={[styles.progressFill, { width: `${progress * 100}%`, backgroundColor: isOver ? "#EF4444" : COLORS.orange }]} />
      </View>
      <Text style={[styles.budgetPct, { color: isOver ? "#EF4444" : COLORS.textGrey }]}>{Math.round(progress * 100)}%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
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
});