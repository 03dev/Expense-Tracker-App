import { useAuth } from "@/hooks/AuthContext";
import api from "@/services/api";
import { User } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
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

export default function UpdateProfileScreen() {
  const router = useRouter();
  const { user, updateUser } = useAuth();

  const initialAvatar = user?.avatarUrl ?? user?.profilePhotoUrl ?? "";
  const [name,      setName     ] = useState(user?.name ?? "");
  const [avatarUri, setAvatarUri] = useState(initialAvatar);
  const [nameError, setNameError] = useState("");
  const [loading,   setLoading  ] = useState(false);

  const pickPhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission required", "Allow gallery access to choose a profile photo.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });
    if (!result.canceled && result.assets.length > 0) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      setNameError("Name cannot be empty.");
      return;
    }
    setLoading(true);
    try {
      let updated: User = { ...(user as User) };

      // Update name if it changed
      if (name.trim() !== (user?.name ?? "").trim()) {
        const res = await api.patch("/user/profile", { name: name.trim() });
        updated = res.data?.data ?? { ...updated, name: name.trim() };
      }

      // Upload new avatar if it changed
      if (avatarUri !== initialAvatar && avatarUri) {
        const filename = avatarUri.split("/").pop() ?? "avatar.jpg";
        const ext = filename.split(".").pop()?.toLowerCase() ?? "jpg";
        const mimeType = ext === "png" ? "image/png" : "image/jpeg";

        const formData = new FormData();
        formData.append("avatar", { uri: avatarUri, name: filename, type: mimeType } as any);

        const avatarRes = await api.post("/user/avatar", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        const returnedUrl: string = avatarRes.data?.data?.avatarUrl ?? avatarUri;
        updated = { ...updated, avatarUrl: returnedUrl };
      }

      await updateUser(updated);

      Alert.alert("Profile updated", "Your changes have been saved.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert("Failed", "Unable to update profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const hasChanges =
    name.trim() !== (user?.name ?? "").trim() || avatarUri !== initialAvatar;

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
            <Text style={styles.title}>Update Profile</Text>
            <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
              <Ionicons name="close" size={18} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* ── Card ── */}
          <View style={styles.card}>

            {/* Avatar */}
            <View style={styles.avatarBlock}>
              <TouchableOpacity
                onPress={pickPhoto}
                activeOpacity={0.85}
                style={styles.avatarWrap}
              >
                {avatarUri ? (
                  <Image source={{ uri: avatarUri }} style={styles.avatar} />
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <Ionicons name="person" size={40} color="#C4C4C4" />
                  </View>
                )}
                <View style={styles.cameraTag}>
                  <Ionicons name="camera" size={14} color="#fff" />
                </View>
              </TouchableOpacity>
              <TouchableOpacity onPress={pickPhoto} activeOpacity={0.7}>
                <Text style={styles.changePhotoText}>Change photo</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.divider} />

            {/* Name field */}
            <View style={styles.fieldBlock}>
              <Text style={styles.fieldLabel}>Full name</Text>
              <View style={[styles.inputRow, nameError ? styles.inputRowError : null]}>
                <Ionicons
                  name="person-outline"
                  size={16}
                  color={nameError ? "#ef4444" : "#9CA3AF"}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  value={name}
                  onChangeText={(t) => { setName(t); setNameError(""); }}
                  placeholder="Enter your name"
                  placeholderTextColor="#9CA3AF"
                  autoCapitalize="words"
                  autoCorrect={false}
                />
              </View>
              {nameError ? (
                <View style={styles.errorRow}>
                  <Ionicons name="alert-circle-outline" size={13} color="#ef4444" />
                  <Text style={styles.errorText}>{nameError}</Text>
                </View>
              ) : null}
            </View>

            {/* Email (read-only) */}
            <View style={styles.fieldBlock}>
              <Text style={styles.fieldLabel}>Email</Text>
              <View style={[styles.inputRow, styles.inputRowReadonly]}>
                <Ionicons
                  name="mail-outline"
                  size={16}
                  color="#9CA3AF"
                  style={styles.inputIcon}
                />
                <Text style={styles.readonlyText} numberOfLines={1}>
                  {user?.email ?? "—"}
                </Text>
                <Ionicons name="lock-closed-outline" size={13} color="#C4C4C4" />
              </View>
            </View>

            {/* Save button */}
            <TouchableOpacity
              style={[styles.saveBtn, (!hasChanges || loading) && styles.saveBtnDisabled]}
              onPress={handleSave}
              disabled={!hasChanges || loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.saveText}>Save changes</Text>
              )}
            </TouchableOpacity>

          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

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
  title:    { flex: 1, color: "#fff", fontSize: 26, fontWeight: "700", textAlign: "center" },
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
    paddingTop: 28,
    paddingBottom: 20,
  },

  avatarBlock: {
    alignItems: "center",
    marginBottom: 20,
  },
  avatarWrap: {
    position: "relative",
    marginBottom: 10,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
  },
  avatarPlaceholder: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  cameraTag: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: ORANGE,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  changePhotoText: {
    color: ORANGE,
    fontSize: 13,
    fontWeight: "600",
  },

  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#EBEBEB",
    marginBottom: 20,
  },

  fieldBlock: { marginBottom: 16 },
  fieldLabel: {
    color: "#374151",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 7,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  inputRowError: {
    borderColor: "#ef4444",
    backgroundColor: "#FFF5F5",
  },
  inputRowReadonly: {
    backgroundColor: "#F3F4F6",
    borderColor: "#E5E7EB",
  },
  inputIcon: { marginRight: 8 },
  input: {
    flex: 1,
    color: "#111",
    fontSize: 15,
    paddingVertical: 13,
  },
  readonlyText: {
    flex: 1,
    color: "#9CA3AF",
    fontSize: 15,
    paddingVertical: 13,
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 5,
  },
  errorText: { color: "#ef4444", fontSize: 12 },

  saveBtn: {
    marginTop: 8,
    backgroundColor: ORANGE,
    borderRadius: 16,
    height: 54,
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtnDisabled: { opacity: 0.45 },
  saveText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});
