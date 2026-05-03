import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Image } from "expo-image";
import { COLORS, scale } from "@/constants/Theme";
import { useCategories } from "@/hooks/useCategories";
import { fetchDashboard } from "@/services/DashboardService";
import {
  deleteReceipt,
  deleteTransaction,
  fetchTransactionById,
  updateTransaction,
} from "@/services/TransactionService";
import { useTransactionStore } from "@/store/useTransactionStore";
import { TransactionDetail } from "@/types";
import { formatAmount, formatDate } from "@/utils/formatters";

const DELETE_COLOR = "#EF4444";

const formatDateTime = (dateStr: string) =>
  new Date(dateStr).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const toDateInput = (dateStr: string) => dateStr.split("T")[0] ?? dateStr;

async function refreshGlobalCaches() {
  const { setTransactions, setDashboard } = useTransactionStore.getState();
  // Clear so the Transactions screen re-fetches with its own pagination on next visit
  setTransactions([]);
  try {
    const dash = await fetchDashboard();
    setDashboard(dash);
  } catch {
    // Dashboard screen can refetch; avoid blocking navigation
  }
}

export default function TransactionDetailScreen() {
  const rawId = useLocalSearchParams().id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;

  const [transaction, setTransaction] = useState<TransactionDetail | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState(false);
  const [type, setType] = useState<"INCOME" | "EXPENSE">("EXPENSE");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  const [merchant, setMerchant] = useState("");
  const [location, setLocation] = useState("");
  const [isRecurring, setIsRecurring] = useState(false);
  const [tags, setTags] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deletingReceipt, setDeletingReceipt] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);

  const { categories, loading: catLoading } = useCategories();

  const load = useCallback(() => {
    if (!id) {
      setLoadError("Missing transaction.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setLoadError(null);
    fetchTransactionById(id)
      .then((t) => {
        setTransaction(t);
      })
      .catch(() => {
        setLoadError("Could not load this transaction.");
        setTransaction(null);
      })
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const syncFormFromTransaction = useCallback((t: TransactionDetail) => {
    setType(t.type);
    setAmount(String(t.amount));
    setCategoryId(t.categoryId);
    setDate(toDateInput(t.date));
    setNote(t.note ?? "");
    setMerchant(t.merchant ?? "");
    setLocation(t.location ?? "");
    setIsRecurring(t.isRecurring);
    setTags(t.tags?.length ? t.tags.join(", ") : "");
    setFormError(null);
  }, []);

  const startEdit = () => {
    if (transaction) syncFormFromTransaction(transaction);
    setEditing(true);
  };

  const cancelEdit = () => {
    if (transaction) syncFormFromTransaction(transaction);
    setEditing(false);
    setFormError(null);
  };

  const displayName = useMemo(() => {
    if (!transaction) return "";
    const m = transaction.merchant ?? transaction.note;
    return m && String(m).trim() ? String(m) : "Transaction";
  }, [transaction]);

  const handleSave = async () => {
    if (!id || !transaction) return;
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      setFormError("Please enter a valid amount.");
      return;
    }
    if (!categoryId) {
      setFormError("Please select a category.");
      return;
    }
    if (!date) {
      setFormError("Please enter a date.");
      return;
    }

    setSubmitting(true);
    setFormError(null);
    try {
      await updateTransaction(id, {
        amount: Number(amount),
        type,
        categoryId,
        date: date.includes("T") ? date : `${date}T00:00:00.000Z`,
        note: note.trim() || undefined,
        merchant: merchant.trim() || undefined,
        location: location.trim() || undefined,
        isRecurring,
        tags: tags.trim()
          ? tags
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean)
          : [],
      });
      const refreshed = await fetchTransactionById(id);
      setTransaction(refreshed);
      setEditing(false);
      await refreshGlobalCaches();
    } catch {
      setFormError("Could not save changes. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReceipt = () => {
    if (!id) return;
    Alert.alert(
      "Delete receipt?",
      "The attached receipt will be permanently removed.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setDeletingReceipt(true);
            try {
              await deleteReceipt(id);
              setTransaction((prev) => prev ? { ...prev, receiptUrl: null } : prev);
            } catch {
              Alert.alert("Error", "Could not delete the receipt. Please try again.");
            } finally {
              setDeletingReceipt(false);
            }
          },
        },
      ],
      { cancelable: true },
    );
  };

  const confirmDelete = () => {
    if (!id) return;
    Alert.alert(
      "Delete transaction?",
      "This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setDeleting(true);
            try {
              await deleteTransaction(id);
              await refreshGlobalCaches();
              router.back();
            } catch {
              Alert.alert(
                "Something went wrong",
                "Could not delete this transaction. Please try again.",
              );
            } finally {
              setDeleting(false);
            }
          },
        },
      ],
      { cancelable: true },
    );
  };

  if (!id) {
    return (
      <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            hitSlop={12}
            style={styles.headerIconBtn}
          >
            <Ionicons name="chevron-back" size={scale(24)} color={COLORS.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Transaction</Text>
          <View style={styles.headerIconBtn} />
        </View>
        <View style={styles.centered}>
          <Text style={styles.muted}>Invalid link.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const isExpense = transaction?.type === "EXPENSE";
  const accentColor = isExpense ? COLORS.orange : COLORS.income;
  const pillBg = isExpense ? "#FEE2E2" : "#DCFCE7";

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      {/* ── Header ── */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => (editing ? cancelEdit() : router.back())}
          hitSlop={12}
          style={styles.headerIconBtn}
        >
          <Ionicons
            name={editing ? "close" : "chevron-back"}
            size={scale(24)}
            color={COLORS.white}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {editing ? "Edit Transaction" : "Details"}
        </Text>
        {editing ? (
          <TouchableOpacity
            onPress={handleSave}
            disabled={submitting}
            style={styles.headerIconBtn}
            hitSlop={12}
          >
            {submitting ? (
              <ActivityIndicator color={COLORS.orange} size="small" />
            ) : (
              <Text style={styles.saveHeaderText}>Save</Text>
            )}
          </TouchableOpacity>
        ) : (
          <View style={styles.headerIconBtn} />
        )}
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* ── Loading ── */}
        {loading && (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={COLORS.orange} />
            <Text style={styles.muted}>Loading…</Text>
          </View>
        )}

        {/* ── Error ── */}
        {!loading && loadError && (
          <View style={styles.centered}>
            <Ionicons name="cloud-offline-outline" size={scale(40)} color="#CCC" />
            <Text style={styles.muted}>{loadError}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={load}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ── View Mode ── */}
        {!loading && !loadError && transaction && !editing && (
          <>
            <ScrollView
              style={styles.flex}
              contentContainerStyle={styles.scrollPad}
              showsVerticalScrollIndicator={false}
            >
              {/* Hero Card */}
              <View style={styles.heroCard}>
                <View style={[styles.categoryCircle, { backgroundColor: pillBg }]}>
                  <Ionicons
                    name="receipt-outline"
                    size={scale(28)}
                    color={accentColor}
                  />
                </View>

                <Text style={[styles.heroAmount, { color: accentColor }]}>
                  {isExpense ? "-" : "+"}₹{formatAmount(transaction.amount)}
                </Text>

                <Text style={styles.heroMerchant}>{displayName}</Text>

                <View style={styles.heroBadgeRow}>
                  <View style={[styles.typeBadge, { backgroundColor: pillBg }]}>
                    <Ionicons
                      name={isExpense ? "arrow-up" : "arrow-down"}
                      size={scale(12)}
                      color={accentColor}
                    />
                    <Text style={[styles.typeBadgeText, { color: accentColor }]}>
                      {isExpense ? "Expense" : "Income"}
                    </Text>
                  </View>
                  <Text style={styles.heroDate}>
                    {formatDate(transaction.date)}
                  </Text>
                </View>
              </View>

              {/* Details Card */}
              <View style={styles.detailsCard}>
                <IconDetailRow
                  icon="grid-outline"
                  label="Category"
                  value={transaction.category?.name ?? "Uncategorized"}
                />
                <IconDetailRow
                  icon="calendar-outline"
                  label="Date"
                  value={formatDateTime(transaction.date)}
                />
                <IconDetailRow
                  icon="storefront-outline"
                  label="Merchant"
                  value={transaction.merchant || "—"}
                />
                <IconDetailRow
                  icon="location-outline"
                  label="Location"
                  value={transaction.location || "—"}
                />
                <IconDetailRow
                  icon="pricetag-outline"
                  label="Tags"
                  value={
                    transaction.tags?.length
                      ? transaction.tags.join(", ")
                      : "—"
                  }
                />
                <IconDetailRow
                  icon="refresh-outline"
                  label="Recurring"
                  value={transaction.isRecurring ? "Yes" : "No"}
                />
                <IconDetailRow
                  icon="document-text-outline"
                  label="Note"
                  value={transaction.note || "—"}
                />
                <IconDetailRow
                  icon="time-outline"
                  label="Created"
                  value={formatDateTime(transaction.createdAt)}
                />
                <TouchableOpacity
                  style={styles.receiptRow}
                  onPress={() => transaction.receiptUrl && setShowReceipt(true)}
                  activeOpacity={transaction.receiptUrl ? 0.75 : 1}
                >
                  <View style={[styles.iconDetailIconBox, styles.receiptIconBox]}>
                    <Ionicons
                      name="document-attach-outline"
                      size={scale(18)}
                      color={transaction.receiptUrl ? COLORS.orange : COLORS.textGrey}
                    />
                  </View>
                  <View style={styles.iconDetailContent}>
                    <Text style={styles.iconDetailLabel}>Receipt</Text>
                    <Text
                      style={[
                        styles.receiptViewText,
                        !transaction.receiptUrl && { color: COLORS.textGrey },
                      ]}
                    >
                      {transaction.receiptUrl ? "Tap to view" : "No receipt attached"}
                    </Text>
                  </View>
                  {transaction.receiptUrl && (
                    <Ionicons name="chevron-forward" size={scale(16)} color={COLORS.textGrey} />
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>

            {showReceipt && transaction.receiptUrl && (
              <ReceiptModal
                visible={showReceipt}
                url={transaction.receiptUrl}
                onClose={() => setShowReceipt(false)}
              />
            )}

            {/* Bottom Actions */}
            <View style={styles.bottomActions}>
              <TouchableOpacity
                style={styles.editBtn}
                onPress={startEdit}
                disabled={loading || !!loadError || !transaction}
              >
                <Ionicons name="pencil" size={scale(18)} color={COLORS.white} />
                <Text style={styles.editBtnText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={confirmDelete}
                disabled={deleting}
              >
                {deleting ? (
                  <ActivityIndicator size="small" color={DELETE_COLOR} />
                ) : (
                  <>
                    <Ionicons
                      name="trash-outline"
                      size={scale(18)}
                      color={DELETE_COLOR}
                    />
                    <Text style={styles.deleteBtnText}>Delete</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </>
        )}

        {/* ── Edit Mode ── */}
        {!loading && !loadError && transaction && editing && (
          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.scrollPad}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.card}>
              <View style={styles.typeToggle}>
                <TouchableOpacity
                  style={[
                    styles.typeBtn,
                    type === "EXPENSE" && styles.typeBtnExpense,
                  ]}
                  onPress={() => setType("EXPENSE")}
                >
                  <Text
                    style={[
                      styles.typeBtnText,
                      type === "EXPENSE" && { color: COLORS.white },
                    ]}
                  >
                    Expense
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.typeBtn,
                    type === "INCOME" && styles.typeBtnIncome,
                  ]}
                  onPress={() => setType("INCOME")}
                >
                  <Text
                    style={[
                      styles.typeBtnText,
                      type === "INCOME" && { color: COLORS.white },
                    ]}
                  >
                    Income
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.inputLabel}>Amount (₹) *</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 1500"
                  placeholderTextColor={COLORS.textGrey}
                  keyboardType="numeric"
                  value={amount}
                  onChangeText={setAmount}
                />
              </View>

              <Text style={styles.inputLabel}>Category *</Text>
              {catLoading ? (
                <ActivityIndicator
                  color={COLORS.orange}
                  style={{ marginVertical: scale(12) }}
                />
              ) : (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.chipScroll}
                >
                  {categories.map((cat) => (
                    <TouchableOpacity
                      key={cat.id}
                      style={[
                        styles.chip,
                        categoryId === cat.id && styles.chipActive,
                      ]}
                      onPress={() => setCategoryId(cat.id)}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          categoryId === cat.id && styles.chipTextActive,
                        ]}
                      >
                        {cat.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}

              <Text style={styles.inputLabel}>Date * (YYYY-MM-DD)</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 2026-04-12"
                  placeholderTextColor={COLORS.textGrey}
                  value={date}
                  onChangeText={setDate}
                  keyboardType="numbers-and-punctuation"
                />
              </View>

              <Text style={styles.inputLabel}>Merchant</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Amazon"
                  placeholderTextColor={COLORS.textGrey}
                  value={merchant}
                  onChangeText={setMerchant}
                />
              </View>

              <Text style={styles.inputLabel}>Note</Text>
              <View style={[styles.inputWrapper, { minHeight: scale(80) }]}>
                <TextInput
                  style={[styles.input, { textAlignVertical: "top" }]}
                  placeholder="Add a note…"
                  placeholderTextColor={COLORS.textGrey}
                  value={note}
                  onChangeText={setNote}
                  multiline
                  numberOfLines={3}
                />
              </View>

              <Text style={styles.inputLabel}>Location</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Mumbai"
                  placeholderTextColor={COLORS.textGrey}
                  value={location}
                  onChangeText={setLocation}
                />
              </View>

              <Text style={styles.inputLabel}>Tags (comma separated)</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. groceries, monthly"
                  placeholderTextColor={COLORS.textGrey}
                  value={tags}
                  onChangeText={setTags}
                />
              </View>

              <View style={styles.switchRow}>
                <View>
                  <Text style={styles.switchLabel}>Recurring</Text>
                  <Text style={styles.switchSub}>Repeats every month</Text>
                </View>
                <Switch
                  value={isRecurring}
                  onValueChange={setIsRecurring}
                  trackColor={{ false: "#E0E0E0", true: COLORS.orange }}
                  thumbColor={COLORS.white}
                />
              </View>

              <Text style={styles.inputLabel}>Receipt</Text>
              <View style={styles.editReceiptRow}>
                <View style={styles.editReceiptInfo}>
                  <Ionicons
                    name="document-attach-outline"
                    size={scale(18)}
                    color={transaction.receiptUrl ? COLORS.orange : COLORS.textGrey}
                  />
                  <Text
                    style={[
                      styles.editReceiptText,
                      !transaction.receiptUrl && { color: COLORS.textGrey },
                    ]}
                  >
                    {transaction.receiptUrl ? "Receipt attached" : "No receipt attached"}
                  </Text>
                </View>
                {transaction.receiptUrl && (
                  <TouchableOpacity
                    onPress={handleDeleteReceipt}
                    disabled={deletingReceipt}
                    hitSlop={8}
                  >
                    {deletingReceipt ? (
                      <ActivityIndicator size="small" color={DELETE_COLOR} />
                    ) : (
                      <Text style={styles.receiptDeleteText}>Delete</Text>
                    )}
                  </TouchableOpacity>
                )}
              </View>

              {formError ? (
                <Text style={styles.errorText}>{formError}</Text>
              ) : null}
            </View>
          </ScrollView>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function ReceiptModal({
  visible,
  url,
  onClose,
}: {
  visible: boolean;
  url: string;
  onClose: () => void;
}) {
  return (
    <Modal visible={visible} animationType="slide" statusBarTranslucent>
      <SafeAreaView style={receiptStyles.root} edges={["top", "bottom"]}>
        <View style={receiptStyles.header}>
          <TouchableOpacity onPress={onClose} hitSlop={12} style={receiptStyles.headerBtn}>
            <Ionicons name="close" size={scale(26)} color="#fff" />
          </TouchableOpacity>
          <Text style={receiptStyles.title}>Receipt</Text>
          <TouchableOpacity
            onPress={() => Linking.openURL(url)}
            hitSlop={12}
            style={receiptStyles.headerBtn}
          >
            <Ionicons name="open-outline" size={scale(22)} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={receiptStyles.imageWrapper}>
          <Image
            source={{ uri: url }}
            style={receiptStyles.image}
            contentFit="contain"
            transition={200}
          />
        </View>

        <TouchableOpacity
          style={receiptStyles.downloadBtn}
          onPress={() => Linking.openURL(url)}
          activeOpacity={0.85}
        >
          <Ionicons name="download-outline" size={scale(20)} color="#fff" />
          <Text style={receiptStyles.downloadText}>Download Receipt</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </Modal>
  );
}

const receiptStyles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#000",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: scale(16),
    paddingVertical: scale(12),
  },
  headerBtn: {
    width: scale(40),
    alignItems: "center",
  },
  title: {
    color: "#fff",
    fontSize: scale(17),
    fontWeight: "700",
  },
  imageWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  downloadBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: scale(8),
    backgroundColor: COLORS.orange,
    marginHorizontal: scale(20),
    marginBottom: scale(12),
    paddingVertical: scale(16),
    borderRadius: scale(16),
  },
  downloadText: {
    color: "#fff",
    fontSize: scale(16),
    fontWeight: "700",
  },
});

function IconDetailRow({
  icon,
  label,
  value,
  isLast = false,
}: {
  icon: string;
  label: string;
  value: string;
  isLast?: boolean;
}) {
  return (
    <View
      style={[
        styles.iconDetailRow,
        !isLast && { borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
      ]}
    >
      <View style={styles.iconDetailIconBox}>
        <Ionicons name={icon as any} size={scale(18)} color={COLORS.orange} />
      </View>
      <View style={styles.iconDetailContent}>
        <Text style={styles.iconDetailLabel}>{label}</Text>
        <Text style={styles.iconDetailValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  flex: { flex: 1 },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: scale(12),
    paddingVertical: scale(10),
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    color: COLORS.white,
    fontSize: scale(17),
    fontWeight: "700",
  },
  headerIconBtn: {
    minWidth: scale(44),
    alignItems: "center",
    justifyContent: "center",
  },
  saveHeaderText: {
    color: COLORS.orange,
    fontSize: scale(16),
    fontWeight: "700",
  },

  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: scale(10),
    paddingHorizontal: scale(24),
  },
  muted: {
    color: COLORS.textGrey,
    fontSize: scale(14),
    textAlign: "center",
  },
  retryBtn: {
    marginTop: scale(8),
    paddingHorizontal: scale(20),
    paddingVertical: scale(10),
    backgroundColor: COLORS.orange,
    borderRadius: scale(12),
  },
  retryText: {
    color: COLORS.white,
    fontWeight: "700",
    fontSize: scale(14),
  },

  scrollPad: {
    paddingHorizontal: scale(15),
    paddingTop: scale(4),
    paddingBottom: scale(16),
  },

  // ── Hero Card ──
  heroCard: {
    backgroundColor: COLORS.card,
    borderRadius: scale(24),
    paddingVertical: scale(28),
    paddingHorizontal: scale(20),
    alignItems: "center",
    marginBottom: scale(12),
  },
  categoryCircle: {
    width: scale(64),
    height: scale(64),
    borderRadius: scale(32),
    alignItems: "center",
    justifyContent: "center",
    marginBottom: scale(18),
  },
  heroAmount: {
    fontSize: scale(36),
    fontWeight: "800",
    letterSpacing: -0.5,
    marginBottom: scale(6),
  },
  heroMerchant: {
    fontSize: scale(15),
    color: COLORS.textGrey,
    fontWeight: "500",
    marginBottom: scale(18),
  },
  heroBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(10),
  },
  typeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(4),
    paddingHorizontal: scale(10),
    paddingVertical: scale(5),
    borderRadius: scale(20),
  },
  typeBadgeText: {
    fontSize: scale(12),
    fontWeight: "700",
  },
  heroDate: {
    fontSize: scale(13),
    color: COLORS.textGrey,
    fontWeight: "500",
  },

  // ── Details Card ──
  detailsCard: {
    backgroundColor: COLORS.card,
    borderRadius: scale(24),
    overflow: "hidden",
    marginBottom: scale(8),
  },
  iconDetailRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: scale(14),
    paddingHorizontal: scale(16),
    gap: scale(14),
  },
  iconDetailIconBox: {
    width: scale(38),
    height: scale(38),
    borderRadius: scale(12),
    backgroundColor: COLORS.iconBg,
    alignItems: "center",
    justifyContent: "center",
  },
  iconDetailContent: { flex: 1 },
  iconDetailLabel: {
    fontSize: scale(12),
    color: COLORS.textGrey,
    fontWeight: "500",
    marginBottom: scale(3),
  },
  iconDetailValue: {
    fontSize: scale(15),
    color: COLORS.text,
    fontWeight: "600",
  },

  // ── Bottom Actions ──
  bottomActions: {
    flexDirection: "row",
    paddingHorizontal: scale(15),
    paddingTop: scale(8),
    paddingBottom: scale(12),
    gap: scale(12),
  },
  editBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: scale(8),
    backgroundColor: COLORS.orange,
    borderRadius: scale(16),
    paddingVertical: scale(16),
  },
  editBtnText: {
    color: COLORS.white,
    fontSize: scale(16),
    fontWeight: "700",
  },
  deleteBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: scale(8),
    backgroundColor: COLORS.white,
    borderRadius: scale(16),
    paddingVertical: scale(16),
    borderWidth: 1.5,
    borderColor: DELETE_COLOR,
  },
  deleteBtnText: {
    color: DELETE_COLOR,
    fontSize: scale(16),
    fontWeight: "700",
  },

  // ── Edit Mode ──
  card: {
    backgroundColor: COLORS.card,
    borderRadius: scale(24),
    padding: scale(20),
  },
  typeToggle: {
    flexDirection: "row",
    backgroundColor: "#F3F4F6",
    borderRadius: scale(12),
    padding: scale(4),
    marginBottom: scale(4),
  },
  typeBtn: {
    flex: 1,
    paddingVertical: scale(10),
    alignItems: "center",
    borderRadius: scale(10),
  },
  typeBtnExpense: { backgroundColor: COLORS.orange },
  typeBtnIncome: { backgroundColor: COLORS.income },
  typeBtnText: {
    fontWeight: "600",
    fontSize: scale(14),
    color: COLORS.textGrey,
  },
  inputLabel: {
    fontSize: scale(13),
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: scale(8),
    marginTop: scale(16),
  },
  inputWrapper: {
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: scale(12),
    paddingHorizontal: scale(14),
    paddingVertical: scale(12),
  },
  input: {
    fontSize: scale(14),
    color: COLORS.text,
    padding: 0,
  },
  chipScroll: { marginBottom: scale(4) },
  chip: {
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: scale(20),
    paddingHorizontal: scale(14),
    paddingVertical: scale(8),
    marginRight: scale(8),
    backgroundColor: COLORS.white,
  },
  chipActive: { backgroundColor: COLORS.orange, borderColor: COLORS.orange },
  chipText: { fontSize: scale(13), color: COLORS.text, fontWeight: "500" },
  chipTextActive: { color: COLORS.white },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: scale(16),
    paddingVertical: scale(4),
  },
  switchLabel: {
    fontSize: scale(14),
    fontWeight: "600",
    color: COLORS.text,
  },
  switchSub: {
    fontSize: scale(12),
    color: COLORS.textGrey,
    marginTop: scale(2),
  },
  errorText: {
    color: DELETE_COLOR,
    fontSize: scale(13),
    marginTop: scale(12),
  },

  receiptRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: scale(14),
    paddingHorizontal: scale(16),
    gap: scale(14),
  },
  receiptIconBox: {
    backgroundColor: "#FFF7ED",
  },
  receiptViewText: {
    fontSize: scale(15),
    color: COLORS.orange,
    fontWeight: "600",
  },
  editReceiptRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: scale(12),
    paddingHorizontal: scale(14),
    paddingVertical: scale(12),
  },
  editReceiptInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(8),
    flex: 1,
  },
  editReceiptText: {
    fontSize: scale(14),
    color: COLORS.text,
    fontWeight: "500",
  },
  receiptDeleteText: {
    color: DELETE_COLOR,
    fontSize: scale(13),
    fontWeight: "600",
  },
});
