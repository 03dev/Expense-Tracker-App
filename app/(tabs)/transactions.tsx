/**
 * app/(tabs)/transactions.tsx — Transactions Screen
 *
 * - Full transaction list with search
 * - Add Transaction modal matching Prisma model exactly
 * - Add Category mini modal (same as budget screen)
 */

import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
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
import { useCategories } from "../../hooks/useCategory";
import { useTransactions } from "../../hooks/useTransaction";
import { createCategory } from "../../services/categoryService";
import { createTransaction } from "../../services/TransactionService";
import { Transaction } from "../../types";

// ─── Responsive scale ─────────────────────────────────────────────────────────
const { width: W } = Dimensions.get("window");
const scale = (n: number) => Math.round((W / 390) * n);

// ─── Design tokens ────────────────────────────────────────────────────────────
const COLORS = {
  bg: "#181818",
  card: "#FFFFFF",
  orange: "#F97316",
  text: "#111111",
  textGrey: "#888888",
  white: "#FFFFFF",
  income: "#22C55E",
  expense: "#EF4444",
} as const;

const TAB_CLEARANCE = Platform.select({
  ios: scale(60) + scale(28) + 16,
  android: scale(60) + scale(20) + 16,
  default: 100,
});

// ─── Helpers ──────────────────────────────────────────────────────────────────
const formatAmount = (amount: number) =>
  amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const formatDate = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

// Today as ISO date string for default date field e.g. "2026-04-07"
const todayISO = () => new Date().toISOString().split("T")[0];

// ─── Transaction Item ─────────────────────────────────────────────────────────
function TransactionItem({ item }: { item: Transaction }) {
  const isIncome = item.type === "INCOME";
  // Backend has no title — use merchant → note → "Transaction" as display name
  const displayName = item.merchant ?? item.note ?? "Transaction";

  return (
    <View style={styles.txRow}>
      <View
        style={[
          styles.txIcon,
          { backgroundColor: isIncome ? "#DCFCE7" : "#FEE2E2" },
        ]}
      >
        <Ionicons
          name={isIncome ? "arrow-down" : "arrow-up"}
          size={scale(16)}
          color={isIncome ? COLORS.income : COLORS.expense}
        />
      </View>

      <View style={styles.txInfo}>
        <Text style={styles.txTitle} numberOfLines={1}>
          {displayName}
        </Text>
        <Text style={styles.txDate}>{formatDate(item.date)}</Text>
      </View>

      <View style={styles.txRight}>
        <Text
          style={[
            styles.txAmount,
            { color: isIncome ? COLORS.income : COLORS.expense },
          ]}
        >
          {isIncome ? "+" : "-"}₹{formatAmount(item.amount)}
        </Text>
        <Text style={styles.txCategory}>
          {item.category?.name ?? "Uncategorized"}
        </Text>
      </View>
    </View>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

// ─── Add Category Mini Modal ──────────────────────────────────────────────────
function AddCategoryModal({
  visible,
  onClose,
  onSuccess,
}: {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError("Category name is required.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await createCategory({ name: name.trim() });
      setName("");
      onSuccess();
      onClose();
    } catch {
      setError("Failed to create category.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.miniOverlay}>
        <View style={styles.miniSheet}>
          <Text style={styles.modalTitle}>New Category</Text>

          <View style={[styles.inputWrapper, { marginTop: scale(16) }]}>
            <TextInput
              style={styles.input}
              placeholder="Category name"
              placeholderTextColor={COLORS.textGrey}
              value={name}
              onChangeText={setName}
              autoFocus
            />
          </View>

          {error && <Text style={styles.errorText}>{error}</Text>}

          <View style={styles.miniActions}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.submitBtn,
                { flex: 1, marginTop: 0 },
                submitting && { opacity: 0.7 },
              ]}
              onPress={handleSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color={COLORS.white} size="small" />
              ) : (
                <Text style={styles.submitText}>Create</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// ─── Add Transaction Modal ────────────────────────────────────────────────────
// Fields match Prisma Transaction model exactly:
// amount, type, categoryId, date (required)
// note, merchant, location, isRecurring, tags (optional)
function AddTransactionModal({
  visible,
  onClose,
  onSuccess,
}: {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const {
    categories,
    loading: catLoading,
    refetch: refetchCats,
  } = useCategories();

  // ── Form state — matches Prisma model ────────────────────────────────────
  const [type, setType] = useState<"INCOME" | "EXPENSE">("EXPENSE");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState(todayISO());
  const [note, setNote] = useState("");
  const [merchant, setMerchant] = useState("");
  const [location, setLocation] = useState("");
  const [isRecurring, setIsRecurring] = useState(false);
  const [tags, setTags] = useState(""); // comma-separated input

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAddCategory, setShowAddCategory] = useState(false);

  const reset = () => {
    setType("EXPENSE");
    setAmount("");
    setCategoryId("");
    setDate(todayISO());
    setNote("");
    setMerchant("");
    setLocation("");
    setIsRecurring(false);
    setTags("");
    setError(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async () => {
    // Validation
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      setError("Please enter a valid amount.");
      return;
    }
    if (!categoryId) {
      setError("Please select a category.");
      return;
    }
    if (!date) {
      setError("Please enter a date.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await createTransaction({
        amount: Number(amount),
        type,
        categoryId,
        date,
        // Optional fields — only send if filled
        ...(note.trim() && { note: note.trim() }),
        ...(merchant.trim() && { merchant: merchant.trim() }),
        ...(location.trim() && { location: location.trim() }),
        isRecurring,
        // tags: split "salary, monthly" → ["salary", "monthly"]
        tags: tags.trim()
          ? tags
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean)
          : [],
      });
      reset();
      onSuccess(); // refetch transactions
      onClose();
    } catch {
      setError("Failed to create transaction. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Modal
        visible={visible}
        animationType="slide"
        transparent
        onRequestClose={handleClose}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Transaction</Text>
              <TouchableOpacity onPress={handleClose}>
                <Ionicons name="close" size={scale(22)} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* ── Type toggle: INCOME / EXPENSE ── */}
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

              {/* ── Amount (required) ── */}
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

              {/* ── Category (required) ── */}
              <View style={styles.labelRow}>
                <Text style={styles.inputLabel}>Category *</Text>
                <TouchableOpacity
                  style={styles.newCategoryBtn}
                  onPress={() => setShowAddCategory(true)}
                >
                  <Ionicons
                    name="add-circle-outline"
                    size={scale(14)}
                    color={COLORS.orange}
                  />
                  <Text style={styles.newCategoryText}>New Category</Text>
                </TouchableOpacity>
              </View>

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

              {/* ── Date (required) ── */}
              <Text style={styles.inputLabel}>Date * (YYYY-MM-DD)</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 2026-04-07"
                  placeholderTextColor={COLORS.textGrey}
                  value={date}
                  onChangeText={setDate}
                  keyboardType="numbers-and-punctuation"
                />
              </View>

              {/* ── Merchant (optional) ── */}
              <Text style={styles.inputLabel}>Merchant</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Amazon, Swiggy"
                  placeholderTextColor={COLORS.textGrey}
                  value={merchant}
                  onChangeText={setMerchant}
                />
              </View>

              {/* ── Note (optional) ── */}
              <Text style={styles.inputLabel}>Note</Text>
              <View style={[styles.inputWrapper, { minHeight: scale(80) }]}>
                <TextInput
                  style={[styles.input, { textAlignVertical: "top" }]}
                  placeholder="Add a note..."
                  placeholderTextColor={COLORS.textGrey}
                  value={note}
                  onChangeText={setNote}
                  multiline
                  numberOfLines={3}
                />
              </View>

              {/* ── Location (optional) ── */}
              <Text style={styles.inputLabel}>Location</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Mumbai, Online"
                  placeholderTextColor={COLORS.textGrey}
                  value={location}
                  onChangeText={setLocation}
                />
              </View>

              {/* ── Tags (optional) ── */}
              <Text style={styles.inputLabel}>Tags (comma separated)</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. salary, monthly, groceries"
                  placeholderTextColor={COLORS.textGrey}
                  value={tags}
                  onChangeText={setTags}
                />
              </View>

              {/* ── Is Recurring toggle ── */}
              <View style={styles.switchRow}>
                <View>
                  <Text style={styles.switchLabel}>Recurring Transaction</Text>
                  <Text style={styles.switchSub}>Repeats every month</Text>
                </View>
                <Switch
                  value={isRecurring}
                  onValueChange={setIsRecurring}
                  trackColor={{ false: "#E0E0E0", true: COLORS.orange }}
                  thumbColor={COLORS.white}
                />
              </View>

              {error && <Text style={styles.errorText}>{error}</Text>}

              {/* Submit */}
              <TouchableOpacity
                style={[styles.submitBtn, submitting && { opacity: 0.7 }]}
                onPress={handleSubmit}
                disabled={submitting}
                activeOpacity={0.85}
              >
                {submitting ? (
                  <ActivityIndicator color={COLORS.white} />
                ) : (
                  <Text style={styles.submitText}>Add Transaction</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Add Category mini modal on top */}
      <AddCategoryModal
        visible={showAddCategory}
        onClose={() => setShowAddCategory(false)}
        onSuccess={refetchCats}
      />
    </>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function TransactionsScreen() {
  const { transactions, loading, error, refetch } = useTransactions();
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);

  const filtered = useMemo(() => {
    if (!search.trim()) return transactions;
    const q = search.toLowerCase();
    return transactions.filter((t: Transaction) => {
      const name = (t.merchant ?? t.note ?? "").toLowerCase();
      const cat = (t.category?.name ?? "").toLowerCase();
      return name.includes(q) || cat.includes(q);
    });
  }, [transactions, search]);

  return (
    <SafeAreaView style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Transactions</Text>
        <TouchableOpacity style={styles.filterBtn} activeOpacity={0.7}>
          <Ionicons
            name="filter-outline"
            size={scale(20)}
            color={COLORS.white}
          />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchWrapper}>
        <Ionicons
          name="search-outline"
          size={scale(16)}
          color={COLORS.textGrey}
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Search for name"
          placeholderTextColor={COLORS.textGrey}
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch("")}>
            <Ionicons
              name="close-circle"
              size={scale(16)}
              color={COLORS.textGrey}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* List card */}
      <View style={styles.card}>
        {loading && (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={COLORS.orange} />
            <Text style={styles.statusText}>Loading transactions...</Text>
          </View>
        )}
        {!loading && error && (
          <View style={styles.centered}>
            <Ionicons
              name="cloud-offline-outline"
              size={scale(40)}
              color="#CCC"
            />
            <Text style={styles.statusText}>{error}</Text>
          </View>
        )}
        {!loading && !error && filtered.length === 0 && (
          <View style={styles.centered}>
            <Ionicons name="receipt-outline" size={scale(40)} color="#CCC" />
            <Text style={styles.statusText}>
              {search ? "No results found" : "No transactions yet"}
            </Text>
          </View>
        )}
        {!loading && !error && filtered.length > 0 && (
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <TransactionItem item={item} />}
            ItemSeparatorComponent={Separator}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />
        )}
      </View>

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.85}
        onPress={() => setShowModal(true)}
      >
        <Ionicons name="add" size={scale(28)} color={COLORS.white} />
      </TouchableOpacity>

      {/* Add Transaction Modal */}
      <AddTransactionModal
        visible={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={refetch}
      />
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
    paddingBottom: TAB_CLEARANCE,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: scale(20),
    paddingTop: scale(16),
    paddingBottom: scale(12),
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: scale(20),
    fontWeight: "700",
  },
  filterBtn: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    backgroundColor: "rgba(255,255,255,0.1)",
    justifyContent: "center",
    alignItems: "center",
  },

  searchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: scale(20),
    marginBottom: scale(16),
    borderWidth: 1.5,
    borderColor: COLORS.orange,
    borderRadius: scale(12),
    paddingHorizontal: scale(12),
    paddingVertical: scale(10),
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  searchIcon: { marginRight: scale(8) },
  searchInput: {
    flex: 1,
    color: COLORS.white,
    fontSize: scale(14),
    padding: 0,
  },

  card: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: scale(24),
    marginHorizontal: scale(15),
    overflow: "hidden",
  },
  listContent: { paddingVertical: scale(8) },

  txRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: scale(16),
    paddingVertical: scale(12),
    gap: scale(12),
  },
  txIcon: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    justifyContent: "center",
    alignItems: "center",
  },
  txInfo: { flex: 1 },
  txTitle: {
    fontSize: scale(14),
    fontWeight: "600",
    color: COLORS.text,
  },
  txDate: {
    fontSize: scale(12),
    color: COLORS.textGrey,
    marginTop: scale(2),
  },
  txRight: { alignItems: "flex-end" },
  txAmount: {
    fontSize: scale(14),
    fontWeight: "700",
  },
  txCategory: {
    fontSize: scale(11),
    color: COLORS.textGrey,
    marginTop: scale(2),
  },
  separator: {
    height: 1,
    backgroundColor: "#F3F4F6",
    marginHorizontal: scale(16),
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: scale(10),
    paddingVertical: scale(60),
  },
  statusText: {
    color: COLORS.textGrey,
    fontSize: scale(14),
    marginTop: scale(4),
  },

  fab: {
    position: "absolute",
    bottom: TAB_CLEARANCE! + scale(16),
    right: scale(24),
    width: scale(54),
    height: scale(54),
    borderRadius: scale(27),
    backgroundColor: COLORS.orange,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },

  /* Modal */
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: scale(24),
    borderTopRightRadius: scale(24),
    padding: scale(24),
    maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: scale(8),
  },
  modalTitle: {
    fontSize: scale(18),
    fontWeight: "700",
    color: COLORS.text,
  },

  /* Type toggle */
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
  typeBtnExpense: { backgroundColor: COLORS.expense },
  typeBtnIncome: { backgroundColor: COLORS.income },
  typeBtnText: {
    fontWeight: "600",
    fontSize: scale(14),
    color: COLORS.textGrey,
  },

  /* Label row */
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: scale(16),
    marginBottom: scale(8),
  },
  newCategoryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(4),
  },
  newCategoryText: {
    color: COLORS.orange,
    fontSize: scale(12),
    fontWeight: "600",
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

  /* Recurring switch */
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
    color: "#EF4444",
    fontSize: scale(13),
    marginTop: scale(8),
  },
  submitBtn: {
    backgroundColor: COLORS.orange,
    borderRadius: scale(14),
    paddingVertical: scale(14),
    alignItems: "center",
    marginTop: scale(24),
    marginBottom: scale(8),
  },
  submitText: {
    color: COLORS.white,
    fontSize: scale(15),
    fontWeight: "700",
  },

  /* Add Category mini modal */
  miniOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    paddingHorizontal: scale(32),
  },
  miniSheet: {
    backgroundColor: COLORS.white,
    borderRadius: scale(20),
    padding: scale(24),
  },
  miniActions: {
    flexDirection: "row",
    gap: scale(12),
    marginTop: scale(16),
  },
  cancelBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: scale(14),
    paddingVertical: scale(14),
    alignItems: "center",
  },
  cancelText: {
    color: COLORS.textGrey,
    fontWeight: "600",
    fontSize: scale(14),
  },
});
