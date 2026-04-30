import { Ionicons } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type IoniconsName = React.ComponentProps<typeof Ionicons>["name"];

const ORANGE = "#F97316";

const ALL_ICONS: IoniconsName[] = [
  // Food & Drink
  "fast-food-outline", "cafe-outline", "restaurant-outline", "pizza-outline",
  "beer-outline", "wine-outline", "ice-cream-outline", "nutrition-outline",
  "fish-outline", "leaf-outline", "flask-outline", "water-outline",
  // Transport
  "car-outline", "airplane-outline", "bicycle-outline", "bus-outline",
  "train-outline", "boat-outline", "walk-outline", "subway-outline",
  "car-sport-outline", "rocket-outline", "navigate-outline",
  // Shopping
  "cart-outline", "bag-outline", "bag-handle-outline", "gift-outline",
  "shirt-outline", "pricetag-outline", "storefront-outline",
  // Home & Living
  "home-outline", "bed-outline", "tv-outline", "bulb-outline",
  "hammer-outline", "construct-outline", "flame-outline",
  "lock-closed-outline", "key-outline", "cut-outline",
  // Health & Fitness
  "fitness-outline", "medical-outline", "heart-outline", "body-outline",
  "bandage-outline", "thermometer-outline", "pulse-outline", "barbell-outline",
  // Finance
  "wallet-outline", "card-outline", "cash-outline", "trending-up-outline",
  "trending-down-outline", "receipt-outline", "calculator-outline",
  "bar-chart-outline", "pie-chart-outline", "stats-chart-outline",
  // Entertainment
  "musical-notes-outline", "game-controller-outline", "film-outline",
  "headset-outline", "camera-outline", "brush-outline", "book-outline",
  "library-outline", "mic-outline", "videocam-outline", "image-outline",
  "musical-note-outline", "color-palette-outline",
  // Tech
  "phone-portrait-outline", "laptop-outline", "desktop-outline",
  "tablet-portrait-outline", "watch-outline", "wifi-outline",
  "bluetooth-outline", "cloud-outline", "code-slash-outline",
  "hardware-chip-outline", "print-outline",
  // Education
  "school-outline", "newspaper-outline", "pencil-outline", "create-outline",
  "globe-outline", "language-outline", "telescope-outline",
  // Nature & Outdoors
  "paw-outline", "planet-outline", "moon-outline", "sunny-outline",
  "rainy-outline", "snow-outline", "thunderstorm-outline", "earth-outline",
  "bug-outline", "rose-outline",
  // People & Social
  "people-outline", "person-outline", "man-outline", "woman-outline",
  "happy-outline", "sad-outline", "accessibility-outline", "hand-left-outline",
  // Sports
  "basketball-outline", "football-outline", "tennisball-outline",
  "golf-outline", "baseball-outline", "bicycle-outline",
  // General & Misc
  "shapes-outline", "star-outline", "bookmark-outline", "flag-outline",
  "location-outline", "map-outline", "compass-outline", "time-outline",
  "alarm-outline", "calendar-outline", "mail-outline", "chatbubble-outline",
  "call-outline", "notifications-outline", "settings-outline", "build-outline",
  "briefcase-outline", "trophy-outline", "ribbon-outline", "medal-outline",
  "diamond-outline", "sparkles-outline", "flash-outline", "shield-outline",
  "power-outline", "glasses-outline", "footsteps-outline", "umbrella-outline",
  "balloon-outline", "heart-circle-outline", "star-half-outline",
  "qr-code-outline", "scan-outline", "share-outline", "link-outline",
  "archive-outline", "folder-outline", "documents-outline", "clipboard-outline",
  "reload-outline", "refresh-outline", "swap-horizontal-outline",
];

interface IconPickerModalProps {
  visible: boolean;
  value: IoniconsName;
  onSelect: (icon: IoniconsName) => void;
  onClose: () => void;
}

export function IconPickerModal({ visible, value, onSelect, onClose }: IconPickerModalProps) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return ALL_ICONS;
    return ALL_ICONS.filter((icon) => icon.replace(/-outline$/, "").includes(q));
  }, [search]);

  const handleSelect = (icon: IoniconsName) => {
    onSelect(icon);
    onClose();
    setSearch("");
  };

  const handleClose = () => {
    onClose();
    setSearch("");
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.backdrop} onPress={handleClose} activeOpacity={1} />

        <View style={styles.sheet}>
          <View style={styles.dragHandle} />

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Pick an icon</Text>
            <TouchableOpacity style={styles.closeBtn} onPress={handleClose}>
              <Ionicons name="close" size={18} color="#333" />
            </TouchableOpacity>
          </View>

          {/* Search */}
          <View style={styles.searchRow}>
            <Ionicons name="search-outline" size={16} color="#9CA3AF" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search icons…"
              placeholderTextColor="#9CA3AF"
              value={search}
              onChangeText={setSearch}
              autoCorrect={false}
              autoCapitalize="none"
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch("")} hitSlop={8}>
                <Ionicons name="close-circle" size={16} color="#9CA3AF" />
              </TouchableOpacity>
            )}
          </View>

          {filtered.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="search-outline" size={32} color="#D1D5DB" />
              <Text style={styles.emptyText}>No icons found for "{search}"</Text>
            </View>
          ) : (
            <FlatList
              data={filtered}
              keyExtractor={(item) => item}
              numColumns={5}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.grid}
              renderItem={({ item }) => {
                const active = item === value;
                return (
                  <TouchableOpacity
                    style={[styles.iconCell, active && styles.iconCellActive]}
                    onPress={() => handleSelect(item)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name={item} size={22} color={active ? "#fff" : "#444"} />
                  </TouchableOpacity>
                );
              }}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  sheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 16,
    paddingBottom: 32,
    maxHeight: "70%",
  },
  dragHandle: {
    width: 36,
    height: 4,
    backgroundColor: "#E0E0E0",
    borderRadius: 2,
    alignSelf: "center",
    marginTop: 10,
    marginBottom: 4,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
  },
  title: { fontSize: 16, fontWeight: "700", color: "#111" },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#F0F0F0",
    alignItems: "center",
    justifyContent: "center",
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
    gap: 8,
  },
  searchIcon: { marginRight: 4 },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#111",
    padding: 0,
  },
  grid: {
    paddingBottom: 8,
  },
  iconCell: {
    flex: 1,
    margin: 4,
    height: 52,
    borderRadius: 12,
    backgroundColor: "#F4F4F4",
    alignItems: "center",
    justifyContent: "center",
  },
  iconCellActive: {
    backgroundColor: ORANGE,
  },
  empty: {
    alignItems: "center",
    paddingVertical: 40,
    gap: 10,
  },
  emptyText: {
    color: "#9CA3AF",
    fontSize: 14,
  },
});
