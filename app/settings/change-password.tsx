import api from "@/services/api";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const BG     = "#111111";
const ORANGE = "#F97316";

type FieldKey = "current" | "next" | "confirm";

// ─── Sub-component ────────────────────────────────────────────────────────────
function PasswordField({
  label,
  value,
  placeholder,
  visible,
  error,
  onChangeText,
  onToggle,
}: {
  label: string;
  value: string;
  placeholder: string;
  visible: boolean;
  error?: string;
  onChangeText: (t: string) => void;
  onToggle: () => void;
}) {
  return (
    <View style={field.wrap}>
      <Text style={field.label}>{label}</Text>
      <View style={[field.row, error ? field.rowError : null]}>
        <TextInput
          style={field.input}
          secureTextEntry={!visible}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <TouchableOpacity
          onPress={onToggle}
          style={field.eye}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons
            name={visible ? "eye-off-outline" : "eye-outline"}
            size={18}
            color="#9CA3AF"
          />
        </TouchableOpacity>
      </View>
      {error ? (
        <View style={field.errorRow}>
          <Ionicons name="alert-circle-outline" size={13} color="#ef4444" />
          <Text style={field.errorText}>{error}</Text>
        </View>
      ) : null}
    </View>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────
export default function ChangePasswordScreen() {
  const router = useRouter();

  const [values, setValues] = useState<Record<FieldKey, string>>({
    current: "",
    next:    "",
    confirm: "",
  });
  const [show, setShow] = useState<Record<FieldKey, boolean>>({
    current: false,
    next:    false,
    confirm: false,
  });
  const [errors, setErrors] = useState<Partial<Record<FieldKey | "form", string>>>({});
  const [loading, setLoading] = useState(false);

  const set = (key: FieldKey) => (text: string) => {
    setValues((v) => ({ ...v, [key]: text }));
    setErrors((e) => ({ ...e, [key]: undefined, form: undefined }));
  };

  const toggle = (key: FieldKey) =>
    setShow((s) => ({ ...s, [key]: !s[key] }));

  const validate = (): boolean => {
    const e: typeof errors = {};
    if (!values.current)            e.current = "Current password is required.";
    if (!values.next)               e.next    = "New password is required.";
    else if (values.next.length < 8) e.next   = "Must be at least 8 characters.";
    if (!values.confirm)            e.confirm = "Please confirm your new password.";
    else if (values.next !== values.confirm) e.confirm = "Passwords do not match.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await api.patch("/user/password", {
        currentPassword: values.current,
        newPassword:     values.next,
      });
      Alert.alert("Password updated", "Your password has been changed successfully.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (err: any) {
      const msg = err?.response?.data?.message;
      const serverMessage = Array.isArray(msg) ? msg.join(", ") : msg;
      setErrors({
        form: serverMessage || "Current password is incorrect. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const canSubmit =
    values.current.length > 0 &&
    values.next.length > 0 &&
    values.confirm.length > 0 &&
    !loading;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.kav}
      >
        <View style={styles.page}>

          {/* ── Header ── */}
          <View style={styles.header}>
            <View style={{ width: 34 }} />
            <Text style={styles.title}>Change Password</Text>
            <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
              <Ionicons name="close" size={18} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* ── Card ── */}
          <View style={styles.card}>

            {/* Lock icon block */}
            <View style={styles.iconBlock}>
              <View style={styles.iconRing}>
                <Ionicons name="lock-closed" size={26} color={ORANGE} />
              </View>
              <Text style={styles.iconLabel}>Secure your account</Text>
              <Text style={styles.iconSub}>Choose a strong password you haven't used before.</Text>
            </View>

            <PasswordField
              label="Current password"
              value={values.current}
              placeholder="Enter current password"
              visible={show.current}
              error={errors.current}
              onChangeText={set("current")}
              onToggle={() => toggle("current")}
            />
            <PasswordField
              label="New password"
              value={values.next}
              placeholder="Minimum 8 characters"
              visible={show.next}
              error={errors.next}
              onChangeText={set("next")}
              onToggle={() => toggle("next")}
            />
            <PasswordField
              label="Confirm new password"
              value={values.confirm}
              placeholder="Re-enter new password"
              visible={show.confirm}
              error={errors.confirm}
              onChangeText={set("confirm")}
              onToggle={() => toggle("confirm")}
            />

            {errors.form ? (
              <View style={styles.formError}>
                <Ionicons name="alert-circle-outline" size={15} color="#ef4444" />
                <Text style={styles.formErrorText}>{errors.form}</Text>
              </View>
            ) : null}

            <TouchableOpacity
              style={[styles.submitBtn, !canSubmit && styles.submitDisabled]}
              onPress={handleSubmit}
              disabled={!canSubmit}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitText}>Update password</Text>
              )}
            </TouchableOpacity>
          </View>

        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  kav:  { flex: 1 },
  page: { flex: 1, paddingHorizontal: 16, paddingTop: 20 },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    marginBottom: 40,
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

  card: {
    marginTop: 20,
    backgroundColor: "#fff",
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
  },

  iconBlock: {
    alignItems: "center",
    marginBottom: 24,
  },
  iconRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#FFF3E8",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  iconLabel: { color: "#111", fontSize: 16, fontWeight: "700", marginBottom: 4 },
  iconSub:   { color: "#9CA3AF", fontSize: 12, textAlign: "center" },

  formError: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FEF2F2",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 4,
    marginBottom: 8,
  },
  formErrorText: { color: "#ef4444", fontSize: 13, flex: 1 },

  submitBtn: {
    marginTop: 20,
    backgroundColor: ORANGE,
    borderRadius: 16,
    height: 54,
    alignItems: "center",
    justifyContent: "center",
  },
  submitDisabled: { opacity: 0.45 },
  submitText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});

const field = StyleSheet.create({
  wrap: { marginBottom: 16 },
  label: {
    color: "#374151",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 7,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  rowError: {
    borderColor: "#ef4444",
    backgroundColor: "#FFF5F5",
  },
  input: {
    flex: 1,
    color: "#111",
    fontSize: 15,
    paddingVertical: 13,
  },
  eye: { paddingLeft: 8 },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 5,
  },
  errorText: { color: "#ef4444", fontSize: 12 },
});
