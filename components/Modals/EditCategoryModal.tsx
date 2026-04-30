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
import { updateCategory } from "../../services/CategoryService";
import { Category } from "../../types";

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

const DEFAULT_ICON: IoniconsName = "shapes-outline";
const ORANGE = "#F97316";

export function EditCategoryModal({
  visible,
  category,
  onClose,
  onSuccess,
}: {
  visible: boolean;
  category: Category;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [name, setName]                 = useState(category.name);
  const [selectedIcon, setSelectedIcon] = useState<IoniconsName>(
    (category.icon as IoniconsName) ?? DEFAULT_ICON
  );
  const [nameFocused, setNameFocused]   = useState(false);
  const [submitting, setSubmitting]     = useState(false);
  const [error, setError]               = useState<string | null>(null);

  // Sync if a different category is opened
  useEffect(() => {
    setName(category.name);
    setSelectedIcon((category.icon as IoniconsName) ?? DEFAULT_ICON);
    setError(null);
  }, [category]);

  const handleClose = () => { setError(null); onClose(); };

  const handleSubmit = async () => {
    if (!name.trim()) { setError("Category name is required."); return; }
    setSubmitting(true);
    setError(null);
    try {
      await updateCategory(category.id, { name: name.trim(), icon: selectedIcon });
      onSuccess();
    } catch {
      setError("Failed to update category.");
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
            <Text style={styles.title}>Edit Category</Text>
            <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
              <Ionicons name="close" size={18} color="#333" />
            </TouchableOpacity>
          </View>

          {/* ── Form row: Icon + Name ── */}
          <View style={styles.formRow}>
            <View style={styles.formCol}>
              <Text style={styles.label}>Icon</Text>
              <View style={styles.iconDisplay}>
                <Ionicons name={selectedIcon} size={22} color="#555" />
              </View>
            </View>
            <View style={[styles.formCol, { flex: 1 }]}>
              <Text style={styles.label}>Name</Text>
              <TextInput
                style={[styles.nameInput, nameFocused && styles.nameInputFocused]}
                placeholder="e.g. Snacks"
                placeholderTextColor="#bbb"
                value={name}
                onChangeText={(t) => { setName(t); if (error) setError(null); }}
                onFocus={() => setNameFocused(true)}
                onBlur={() => setNameFocused(false)}
              />
            </View>
          </View>

          {/* ── Icon picker grid ── */}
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

          {/* ── Preview ── */}
          <Text style={styles.pickerLabel}>Preview</Text>
          <View style={styles.preview}>
            <View style={styles.previewIconBox}>
              <Ionicons name={selectedIcon} size={18} color="#fff" />
            </View>
            <View>
              <Text style={styles.previewName}>{name.trim() || "Category name"}</Text>
              <Text style={styles.previewSub}>0 transactions</Text>
            </View>
          </View>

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
              <Text style={styles.confirmBtnText}>Confirm</Text>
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
    marginBottom: 18,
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

  formRow: { flexDirection: "row", gap: 14, marginBottom: 16 },
  formCol:  {},
  label:    { fontSize: 12, fontWeight: "600", color: "#888", marginBottom: 7 },
  iconDisplay: {
    width: 56,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    backgroundColor: "#FAFAFA",
    alignItems: "center",
    justifyContent: "center",
  },
  nameInput: {
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 10,
    fontSize: 14,
    color: "#111",
    backgroundColor: "#FAFAFA",
  },
  nameInputFocused: { borderColor: ORANGE },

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

  preview: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#F8F8F8",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  previewIconBox: {
    width: 38,
    height: 38,
    borderRadius: 9,
    backgroundColor: "#1E1E1E",
    alignItems: "center",
    justifyContent: "center",
  },
  previewName: { color: "#111", fontSize: 14, fontWeight: "600" },
  previewSub:  { color: "#999", fontSize: 12, marginTop: 2 },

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
