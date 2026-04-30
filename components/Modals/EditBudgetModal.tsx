import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { updateBudget } from "../../services/BudgetService";
import { Budget } from "../../types";

type IoniconsName = React.ComponentProps<typeof Ionicons>["name"];

const PRESET_ICONS: IoniconsName[] = [
  "shapes-outline",
  "fast-food-outline",
  "car-outline",
  "home-outline",
  "fitness-outline",
  "cafe-outline",
  "musical-notes-outline",
  "airplane-outline",
  "cart-outline",
  "school-outline",
  "wallet-outline",
  "gift-outline",
  "phone-portrait-outline",
  "shirt-outline",
  "medical-outline",
  "paw-outline",
  "bicycle-outline",
  "restaurant-outline",
  "game-controller-outline",
  "heart-outline",
];

const DEFAULT_ICON: IoniconsName = "wallet-outline";
const ORANGE = "#F97316";

export function EditBudgetModal({
  visible,
  budget,
  onClose,
  onSuccess,
}: {
  visible: boolean;
  budget: Budget;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [amount, setAmount]             = useState(budget.amount.toString());
  const [selectedIcon, setSelectedIcon] = useState<IoniconsName>(
    (budget.icon as IoniconsName) ?? DEFAULT_ICON,
  );
  const [amountFocused, setAmountFocused] = useState(false);
  const [submitting, setSubmitting]       = useState(false);
  const [error, setError]                 = useState<string | null>(null);

  useEffect(() => {
    setAmount(budget.amount.toString());
    setSelectedIcon((budget.icon as IoniconsName) ?? DEFAULT_ICON);
    setError(null);
  }, [budget]);

  const handleClose = () => { setError(null); onClose(); };

  const handleSubmit = async () => {
    const parsed = Number(amount);
    if (!amount || isNaN(parsed) || parsed <= 0) {
      setError("Please enter a valid amount.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await updateBudget(budget.id, { amount: parsed, icon: selectedIcon });
      onSuccess();
    } catch {
      setError("Failed to update budget.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={handleClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          {/* ── Header ── */}
          <View style={styles.header}>
            <Text style={styles.title}>Edit Budget</Text>
            <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
              <Ionicons name="close" size={18} color="#333" />
            </TouchableOpacity>
          </View>

          {/* ── Budget name (read-only) ── */}
          <Text style={styles.budgetName}>{budget.category?.name ?? "Budget"}</Text>

          {/* ── Amount input ── */}
          <Text style={styles.label}>Amount (₹)</Text>
          <View style={[styles.amountWrapper, amountFocused && styles.amountWrapperFocused]}>
            <Text style={styles.amountPrefix}>₹</Text>
            <TextInput
              style={styles.amountInput}
              placeholder="e.g. 15000"
              placeholderTextColor="#bbb"
              keyboardType="decimal-pad"
              value={amount}
              onChangeText={(t) => { setAmount(t); if (error) setError(null); }}
              onFocus={() => setAmountFocused(true)}
              onBlur={() => setAmountFocused(false)}
              underlineColorAndroid="transparent"
            />
          </View>

          {/* ── Icon picker ── */}
          <Text style={styles.label}>Icon</Text>
          <View style={styles.iconPreviewRow}>
            <View style={styles.iconDisplay}>
              <Ionicons name={selectedIcon} size={22} color="#555" />
            </View>
            <Text style={styles.iconPreviewHint}>Selected</Text>
          </View>

          <Text style={styles.pickerLabel}>Pick icon</Text>
          <FlatList
            data={PRESET_ICONS}
            keyExtractor={(item) => item}
            numColumns={5}
            scrollEnabled={false}
            style={styles.iconGrid}
            renderItem={({ item }) => {
              const active = item === selectedIcon;
              return (
                <TouchableOpacity
                  style={[styles.iconOption, active && styles.iconOptionActive]}
                  onPress={() => setSelectedIcon(item)}
                  activeOpacity={0.7}
                >
                  <Ionicons name={item} size={20} color={active ? "#fff" : "#555"} />
                </TouchableOpacity>
              );
            }}
          />

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          {/* ── Confirm button ── */}
          <TouchableOpacity
            style={[styles.confirmBtn, submitting && { opacity: 0.7 }]}
            onPress={handleSubmit}
            disabled={submitting}
            activeOpacity={0.85}
          >
            {submitting ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.confirmBtnText}>Save Changes</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 22,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  title:    { fontSize: 18, fontWeight: "700", color: "#111" },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#F0F0F0",
    alignItems: "center",
    justifyContent: "center",
  },

  budgetName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111",
    marginBottom: 16,
  },

  label: {
    fontSize: 12,
    fontWeight: "600",
    color: "#888",
    marginBottom: 7,
  },

  amountWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 10,
    backgroundColor: "#FAFAFA",
    marginBottom: 16,
  },
  amountWrapperFocused: { borderColor: ORANGE },
  amountPrefix: {
    fontSize: 15,
    fontWeight: "700",
    color: "#aaa",
    marginRight: 6,
  },
  amountInput: {
    flex: 1,
    fontSize: 15,
    color: "#111",
    padding: 0,
  },

  iconPreviewRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  iconDisplay: {
    width: 46,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: ORANGE,
    backgroundColor: "#FAFAFA",
    alignItems: "center",
    justifyContent: "center",
  },
  iconPreviewHint: { fontSize: 12, color: "#aaa" },

  pickerLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#888",
    marginBottom: 8,
  },
  iconGrid: { marginBottom: 16 },
  iconOption: {
    flex: 1,
    margin: 3,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#F4F4F4",
    alignItems: "center",
    justifyContent: "center",
  },
  iconOptionActive: { backgroundColor: "#1E1E1E" },

  errorText: { color: "#ef4444", fontSize: 13, marginBottom: 10 },

  confirmBtn: {
    backgroundColor: ORANGE,
    borderRadius: 14,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmBtnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});
