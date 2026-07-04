import api from "@/services/api";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
    ActivityIndicator, Alert, Keyboard, KeyboardAvoidingView,
    Platform, ScrollView, StyleSheet, Text,
    TextInput, TouchableOpacity, TouchableWithoutFeedback, View,
} from "react-native";

export default function ResetPasswordScreen() {
  const { email, code } = useLocalSearchParams<{ email: string; code: string }>();
  const router = useRouter();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleReset = async () => {
    if (!newPassword) { setError("Please enter a new password."); return; }
    if (newPassword.length < 8) { setError("Password must be at least 8 characters."); return; }
    if (newPassword !== confirmPassword) { setError("Passwords do not match."); return; }

    setSubmitting(true);
    setError("");
    try {
      await api.post("/auth/forgot-password/reset", { email, code, newPassword });
      Alert.alert("Success", "Password reset successfully. Please login.", [
        { text: "OK", onPress: () => router.replace("/(auth)/login") },
      ]);
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? "";
      setError(msg || "Failed to reset password. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.container}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.card}>
            <Text style={styles.title}>New Password</Text>
            <Text style={styles.subtitle}>Enter your new password below</Text>

            <View style={styles.divider} />

            <View style={styles.inputGroup}>
              <Text style={styles.label}>New Password</Text>
              <TextInput
                style={styles.input}
                placeholder="Min. 8 characters"
                placeholderTextColor="#999"
                secureTextEntry
                value={newPassword}
                onChangeText={(t) => { setNewPassword(t); if (error) setError(""); }}
                returnKeyType="next"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Confirm Password</Text>
              <TextInput
                style={styles.input}
                placeholder="Re-enter password"
                placeholderTextColor="#999"
                secureTextEntry
                value={confirmPassword}
                onChangeText={(t) => { setConfirmPassword(t); if (error) setError(""); }}
                returnKeyType="done"
                onSubmitEditing={Keyboard.dismiss}
              />
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <TouchableOpacity
              style={[styles.button, submitting && { opacity: 0.7 }]}
              onPress={handleReset}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.buttonText}>Reset Password</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#1A1A1A", justifyContent: "center", padding: 20 },
  card: { backgroundColor: "#FFF", borderRadius: 40, padding: 30, alignItems: "center" },
  title: { fontSize: 32, fontWeight: "900", color: "#000" },
  subtitle: { fontSize: 14, color: "#666", marginTop: 5, fontWeight: "600", textAlign: "center" },
  divider: { height: 1, backgroundColor: "#DDD", width: "100%", marginVertical: 25 },
  inputGroup: { width: "100%", marginBottom: 20 },
  label: { fontSize: 14, fontWeight: "bold", marginBottom: 8, color: "#000" },
  input: { backgroundColor: "#C4CACE", borderRadius: 15, padding: 15, fontSize: 14, color: "#000" },
  errorText: { width: "100%", color: "#dc2626", fontSize: 13, fontWeight: "600", marginBottom: 12 },
  button: { backgroundColor: "#000", width: "100%", padding: 18, borderRadius: 30, alignItems: "center", marginTop: 10 },
  buttonText: { color: "#FFF", fontWeight: "bold", fontSize: 18 },
});