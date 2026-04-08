/**
 * app/(tabs)/budget.tsx — Budget Screen
 *
 * Changes from previous version:
 * 1. budgetService now reads res.data.data.budgets (correct path)
 * 2. Category names now show correctly after backend include fix
 * 3. "+ New Category" button added inside the add budget modal
 */

import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useBudget } from "../../hooks/useBudget";
import { useCategories } from "../../hooks/useCategory";
import { useDashboard } from "../../hooks/useDashbaord";
import { createBudget } from "../../services/BudgetService";
import { createCategory } from "../../services/categoryService";
import { Budget } from "../../types";

// ─── Responsive scale ─────────────────────────────────────────────────────────
const { width: W } = Dimensions.get("window");
const scale = (n: number) => Math.round((W / 390) * n);

// ─── Design tokens ────────────────────────────────────────────────────────────
const COLORS = {
  bg: "#181818",
  white: "#FFFFFF",
  orange: "#F97316",
  text: "#111111",
  textGrey: "#888888",
  card: "#FFFFFF",
  cardBg: "#F9F9F9",
} as const;

const TAB_CLEARANCE = Platform.select({
  ios: scale(60) + scale(28) + 16,
  android: scale(60) + scale(20) + 16,
  default: 100,
});

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

// ─── Helper ───────────────────────────────────────────────────────────────────
const formatAmount = (n: number) =>
  n.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

// ─── Budget Card ──────────────────────────────────────────────────────────────
function BudgetCard({ item }: { item: Budget }) {
  const spent = item.spent ?? 0;
  const limit = item.amount;
  const progress = limit > 0 ? Math.min(spent / limit, 1) : 0;
  const isOver = progress >= 1;

  return (
    <View style={styles.budgetCard}>
      <View style={styles.budgetIcon}>
        <Ionicons
          name="pricetag-outline"
          size={scale(18)}
          color={COLORS.orange}
        />
      </View>

      {/* ✅ Shows real category name from backend include */}
      <Text style={styles.budgetCategory} numberOfLines={1}>
        {item.category?.name ?? "Unknown"}
      </Text>

      <Text style={styles.budgetAmounts}>
        ₹{formatAmount(spent)} / ₹{formatAmount(limit)}
      </Text>

      <View style={styles.progressBg}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${progress * 100}%`,
              backgroundColor: isOver ? "#EF4444" : COLORS.orange,
            },
          ]}
        />
      </View>

      <Text
        style={[
          styles.budgetPct,
          { color: isOver ? "#EF4444" : COLORS.textGrey },
        ]}
      >
        {Math.round(progress * 100)}%
      </Text>
    </View>
  );
}

// ─── Add Category Mini Modal ──────────────────────────────────────────────────
function AddCategoryModal({
  visible,
  onClose,
  onSuccess,
}: {
  visible: boolean;
  onClose: () => void;
  onSuccess: (name: string) => void;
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
      const created = await createCategory({ name: name.trim() });
      setName("");
      onSuccess(created.name); // pass new category name back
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

// ─── Add Budget Modal ─────────────────────────────────────────────────────────
function AddBudgetModal({
  visible,
  onClose,
  onSuccess,
}: {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const now = new Date();
  const {
    categories,
    loading: catLoading,
    refetch: refetchCats,
  } = useCategories();

  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAddCategory, setShowAddCategory] = useState(false);

  const reset = () => {
    setAmount("");
    setCategoryId("");
    setMonth(now.getMonth() + 1);
    setYear(now.getFullYear());
    setError(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async () => {
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      setError("Please enter a valid amount.");
      return;
    }
    if (!categoryId) {
      setError("Please select a category.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await createBudget({ amount: Number(amount), categoryId, month, year });
      reset();
      onSuccess();
      onClose();
    } catch {
      setError("Failed to create budget. Please try again.");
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
              <Text style={styles.modalTitle}>Add Budget</Text>
              <TouchableOpacity onPress={handleClose}>
                <Ionicons name="close" size={scale(22)} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Amount */}
              <Text style={styles.inputLabel}>Amount (₹)</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 5000"
                  placeholderTextColor={COLORS.textGrey}
                  keyboardType="numeric"
                  value={amount}
                  onChangeText={setAmount}
                />
              </View>

              {/* Category row header */}
              <View style={styles.labelRow}>
                <Text style={styles.inputLabel}>Category</Text>
                {/* ✅ + New Category button */}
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

              {/* Category chips */}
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

              {/* Month */}
              <Text style={styles.inputLabel}>Month</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.chipScroll}
              >
                {MONTHS.map((m, i) => (
                  <TouchableOpacity
                    key={m}
                    style={[styles.chip, month === i + 1 && styles.chipActive]}
                    onPress={() => setMonth(i + 1)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        month === i + 1 && styles.chipTextActive,
                      ]}
                    >
                      {m.slice(0, 3)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {/* Year */}
              <Text style={styles.inputLabel}>Year</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={String(year)}
                  onChangeText={(v) => setYear(Number(v))}
                  maxLength={4}
                />
              </View>

              {error && <Text style={styles.errorText}>{error}</Text>}

              <TouchableOpacity
                style={[styles.submitBtn, submitting && { opacity: 0.7 }]}
                onPress={handleSubmit}
                disabled={submitting}
                activeOpacity={0.85}
              >
                {submitting ? (
                  <ActivityIndicator color={COLORS.white} />
                ) : (
                  <Text style={styles.submitText}>Create Budget</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ✅ Add Category mini modal — sits on top of budget modal */}
      <AddCategoryModal
        visible={showAddCategory}
        onClose={() => setShowAddCategory(false)}
        onSuccess={() => {
          refetchCats(); // refresh category list so new one appears
        }}
      />
    </>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function BudgetScreen() {
  const now = new Date();
  const [showModal, setShowModal] = useState(false);

  const { budgets, loading, error, refetch } = useBudget({
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  });

  const { data: dashboard } = useDashboard();

  return (
    <SafeAreaView style={styles.root}>
      {/* Dark header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Budgeting</Text>
        <Text style={styles.headerSub}>Total Balance</Text>
        <Text style={styles.headerBalance}>
          ₹ {formatAmount(dashboard?.totalBalance ?? 0)}
        </Text>
      </View>

      {/* White card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Your Budget</Text>

        {loading && (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={COLORS.orange} />
          </View>
        )}

        {!loading && error && (
          <View style={styles.centered}>
            <Ionicons
              name="cloud-offline-outline"
              size={scale(36)}
              color="#CCC"
            />
            <Text style={styles.statusText}>{error}</Text>
          </View>
        )}

        {!loading && !error && budgets.length === 0 && (
          <View style={styles.centered}>
            <Ionicons name="wallet-outline" size={scale(36)} color="#CCC" />
            <Text style={styles.statusText}>No budgets for this month</Text>
          </View>
        )}

        {!loading && !error && budgets.length > 0 && (
          <FlatList
            data={budgets}
            keyExtractor={(b) => b.id}
            numColumns={2}
            columnWrapperStyle={styles.gridRow}
            renderItem={({ item }) => <BudgetCard item={item} />}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.gridContent}
            scrollEnabled={false}
          />
        )}

        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => setShowModal(true)}
          activeOpacity={0.85}
        >
          <Text style={styles.addBtnText}>+ Add new budgeting</Text>
        </TouchableOpacity>
      </View>

      <AddBudgetModal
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
    alignItems: "center",
    paddingVertical: scale(24),
    paddingHorizontal: scale(20),
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: scale(18),
    fontWeight: "700",
  },
  headerSub: {
    color: "rgba(255,255,255,0.6)",
    fontSize: scale(13),
    marginTop: scale(4),
  },
  headerBalance: {
    color: COLORS.white,
    fontSize: scale(36),
    fontWeight: "900",
    marginTop: scale(4),
    letterSpacing: -1,
  },

  card: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: scale(28),
    marginHorizontal: scale(15),
    padding: scale(20),
  },
  cardTitle: {
    fontSize: scale(16),
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: scale(16),
  },

  gridContent: { gap: scale(12) },
  gridRow: { gap: scale(12) },

  budgetCard: {
    flex: 1,
    backgroundColor: COLORS.cardBg,
    borderRadius: scale(16),
    padding: scale(14),
    borderWidth: 1,
    borderColor: "#F0F0F0",
  },
  budgetIcon: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    backgroundColor: "#FFF3E8",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: scale(8),
  },
  budgetCategory: {
    fontSize: scale(13),
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: scale(4),
  },
  budgetAmounts: {
    fontSize: scale(10),
    color: COLORS.textGrey,
    marginBottom: scale(8),
  },
  progressBg: {
    height: scale(4),
    backgroundColor: "#F0F0F0",
    borderRadius: scale(2),
    overflow: "hidden",
    marginBottom: scale(4),
  },
  progressFill: {
    height: "100%",
    borderRadius: scale(2),
  },
  budgetPct: {
    fontSize: scale(10),
    fontWeight: "600",
    textAlign: "right",
  },

  addBtn: {
    marginTop: scale(16),
    borderWidth: 1.5,
    borderColor: COLORS.orange,
    borderRadius: scale(14),
    paddingVertical: scale(14),
    alignItems: "center",
  },
  addBtnText: {
    color: COLORS.orange,
    fontSize: scale(14),
    fontWeight: "600",
  },

  centered: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: scale(40),
    gap: scale(10),
  },
  statusText: {
    color: COLORS.textGrey,
    fontSize: scale(14),
  },

  /* Add Budget Modal */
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
    maxHeight: "85%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: scale(4),
  },
  modalTitle: {
    fontSize: scale(18),
    fontWeight: "700",
    color: COLORS.text,
  },

  /* Label row with New Category button */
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
  chipActive: {
    backgroundColor: COLORS.orange,
    borderColor: COLORS.orange,
  },
  chipText: {
    fontSize: scale(13),
    color: COLORS.text,
    fontWeight: "500",
  },
  chipTextActive: { color: COLORS.white },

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
