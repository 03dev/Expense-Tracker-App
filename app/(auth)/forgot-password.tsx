import api from "@/services/api";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator, Keyboard, KeyboardAvoidingView,
  Platform, ScrollView, StyleSheet, Text,
  TextInput, TouchableOpacity, TouchableWithoutFeedback, View,
} from "react-native";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!email.trim()) { setError("Please enter your email."); return; }
    setSubmitting(true);
    setError("");
    try {
      await api.post("/auth/forgot-password", { email: email.trim() });
      router.push({ pathname: "/(auth)/verify-reset-otp", params: { email: email.trim() } });
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? "";
      setError(msg || "Failed to send reset code. Please try again.");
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
            <Text style={styles.title}>Forgot Password</Text>
            <Text style={styles.subtitle}>
              Enter your email and we'll send you a reset code
            </Text>

            <View style={styles.divider} />

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                placeholder="your@email.com"
                placeholderTextColor="#999"
                value={email}
                onChangeText={(t) => { setEmail(t); if (error) setError(""); }}
                autoCapitalize="none"
                keyboardType="email-address"
                returnKeyType="done"
                onSubmitEditing={Keyboard.dismiss}
              />
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <TouchableOpacity
              style={[styles.button, submitting && { opacity: 0.7 }]}
              onPress={handleSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.buttonText}>Send Reset Code</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => router.back()}
            >
              <Text style={styles.backText}>Back to Login</Text>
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
  backBtn: { marginTop: 20, padding: 8 },
  backText: { fontSize: 14, fontWeight: "700", color: "#000", textDecorationLine: "underline" },
});