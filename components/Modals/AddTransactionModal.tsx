import { COLORS, scale } from "@/constants/Theme";
import { useCategories } from "@/hooks/useCategories";
import { usePaymentMethods } from "@/hooks/usePaymentMethods";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { createTransaction, ReceiptAttachment } from "../../services/TransactionService";
import { AddCategoryModal } from "./AddCategoryModal";
import { styles } from "./AddTransaction.styles";

const WEEK_DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTH_NAMES = [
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


const parseISODate = (iso: string) => {
  const parsed = new Date(`${iso}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
};

const formatLocalISODate = (dateValue: Date) => {
  const year = dateValue.getFullYear();
  const month = String(dateValue.getMonth() + 1).padStart(2, "0");
  const day = String(dateValue.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};
const todayISO = () => formatLocalISODate(new Date());

const toBackendDateTime = (isoDateOnly: string) => {
  const [year, month, day] = isoDateOnly.split("-").map(Number);
  if (!year || !month || !day) {
    return new Date().toISOString();
  }
  return new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0)).toISOString();
};

const formatDisplayDate = (iso: string) => {
  const parsed = parseISODate(iso);
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export function AddTransactionModal({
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
    error: catError,
  } = useCategories();

  const [type, setType] = useState<"INCOME" | "EXPENSE">("EXPENSE");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState(todayISO());
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const today = new Date();
    return { month: today.getMonth(), year: today.getFullYear() };
  });
  const [showDatePanel, setShowDatePanel] = useState(false);
  const [note, setNote] = useState("");
  const [merchant, setMerchant] = useState("");
  const [location, setLocation] = useState("");
  const [receipt, setReceipt] = useState<ReceiptAttachment | null>(null);
  const [isRecurring, setIsRecurring] = useState(false);
  const [tags, setTags] = useState("");
  const [paymentMethodId, setPaymentMethodId] = useState<string | null>(null);
  const [paymentMethodOpen, setPaymentMethodOpen] = useState(false);
  const { paymentMethods } = usePaymentMethods();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAddCategory, setShowAddCategory] = useState(false);

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");

  const reset = () => {
    setType("EXPENSE");
    setAmount("");
    setCategoryId("");
    setDate(todayISO());
    const today = new Date();
    setCalendarMonth({ month: today.getMonth(), year: today.getFullYear() });
    setShowDatePanel(false);
    setNote("");
    setMerchant("");
    setLocation("");
    setReceipt(null);
    setIsRecurring(false);
    setTags("");
    setError(null);
    setPaymentMethodId(null);
    setPaymentMethodOpen(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const selectedCategory = categories.find((c) => c.id === categoryId);

  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(categorySearch.toLowerCase()),
  );

  const firstDayOfMonth = new Date(calendarMonth.year, calendarMonth.month, 1).getDay();
  const daysInMonth = new Date(calendarMonth.year, calendarMonth.month + 1, 0).getDate();
  const leadingDays = Array.from({ length: firstDayOfMonth }, () => null);
  const monthDays = Array.from({ length: daysInMonth }, (_, index) => index + 1);
  const calendarCells = [...leadingDays, ...monthDays];

  const changeCalendarMonth = (delta: number) => {
    const nextMonthDate = new Date(calendarMonth.year, calendarMonth.month + delta, 1);
    setCalendarMonth({
      month: nextMonthDate.getMonth(),
      year: nextMonthDate.getFullYear(),
    });
  };

  const handleDateSelect = (day: number) => {
    const iso = formatLocalISODate(new Date(calendarMonth.year, calendarMonth.month, day));
    setDate(iso);
  };

  const askMediaPermission = async (fromCamera: boolean) => {
    if (fromCamera) {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      return permission.granted;
    }
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    return permission.granted;
  };

  const pickReceiptFromGallery = async () => {
    const granted = await askMediaPermission(false);
    if (!granted) {
      Alert.alert("Permission required", "Please allow media access to attach receipt.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.7,
    });
    if (!result.canceled && result.assets.length > 0) {
      const asset = result.assets[0];
      setReceipt({
        uri: asset.uri,
        name: asset.fileName ?? `receipt-${Date.now()}.jpg`,
        mimeType: asset.mimeType ?? "image/jpeg",
        size: asset.fileSize,
      });
    }
  };

  const captureReceiptPhoto = async () => {
    if (Platform.OS === "web") {
      Alert.alert("Not supported", "Camera capture is not available on web.");
      return;
    }
    const granted = await askMediaPermission(true);
    if (!granted) {
      Alert.alert("Permission required", "Please allow camera access to attach receipt.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.7 });
    if (!result.canceled && result.assets.length > 0) {
      const asset = result.assets[0];
      setReceipt({
        uri: asset.uri,
        name: asset.fileName ?? `receipt-${Date.now()}.jpg`,
        mimeType: asset.mimeType ?? "image/jpeg",
        size: asset.fileSize,
      });
    }
  };

  const pickReceiptFromStorage = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      copyToCacheDirectory: true,
      multiple: false,
      type: ["image/*", "application/pdf"],
    });
    if (!result.canceled && result.assets.length > 0) {
      const asset = result.assets[0];
      setReceipt({
        uri: asset.uri,
        name: asset.name,
        mimeType: asset.mimeType,
        size: asset.size,
      });
    }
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
    if (!date) {
      setError("Please enter a date.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        amount: Number(amount),
        type,
        categoryId,
        date: toBackendDateTime(date),
        ...(note.trim() && { note: note.trim() }),
        ...(merchant.trim() && { merchant: merchant.trim() }),
        ...(location.trim() && { location: location.trim() }),
        ...(isRecurring && { isRecurring: true }),
        ...(tags.trim() && {
          tags: tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
        }),
        ...(receipt && { receipt }),
        ...(paymentMethodId && { paymentMethodId }),
      };

      await createTransaction(payload);
      reset();
      onSuccess();
      onClose();
    } catch (err: any) {
      const rawMessage = err?.response?.data?.message;
      const normalizedMessage = Array.isArray(rawMessage)
        ? rawMessage.join(", ")
        : rawMessage || "Failed to create transaction. Please try again.";
      setError(normalizedMessage);
      console.log("Create transaction payload:", {
        amount: Number(amount),
        type,
        categoryId,
        date,
        note,
        merchant,
        location,
        isRecurring,
        tags,
      });
      console.log("Create transaction error:", err?.response?.data || err?.message);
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
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Transaction</Text>
              <TouchableOpacity onPress={handleClose}>
                <Ionicons name="close" size={scale(22)} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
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

              {/* ── Category ── */}
              <View style={styles.labelRow}>
                <Text style={styles.inputLabel}>Category *</Text>
                <TouchableOpacity
                  style={styles.newCategoryBtn}
                  onPress={() => setShowAddCategory(true)}
                >
                  <Ionicons name="add-circle-outline" size={scale(14)} color={COLORS.orange} />
                  <Text style={styles.newCategoryText}>New Category</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.dropdownTrigger}
                onPress={() => setDropdownOpen((o) => !o)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.dropdownTriggerText,
                    !selectedCategory && { color: COLORS.textGrey },
                  ]}
                >
                  {selectedCategory ? selectedCategory.name : "Select category"}
                </Text>
                <Ionicons
                  name={dropdownOpen ? "chevron-up" : "chevron-down"}
                  size={scale(18)}
                  color={COLORS.textGrey}
                />
              </TouchableOpacity>

              {dropdownOpen && (
                <View style={styles.dropdownPanel}>
                  <View style={styles.dropdownSearch}>
                    <Ionicons name="search-outline" size={scale(16)} color={COLORS.textGrey} />
                    <TextInput
                      style={styles.dropdownSearchInput}
                      placeholder="Search..."
                      placeholderTextColor={COLORS.textGrey}
                      value={categorySearch}
                      onChangeText={setCategorySearch}
                    />
                  </View>

                  {catLoading ? (
                    <ActivityIndicator color={COLORS.orange} style={{ margin: scale(12) }} />
                  ) : (
                    <ScrollView
                      style={{ maxHeight: scale(220) }}
                      nestedScrollEnabled
                      showsVerticalScrollIndicator={false}
                      keyboardShouldPersistTaps="handled"
                    >
                      {filteredCategories.map((cat) => (
                        <TouchableOpacity
                          key={cat.id}
                          style={[
                            styles.dropdownItem,
                            categoryId === cat.id && styles.dropdownItemActive,
                          ]}
                          onPress={() => {
                            setCategoryId(cat.id);
                            setDropdownOpen(false);
                            setCategorySearch("");
                          }}
                        >
                          <Text
                            style={[
                              styles.dropdownItemText,
                              categoryId === cat.id && styles.dropdownItemTextActive,
                            ]}
                          >
                            {cat.name}
                          </Text>
                          {categoryId === cat.id && (
                            <Ionicons name="checkmark" size={scale(18)} color={COLORS.orange} />
                          )}
                        </TouchableOpacity>
                      ))}

                      {filteredCategories.length === 0 && !catLoading && (
                        <Text style={styles.dropdownEmpty}>No categories found.</Text>
                      )}
                    </ScrollView>
                  )}
                  {catError ? <Text style={styles.errorText}>{catError}</Text> : null}
                </View>
              )}

              {/* ── Payment Method ── */}
              <Text style={styles.inputLabel}>Payment Method</Text>
              <TouchableOpacity
                style={styles.dropdownTrigger}
                onPress={() => setPaymentMethodOpen((o) => !o)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.dropdownTriggerText,
                    !paymentMethodId && { color: COLORS.textGrey },
                  ]}
                >
                  {paymentMethodId
                    ? paymentMethods.find((p) => p.id === paymentMethodId)?.name ?? "Select payment method"
                    : "Select payment method"}
                </Text>
                <Ionicons
                  name={paymentMethodOpen ? "chevron-up" : "chevron-down"}
                  size={scale(18)}
                  color={COLORS.textGrey}
                />
              </TouchableOpacity>

              {paymentMethodOpen && (
                <View style={styles.dropdownPanel}>
                  <ScrollView
                    style={{ maxHeight: scale(200) }}
                    nestedScrollEnabled
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                  >
                    {paymentMethods.length === 0 ? (
                      <Text style={styles.dropdownEmpty}>No payment methods found.</Text>
                    ) : (
                      paymentMethods.map((pm) => (
                        <TouchableOpacity
                          key={pm.id}
                          style={[
                            styles.dropdownItem,
                            paymentMethodId === pm.id && styles.dropdownItemActive,
                          ]}
                          onPress={() => {
                            setPaymentMethodId(pm.id);
                            setPaymentMethodOpen(false);
                          }}
                        >
                          <View style={{ flexDirection: "row", alignItems: "center", gap: scale(8) }}>
                            <Text
                              style={[
                                styles.dropdownItemText,
                                paymentMethodId === pm.id && styles.dropdownItemTextActive,
                              ]}
                            >
                              {pm.name}
                            </Text>
                            {pm.isDefault && (
                              <View style={{ backgroundColor: COLORS.orange, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}>
                                <Text style={{ color: "#fff", fontSize: scale(10), fontWeight: "700" }}>Default</Text>
                              </View>
                            )}
                          </View>
                          {paymentMethodId === pm.id && (
                            <Ionicons name="checkmark" size={scale(18)} color={COLORS.orange} />
                          )}
                        </TouchableOpacity>
                      ))
                    )}
                  </ScrollView>
                </View>
              )}

              <Text style={styles.inputLabel}>Date *</Text>
              <View style={styles.dateTriggerRow}>
                <TouchableOpacity
                  style={styles.datePill}
                  onPress={() => setShowDatePanel((prev) => !prev)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="calendar-outline" size={scale(16)} color={COLORS.text} />
                  <Text style={styles.datePillText}>{formatDisplayDate(date)}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.datePanelToggle}
                  onPress={() => setShowDatePanel((prev) => !prev)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={showDatePanel ? "chevron-up" : "chevron-down"}
                    size={scale(18)}
                    color={COLORS.textGrey}
                  />
                </TouchableOpacity>
              </View>
              {showDatePanel && (
                <View style={styles.datePanel}>
                  <View style={styles.calendarHeader}>
                    <TouchableOpacity
                      style={styles.calendarNavBtn}
                      onPress={() => changeCalendarMonth(-1)}
                    >
                      <Ionicons name="chevron-back" size={scale(16)} color={COLORS.text} />
                    </TouchableOpacity>
                    <Text style={styles.calendarTitle}>
                      {MONTH_NAMES[calendarMonth.month]} {calendarMonth.year}
                    </Text>
                    <TouchableOpacity
                      style={styles.calendarNavBtn}
                      onPress={() => changeCalendarMonth(1)}
                    >
                      <Ionicons name="chevron-forward" size={scale(16)} color={COLORS.text} />
                    </TouchableOpacity>
                  </View>
                  <View style={styles.weekRow}>
                    {WEEK_DAYS.map((weekday) => (
                      <Text key={weekday} style={styles.weekdayText}>
                        {weekday}
                      </Text>
                    ))}
                  </View>
                  <View style={styles.calendarGrid}>
                    {calendarCells.map((day, index) => {
                      if (!day) {
                        return <View key={`blank-${index}`} style={styles.calendarCellBlank} />;
                      }
                      const iso = formatLocalISODate(
                        new Date(calendarMonth.year, calendarMonth.month, day),
                      );
                      const isSelected = date === iso;
                      return (
                        <TouchableOpacity
                          key={`day-${day}`}
                          style={[styles.calendarCell, isSelected && styles.calendarCellActive]}
                          onPress={() => handleDateSelect(day)}
                        >
                          <Text
                            style={[
                              styles.calendarCellText,
                              isSelected && styles.calendarCellTextActive,
                            ]}
                          >
                            {day}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              )}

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

              <Text style={styles.inputLabel}>Receipt (optional)</Text>
              <View style={styles.receiptContainer}>
                <View style={styles.receiptActionsRow}>
                  <TouchableOpacity
                    style={styles.receiptActionBtn}
                    onPress={captureReceiptPhoto}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="camera-outline" size={scale(15)} color={COLORS.text} />
                    <Text style={styles.receiptActionText}>Camera</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.receiptActionBtn}
                    onPress={pickReceiptFromGallery}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="image-outline" size={scale(15)} color={COLORS.text} />
                    <Text style={styles.receiptActionText}>Image</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.receiptActionBtn}
                    onPress={pickReceiptFromStorage}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="document-outline" size={scale(15)} color={COLORS.text} />
                    <Text style={styles.receiptActionText}>File</Text>
                  </TouchableOpacity>
                </View>
                {receipt ? (
                  <View style={styles.receiptInfoRow}>
                    <View style={styles.receiptInfoMain}>
                      <Ionicons name="attach-outline" size={scale(14)} color={COLORS.textGrey} />
                      <Text style={styles.receiptInfoText} numberOfLines={1}>
                        {receipt.name}
                      </Text>
                    </View>
                    <TouchableOpacity onPress={() => setReceipt(null)}>
                      <Text style={styles.receiptRemoveText}>Remove</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <Text style={styles.receiptHintText}>
                    Add a bill image or PDF from camera/gallery/storage.
                  </Text>
                )}
              </View>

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

      <AddCategoryModal
        visible={showAddCategory}
        onClose={() => setShowAddCategory(false)}
        onSuccess={() => {
          refetchCats();
          setShowAddCategory(false);
        }}
      />
    </>
  );
}
