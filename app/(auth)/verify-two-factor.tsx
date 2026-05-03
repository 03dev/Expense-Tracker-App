import { useAuth } from "@/hooks/AuthContext";
import api from "@/services/api";
import { useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";

export default function VerifyTwoFactorScreen() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const { login } = useAuth();

  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const inputRefs = useRef<(TextInput | null)[]>([]);

  const handleChange = (text: string, index: number) => {
    const digit = text.replace(/\D/g, "").slice(-1);
    const next = [...code];
    next[index] = digit;
    setCode(next);
    if (error) setError("");
    if (digit && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const fullCode = code.join("");
    if (fullCode.length < 6) {
      setError("Please enter the 6-digit code.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await api.post("/auth/verify-two-factor", { userId, code: fullCode });
      const { accessToken, user } = res.data;
      await login(accessToken, user);
      // AuthContext routing guard will redirect to /(tabs) automatically
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? "";
      const normalized = String(msg).toLowerCase();
      if (normalized.includes("expired")) {
        setError("Code has expired. Please log in again.");
      } else if (normalized.includes("invalid") || normalized.includes("incorrect")) {
        setError("Invalid code. Please try again.");
      } else {
        setError("Verification failed. Please try again.");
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
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.card}>
            <Text style={styles.title}>Two-Factor Auth</Text>
            <Text style={styles.subtitle}>
              Enter the 6-digit code from{"\n"}your authenticator app
            </Text>

            <View style={styles.divider} />

            <View style={styles.boxRow}>
              {code.map((digit, i) => (
                <TextInput
                  key={i}
                  ref={(ref) => { inputRefs.current[i] = ref; }}
                  style={[styles.box, digit ? styles.boxFilled : null]}
                  value={digit}
                  onChangeText={(text) => handleChange(text, i)}
                  onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, i)}
                  keyboardType="number-pad"
                  maxLength={1}
                  selectTextOnFocus
                  textAlign="center"
                />
              ))}
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <TouchableOpacity
              style={[styles.button, submitting && { opacity: 0.7 }]}
              onPress={handleVerify}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.buttonText}>Verify</Text>
              )}
            </TouchableOpacity>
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
    padding: 20,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 40,
    padding: 30,
    alignItems: "center",
  },
  title: { fontSize: 32, fontWeight: "900", color: "#000" },
  subtitle: {
    fontSize: 14,
    color: "#666",
    marginTop: 8,
    fontWeight: "500",
    textAlign: "center",
    lineHeight: 22,
  },
  divider: {
    height: 1,
    backgroundColor: "#DDD",
    width: "100%",
    marginVertical: 25,
  },
  boxRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },
  box: {
    width: 44,
    height: 54,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#DDD",
    backgroundColor: "#F5F5F5",
    fontSize: 22,
    fontWeight: "800",
    color: "#000",
  },
  boxFilled: {
    borderColor: "#000",
    backgroundColor: "#F0F0F0",
  },
  errorText: {
    width: "100%",
    color: "#dc2626",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 12,
    textAlign: "center",
  },
  button: {
    backgroundColor: "#000",
    width: "100%",
    padding: 18,
    borderRadius: 30,
    alignItems: "center",
    marginTop: 4,
  },
  buttonText: { color: "#FFF", fontWeight: "bold", fontSize: 18 },
});
