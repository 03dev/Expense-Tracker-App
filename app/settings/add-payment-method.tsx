import { createPaymentMethod, CreatePaymentMethodPayload } from "@/services/PaymentMethodService";
import { usePaymentMethodStore } from "@/store/usePaymentMethodStore";
import { PaymentMethod } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator, Alert, ScrollView, StyleSheet,
  Text, TextInput, TouchableOpacity, View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type IoniconsName = React.ComponentProps<typeof Ionicons>["name"];

const BG     = "#111111";
const CARD   = "#1C1C1E";
const BORDER = "#2C2C2E";
const ORANGE = "#F97316";

const TYPES: { value: PaymentMethod["type"]; label: string; icon: IoniconsName }[] = [
  { value: "BANK",        label: "Bank",        icon: "business-outline" },
  { value: "CASH",        label: "Cash",        icon: "cash-outline" },
  { value: "UPI",         label: "UPI",         icon: "phone-portrait-outline" },
  { value: "CREDIT_CARD", label: "Credit Card", icon: "card-outline" },
  { value: "DEBIT_CARD",  label: "Debit Card",  icon: "card-outline" },
  { value: "WALLET",      label: "Wallet",      icon: "wallet-outline" },
];

export default function AddPaymentMethodScreen() {
  const router = useRouter();

  const [name, setName]                   = useState("");
  const [selectedType, setSelectedType]   = useState<PaymentMethod["type"] | null>(null);
  const [lastFour, setLastFour]           = useState("");
  const [isDefault, setIsDefault]         = useState(false);
  const [loading, setLoading]             = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Validation", "Please enter a name.");
      return;
    }
    if (!selectedType) {
      Alert.alert("Validation", "Please select a type.");
      return;
    }
    if (lastFour && lastFour.length !== 4) {
      Alert.alert("Validation", "Last 4 digits must be exactly 4 numbers.");
      return;
    }

    setLoading(true);
    try {
      const payload: CreatePaymentMethodPayload = {
        name: name.trim(),
        type: selectedType,
        isDefault,
        ...(lastFour && { lastFourDigits: lastFour }),
      };
      await createPaymentMethod(payload);
      usePaymentMethodStore.getState().clearAll();
      router.back();
    } catch {
      Alert.alert("Error", "Could not save payment method. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <View style={{ width: 34 }} />
        <Text style={styles.title}>Add Payment Method</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <Ionicons name="close" size={18} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Name */}
        <Text style={styles.label}>Name</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. HDFC Bank, PhonePe"
          placeholderTextColor="#666"
          value={name}
          onChangeText={setName}
        />

        {/* Type */}
        <Text style={styles.label}>Type</Text>
        <View style={styles.typeGrid}>
          {TYPES.map((t) => {
            const selected = selectedType === t.value;
            return (
              <TouchableOpacity
                key={t.value}
                style={[styles.typeCard, selected && styles.typeCardSelected]}
                onPress={() => setSelectedType(t.value)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={t.icon}
                  size={22}
                  color={selected ? "#fff" : "#888"}
                />
                <Text style={[styles.typeLabel, selected && styles.typeLabelSelected]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Last 4 digits — only for BANK, CREDIT_CARD, DEBIT_CARD */}
        {(selectedType === "BANK" || selectedType === "CREDIT_CARD" || selectedType === "DEBIT_CARD") && (
          <>
            <Text style={styles.label}>Last 4 Digits (optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 1234"
              placeholderTextColor="#666"
              value={lastFour}
              onChangeText={(v) => setLastFour(v.replace(/\D/g, "").slice(0, 4))}
              keyboardType="numeric"
              maxLength={4}
            />
          </>
        )}

        {/* Default toggle */}
        <TouchableOpacity
          style={styles.defaultRow}
          onPress={() => setIsDefault(!isDefault)}
          activeOpacity={0.7}
        >
          <View style={styles.defaultText}>
            <Text style={styles.defaultTitle}>Set as default</Text>
            <Text style={styles.defaultSub}>Used automatically when adding transactions</Text>
          </View>
          <View style={[styles.checkbox, isDefault && styles.checkboxChecked]}>
            {isDefault && <Ionicons name="checkmark" size={14} color="#fff" />}
          </View>
        </TouchableOpacity>
      </ScrollView>

      {/* Save button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.saveBtn, loading && { opacity: 0.7 }]}
          onPress={handleSave}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveBtnText}>Save</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: BG },
  header:  { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 20, marginBottom: 8 },
  title:   { flex: 1, color: "#fff", fontSize: 22, fontWeight: "700", textAlign: "center" },
  closeBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: "#2C2C2E", alignItems: "center", justifyContent: "center" },

  scroll:  { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 32 },

  label: { color: "#aaa", fontSize: 13, fontWeight: "600", marginBottom: 8, marginTop: 20 },

  input: {
    backgroundColor: CARD,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: "#fff",
    fontSize: 15,
  },

  typeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  typeCard: {
    width: "30%",
    backgroundColor: CARD,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    gap: 6,
  },
  typeCardSelected: { backgroundColor: ORANGE, borderColor: ORANGE },
  typeLabel:        { color: "#888", fontSize: 12, fontWeight: "600" },
  typeLabelSelected: { color: "#fff" },

  defaultRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CARD,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 16,
    marginTop: 20,
    gap: 14,
  },
  defaultText:  { flex: 1 },
  defaultTitle: { color: "#fff", fontSize: 15, fontWeight: "600" },
  defaultSub:   { color: "#666", fontSize: 12, marginTop: 3 },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: "#444",
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: { backgroundColor: ORANGE, borderColor: ORANGE },

  footer: { paddingHorizontal: 20, paddingBottom: 110, paddingTop: 12 },
  saveBtn: {
    backgroundColor: ORANGE,
    borderRadius: 16,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtnText: { color: "#fff", fontWeight: "700", fontSize: 17 },
});