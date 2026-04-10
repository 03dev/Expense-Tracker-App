import api from "@/services/api";
import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import React, { useState } from "react";
import { ScrollView } from "react-native";
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Keyboard,
  TouchableWithoutFeedback
} from "react-native";

export default function RegisterScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleRegister = async () => {
    try {
      const response = await api.post("/auth/register", { name, email, password });
      // 1. Destructure your data
      const { accessToken, refreshToken, user } = response.data;

      // 2. Wrap them in JSON.stringify() to ensure they are strings
      await SecureStore.setItemAsync("accessToken", String(accessToken));
      await SecureStore.setItemAsync("refreshToken", String(refreshToken));

      // If you are saving the user object, definitely stringify it
      await SecureStore.setItemAsync("user", JSON.stringify(user));

      router.replace("/(tabs)");
    } catch (error) {
      console.error("Register failed", error);
      // Add alert for user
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
            <Text style={styles.title}>Welcome</Text>
            <Text style={styles.subtitle}>Sign in to track your expense</Text>

            <View style={styles.divider} />

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Name</Text>
              <TextInput
                style={styles.input}
                placeholder="Dave"
                placeholderTextColor="#999"
                value={name}
                onChangeText={setName}
                autoCapitalize="none"
                returnKeyType="done"
                onSubmitEditing={Keyboard.dismiss}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                placeholder="your@email.com"
                placeholderTextColor="#999"
                value={email}
                onChangeText={setEmail}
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
                onChangeText={setPassword}
                returnKeyType="done"
                onSubmitEditing={Keyboard.dismiss}
              />
            </View>

            <TouchableOpacity>
              <Text style={styles.forgotText}>Forget password?</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.button} onPress={handleRegister}>
              <Text style={styles.buttonText}>Sign Up</Text>
            </TouchableOpacity>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Don’t have an account? </Text>
              <TouchableOpacity onPress={() => router.push("/(auth)/login")}>
                <Text style={styles.signUpText}>Sign in</Text>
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
  footer: { flexDirection: "row", marginTop: 20 },
  footerText: { color: "#666", fontSize: 12 },
  signUpText: {
    fontWeight: "bold",
    fontSize: 12,
    textDecorationLine: "underline",
  },
});
