import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Dimensions, StyleSheet, Text, View } from "react-native";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 48) / 2; // Accounting for screen padding and gap

interface BudgetCardProps {
  category: string;
  spent: number;
  limit: number;
}

// Helper to map category names to icons
const getCategoryIcon = (name: string): any => {
  const lowerName = name.toLowerCase();
  if (lowerName.includes("food")) return "restaurant-outline";
  if (lowerName.includes("rent")) return "home-outline";
  if (lowerName.includes("transport")) return "car-outline";
  if (lowerName.includes("shopping")) return "cart-outline";
  return "apps-outline"; // Default icon
};

export const BudgetCard = ({ category, spent, limit }: BudgetCardProps) => {
  const percentage = Math.min(spent / limit, 1); // Cap at 100%
  const displayPercentage = Math.round((spent / limit) * 100);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.iconCircle}>
          <Ionicons name={getCategoryIcon(category)} size={20} color="#000" />
        </View>
        <Text style={styles.categoryTitle} numberOfLines={1}>
          {category}
        </Text>
      </View>

      <View style={styles.amountRow}>
        <Text style={styles.spentText}>₹ {spent.toLocaleString()}</Text>
        <Text style={styles.limitText}>/₹ {limit.toLocaleString()}</Text>
      </View>

      <View style={styles.progressContainer}>
        <View style={styles.progressBase}>
          <View
            style={[styles.progressBar, { width: `${percentage * 100}%` }]}
          />
        </View>
        <Text style={styles.percentageLabel}>{displayPercentage}%</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 14,
    borderWidth: 1.5,
    borderColor: "#FF8A00", // Your orange accent
    marginBottom: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#000",
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#000",
    flex: 1,
  },
  amountRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 12,
  },
  spentText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
  },
  limitText: {
    fontSize: 12,
    color: "#888",
    marginLeft: 2,
  },
  progressContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  progressBase: {
    flex: 1,
    height: 6,
    backgroundColor: "#E0E0E0",
    borderRadius: 3,
    marginRight: 8,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#000",
    borderRadius: 3,
  },
  percentageLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#000",
    width: 30,
    textAlign: "right",
  },
});
