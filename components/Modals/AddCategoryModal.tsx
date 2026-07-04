import { useCategoryStore } from "@/store/useCategoryStore";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { createCategory } from "../../services/CategoryService";
import { IconPickerModal } from "./IconPickerModal";

type IoniconsName = React.ComponentProps<typeof Ionicons>["name"];

const DEFAULT_ICON: IoniconsName = "shapes-outline";
const ORANGE = "#F97316";

export function AddCategoryModal({
  visible,
  onClose,
  onSuccess,
}: {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [name, setName]                   = useState("");
  const [selectedIcon, setSelectedIcon]   = useState<IoniconsName>(DEFAULT_ICON);
  const [nameFocused, setNameFocused]     = useState(false);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [submitting, setSubmitting]       = useState(false);
  const [error, setError]                 = useState<string | null>(null);

  const reset = () => {
    setName("");
    setSelectedIcon(DEFAULT_ICON);
    setError(null);
  };

  const handleClose = () => { reset(); onClose(); };

  const handleSubmit = async () => {
    if (!name.trim()) { setError("Category name is required."); return; }
    setSubmitting(true);
    setError(null);
    try {
      await createCategory({ name: name.trim(), icon: selectedIcon });
      useCategoryStore.getState().clearAll();
      reset();
      onSuccess();
    } catch {
      setError("Failed to create category.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Modal visible={visible} animationType="slide" transparent onRequestClose={handleClose}>
        <View style={styles.overlay}>
          <View style={styles.card}>
            {/* ── Header ── */}
            <View style={styles.header}>
              <Text style={styles.title}>Create category</Text>
              <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
                <Ionicons name="close" size={18} color="#333" />
              </TouchableOpacity>
            </View>

            {/* ── Form row: Icon + Name ── */}
            <View style={styles.formRow}>
              <View style={styles.formCol}>
                <Text style={styles.label}>Icon</Text>
                <TouchableOpacity
                  style={styles.iconDisplay}
                  onPress={() => setShowIconPicker(true)}
                  activeOpacity={0.7}
                >
                  <Ionicons name={selectedIcon} size={22} color="#555" />
                  <View style={styles.iconEditBadge}>
                    <Ionicons name="pencil" size={8} color="#fff" />
                  </View>
                </TouchableOpacity>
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
                  autoFocus
                />
              </View>
            </View>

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

            {/* ── Create button ── */}
            <TouchableOpacity
              style={[styles.createBtn, submitting && { opacity: 0.7 }]}
              onPress={handleSubmit}
              disabled={submitting}
              activeOpacity={0.85}
            >
              {submitting ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.createBtnText}>Create</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <IconPickerModal
        visible={showIconPicker}
        value={selectedIcon}
        onSelect={setSelectedIcon}
        onClose={() => setShowIconPicker(false)}
      />
    </>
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
  iconEditBadge: {
    position: "absolute",
    bottom: -4,
    right: -4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: ORANGE,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#fff",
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

  createBtn: {
    backgroundColor: ORANGE,
    borderRadius: 14,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  createBtnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});
