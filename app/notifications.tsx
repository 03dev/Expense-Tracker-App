import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, scale, vscale } from "@/constants/Theme";
import { useNotifications } from "@/hooks/useNotifications";
import { Notification } from "@/types";

const TYPE_ICON: Record<Notification["type"], { name: keyof typeof Ionicons.glyphMap; color: string; bg: string }> = {
  TRANSACTION_CREATED: { name: "arrow-up-outline", color: "#fff", bg: "#F97316" },
  TRANSACTION_DELETED: { name: "trash-outline", color: "#fff", bg: "#EF4444" },
  BUDGET_ALERT: { name: "warning-outline", color: "#fff", bg: "#F59E0B" },
  BUDGET_EXCEEDED: { name: "alert-circle-outline", color: "#fff", bg: "#EF4444" },
};

function formatDate(iso: string) {
  const d = new Date(iso);
  const month = d.toLocaleString("default", { month: "short" });
  const day = d.getDate();
  const min = d.getMinutes().toString().padStart(2, "0");
  const ampm = d.getHours() >= 12 ? "pm" : "am";
  const h12 = ((d.getHours() % 12) || 12).toString().padStart(2, "0");
  return `${month} ${day} | ${h12}:${min} ${ampm}`;
}

function NotificationRow({
  item,
  onPress,
  isLast,
}: {
  item: Notification;
  onPress: () => void;
  isLast: boolean;
}) {
  const icon = TYPE_ICON[item.type] ?? TYPE_ICON.TRANSACTION_CREATED;

  return (
    <>
      <TouchableOpacity
        style={styles.row}
        onPress={onPress}
        activeOpacity={0.75}
      >
        {/* Icon circle */}
        <View style={[styles.iconCircle, { backgroundColor: icon.bg }]}>
          <Ionicons name={icon.name} size={scale(18)} color={icon.color} />
        </View>

        {/* Text block */}
        <View style={styles.rowInfo}>
          <Text style={styles.rowTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.rowMessage} numberOfLines={2}>
            {item.message}
          </Text>
          <Text style={styles.rowDate}>{formatDate(item.createdAt)}</Text>
        </View>

        {/* Read indicator */}
        <View
          style={[
            styles.dot,
            { backgroundColor: item.isRead ? COLORS.income : "#EF4444" },
          ]}
        />
      </TouchableOpacity>

      {/* Separator */}
      {!isLast && <View style={styles.separator} />}
    </>
  );
}

export default function NotificationsScreen() {
  const {
    notifications,
    loading,
    refreshing,
    loadingMore,
    hasMore,
    error,
    refetch,
    loadMore,
    readOne,
    readAll,
  } = useNotifications();

  const handleClose = () => router.back();

  const renderEmpty = () => {
    if (loading) return null;
    return (
      <View style={styles.emptyWrap}>
        <Ionicons name="notifications-off-outline" size={scale(48)} color="#CCC" />
        <Text style={styles.emptyText}>No notifications yet</Text>
      </View>
    );
  };

  const renderFooter = () => {
    if (loadingMore) {
      return (
        <View style={styles.footerLoader}>
          <ActivityIndicator color={COLORS.accent} size="small" />
        </View>
      );
    }
    if (!hasMore && notifications.length > 0) {
      return <Text style={styles.footerEnd}>You've reached the end</Text>;
    }
    return null;
  };

  return (
    <SafeAreaView style={styles.root} edges={["top"]}>
      {/* ── Dark header ── */}
      <View style={styles.header}>
        <View style={styles.headerSpacer} />
        <Text style={styles.headerTitle}>Notifications</Text>
        <TouchableOpacity onPress={handleClose} style={styles.closeBtn} hitSlop={8}>
          <Ionicons name="close" size={scale(20)} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      {/* ── White card body ── */}
      <View style={styles.card}>
        {/* "Mark all read" row */}
        {notifications.some((n) => !n.isRead) && (
          <TouchableOpacity style={styles.markAllRow} onPress={readAll}>
            <Text style={styles.markAllText}>Mark all as read</Text>
          </TouchableOpacity>
        )}

        {/* Loading state */}
        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator color={COLORS.accent} size="large" />
          </View>
        ) : error ? (
          <View style={styles.centered}>
            <Ionicons name="cloud-offline-outline" size={scale(42)} color="#CCC" />
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={refetch}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={notifications}
            keyExtractor={(n) => n.id}
            renderItem={({ item, index }) => (
              <NotificationRow
                item={item}
                onPress={() => readOne(item.id)}
                isLast={index === notifications.length - 1}
              />
            )}
            ListEmptyComponent={renderEmpty}
            ListFooterComponent={renderFooter}
            onEndReached={loadMore}
            onEndReachedThreshold={0.3}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={refetch}
                tintColor={COLORS.accent}
              />
            }
            contentContainerStyle={
              notifications.length === 0 ? styles.listEmpty : styles.listContent
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },

  /* Header */
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: scale(20),
    paddingTop: vscale(16),
    paddingBottom: vscale(20),
  },
  headerSpacer: {
    width: scale(32),
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: scale(18),
    fontWeight: "700",
  },
  closeBtn: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(16),
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },

  /* White card */
  card: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: scale(32),
    borderTopRightRadius: scale(32),
    paddingTop: scale(8),
    overflow: "hidden",
  },

  /* Mark all read */
  markAllRow: {
    alignItems: "flex-end",
    paddingHorizontal: scale(20),
    paddingVertical: scale(10),
  },
  markAllText: {
    color: COLORS.accent,
    fontSize: scale(12),
    fontWeight: "600",
  },

  /* Notification row */
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: scale(20),
    paddingVertical: scale(14),
    gap: scale(12),
  },
  iconCircle: {
    width: scale(44),
    height: scale(44),
    borderRadius: scale(22),
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 0,
  },
  rowInfo: {
    flex: 1,
    gap: scale(2),
  },
  rowTitle: {
    fontSize: scale(13),
    fontWeight: "700",
    color: COLORS.text,
  },
  rowMessage: {
    fontSize: scale(11),
    color: COLORS.textMuted,
    lineHeight: scale(16),
  },
  rowDate: {
    fontSize: scale(10),
    color: COLORS.textGrey,
    marginTop: scale(2),
  },
  dot: {
    width: scale(8),
    height: scale(8),
    borderRadius: scale(4),
    flexShrink: 0,
  },

  /* Separator */
  separator: {
    height: 1.5,
    backgroundColor: COLORS.orange,
    marginHorizontal: scale(20),
    opacity: 0.35,
  },

  /* Empty / error states */
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: scale(12),
    paddingBottom: vscale(60),
  },
  emptyWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: scale(12),
    paddingTop: vscale(80),
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: scale(14),
  },
  errorText: {
    color: COLORS.textMuted,
    fontSize: scale(13),
    textAlign: "center",
    paddingHorizontal: scale(40),
  },
  retryBtn: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: scale(24),
    paddingVertical: scale(10),
    borderRadius: scale(20),
  },
  retryText: {
    color: COLORS.white,
    fontWeight: "700",
    fontSize: scale(13),
  },

  /* Footer */
  footerLoader: {
    paddingVertical: scale(16),
    alignItems: "center",
  },
  footerEnd: {
    textAlign: "center",
    color: COLORS.textGrey,
    fontSize: scale(12),
    paddingVertical: scale(20),
  },

  /* List layout */
  listContent: {
    paddingBottom: scale(32),
  },
  listEmpty: {
    flexGrow: 1,
  },
});
