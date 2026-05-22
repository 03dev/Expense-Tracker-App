import { useAuth } from "@/hooks/AuthContext";
import api from "@/services/api";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Keyboard, KeyboardAvoidingView,
  Platform, ScrollView, StyleSheet,
  Text,
  TextInput,
  TouchableOpacity, TouchableWithoutFeedback, View
} from "react-native";
import * as Linking from "expo-linking";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const { login } = useAuth();

const handleLogin = async () => {
  if (!email.trim() || !password) {
    setError("Please enter email and password.");
    return;
  }

  setSubmitting(true);
  setError("");
  try {
    const response = await api.post("/auth/login", {
      email: email.trim(),
      password,
    });
    const data = response.data;

    if (data.twoFactorRequired) {
      router.push({ pathname: "/(auth)/verify-two-factor", params: { userId: data.userId } });
      return;
    }

    await Linking.openURL(
  `expensetracker-helper://auth?access=${encodeURIComponent(
    data.accessToken
  )}&refresh=${encodeURIComponent(
    data.refreshToken
  )}`
);
  } catch (err: any) {
    const status = err?.response?.status;
    const serverMessage =
      err?.response?.data?.message ||
      err?.response?.data?.error ||
      "";
    const normalized = String(serverMessage).toLowerCase();

    if (status === 404 || normalized.includes("user") || normalized.includes("not found")) {
      setError("User does not exist. Please sign up first.");
    } else if (status === 401 || normalized.includes("password") || normalized.includes("invalid")) {
      setError("Password is wrong. Please try again.");
    } else {
      setError("Login failed. Please try again.");
    }
  } finally {
    setSubmitting(false);
  }
};

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.container}
      ><ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
        keyboardShouldPersistTaps="handled"
      >
          <View style={styles.card}>
            <Text style={styles.title}>Welcome</Text>
            <Text style={styles.subtitle}>Sign in to track your expense</Text>

            <View style={styles.divider} />

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                placeholder="your@email.com"
                placeholderTextColor="#999"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (error) setError("");
                }}
                autoCapitalize="none"
                returnKeyType="done"
                onSubmitEditing={Keyboard.dismiss}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your password"
                placeholderTextColor="#999"
                secureTextEntry
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (error) setError("");
                }}
                returnKeyType="done"
                onSubmitEditing={Keyboard.dismiss}
              />
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <TouchableOpacity>
              <Text style={styles.forgotText}>Forget password?</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, submitting && { opacity: 0.7 }]}
              onPress={handleLogin}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.buttonText}>Sign In</Text>
              )}
            </TouchableOpacity>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Don’t have an account? </Text>
              <TouchableOpacity onPress={() => router.push("/(auth)/register")}>
                <Text style={styles.signUpText}>Sign up</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1A1A1A",
    justifyContent: "center",
    padding: 20,
  },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 40,
    padding: 30,
    alignItems: "center",
  },
  title: { fontSize: 32, fontWeight: "900", color: "#000" },
  subtitle: { fontSize: 14, color: "#666", marginTop: 5, fontWeight: "600" },
  divider: {
    height: 1,
    backgroundColor: "#DDD",
    width: "100%",
    marginVertical: 25,
  },
  inputGroup: { width: "100%", marginBottom: 20 },
  label: { fontSize: 14, fontWeight: "bold", marginBottom: 8, color: "#000" },
  input: {
    backgroundColor: "#C4CACE", // Matching that greyish-blue tint in Figma
    borderRadius: 15,
    padding: 15,
    fontSize: 14,
    color: "#000",
  },
  forgotText: {
    alignSelf: "flex-start",
    fontWeight: "bold",
    fontSize: 13,
    marginBottom: 20,
  },
  button: {
    backgroundColor: "#000",
    width: "100%",
    padding: 18,
    borderRadius: 30,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: { color: "#FFF", fontWeight: "bold", fontSize: 18 },
  errorText: {
    width: "100%",
    color: "#dc2626",
    fontSize: 13,
    fontWeight: "600",
    marginTop: -8,
    marginBottom: 8,
  },
  footer: { flexDirection: "row", marginTop: 20 },
  footerText: { color: "#666", fontSize: 12 },
  signUpText: {
    fontWeight: "bold",
    fontSize: 12,
    textDecorationLine: "underline",
  },
});
