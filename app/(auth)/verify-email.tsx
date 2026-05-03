import { useAuth } from "@/hooks/AuthContext";
import api from "@/services/api";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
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

const RESEND_COOLDOWN = 60;

export default function VerifyEmailScreen() {
  const { userId, email } = useLocalSearchParams<{ userId: string; email: string }>();
  const { login } = useAuth();
  const router = useRouter();

  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [resending, setResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const inputRefs = useRef<(TextInput | null)[]>([]);

  // Countdown timer for resend button
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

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
      const res = await api.post("/auth/verify-email", { userId, code: fullCode });
      const { accessToken, user } = res.data;
      await login(accessToken, user);
      // AuthContext routing guard will redirect to /(tabs) automatically
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? "";
      const normalized = String(msg).toLowerCase();
      if (normalized.includes("expired")) {
        setError("Code has expired. Please request a new one.");
      } else if (normalized.includes("invalid") || normalized.includes("incorrect")) {
        setError("Invalid code. Please try again.");
      } else {
        setError("Verification failed. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || resending) return;
    setResending(true);
    setError("");
    try {
      await api.post("/auth/resend-verification", { userId });
      setResendCooldown(RESEND_COOLDOWN);
    } catch {
      setError("Could not resend code. Please try again.");
    } finally {
      setResending(false);
    }
  };

  const maskedEmail = email
    ? email.replace(/(.{2}).+(@.+)/, "$1***$2")
    : "your email";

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
            <Text style={styles.title}>Verify Email</Text>
            <Text style={styles.subtitle}>
              Enter the 6-digit code sent to{"\n"}
              <Text style={styles.emailHighlight}>{maskedEmail}</Text>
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

            <TouchableOpacity
              style={styles.resendBtn}
              onPress={handleResend}
              disabled={resendCooldown > 0 || resending}
            >
              {resending ? (
                <ActivityIndicator size="small" color="#666" />
              ) : (
                <Text
                  style={[
                    styles.resendText,
                    resendCooldown > 0 && styles.resendDisabled,
                  ]}
                >
                  {resendCooldown > 0
                    ? `Resend code in ${resendCooldown}s`
                    : "Resend Code"}
                </Text>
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
  emailHighlight: {
    fontWeight: "700",
    color: "#000",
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
  resendBtn: {
    marginTop: 20,
    padding: 8,
  },
  resendText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#000",
    textDecorationLine: "underline",
  },
  resendDisabled: {
    color: "#999",
    textDecorationLine: "none",
  },
});
