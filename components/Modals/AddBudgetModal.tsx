import { Budget } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Modal,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { COLORS, scale } from "../../constants/Theme";
import { useCategories } from "@/hooks/useCategories";
import { createBudget, updateBudget } from "../../services/BudgetService";
import { styles } from "./AddBudget.styles";
import { AddCategoryModal } from "./AddCategoryModal";
import { IconPickerModal } from "./IconPickerModal";

type IoniconsName = React.ComponentProps<typeof Ionicons>["name"];

const DEFAULT_ICON: IoniconsName = "shapes-outline";

const MONTH_LABELS = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: 6 }, (_, i) => CURRENT_YEAR - 2 + i);

interface AddBudgetModalProps {
    visible: boolean;
    onClose: () => void;
    onSuccess: () => void;
    initialData?: Budget | null;
}

export function AddBudgetModal({
    visible,
    onClose,
    onSuccess,
    initialData,
}: AddBudgetModalProps) {
    const { categories, loading: catLoading, error: catError, refetch: refetchCats } =
        useCategories();

    const [amount, setAmount] = useState("");
    const [amountFocused, setAmountFocused] = useState(false);
    const [selectedIcon, setSelectedIcon] = useState<IoniconsName>(DEFAULT_ICON);
    const [categoryId, setCategoryId] = useState("");
    const [month, setMonth] = useState(() => new Date().getMonth() + 1);
    const [year, setYear] = useState(() => new Date().getFullYear());
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showAddCategory, setShowAddCategory] = useState(false);
    const [showIconPicker, setShowIconPicker] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [categorySearch, setCategorySearch] = useState("");

    const reset = useCallback(() => {
        const d = new Date();
        setAmount("");
        setSelectedIcon(DEFAULT_ICON);
        setCategoryId("");
        setMonth(d.getMonth() + 1);
        setYear(d.getFullYear());
        setError(null);
        setDropdownOpen(false);
        setCategorySearch("");
    }, []);

    useEffect(() => {
        if (!visible) return;
        if (initialData) {
            setAmount(initialData.amount.toString());
            setSelectedIcon((initialData.icon as IoniconsName) ?? DEFAULT_ICON);
            setCategoryId(initialData.categoryId);
            setMonth(initialData.month);
            setYear(initialData.year);
            setError(null);
            setDropdownOpen(false);
            setCategorySearch("");
        } else {
            reset();
        }
    }, [initialData, visible, reset]);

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
            if (initialData) {
                await updateBudget(initialData.id, {
                    amount: Number(amount),
                    categoryId,
                    month,
                    year,
                    icon: selectedIcon,
                });
            } else {
                await createBudget({
                    amount: Number(amount),
                    categoryId,
                    month,
                    year,
                    icon: selectedIcon,
                });
            }
            reset();
            onSuccess();
            onClose();
        } catch {
            setError(`Failed to ${initialData ? "update" : "create"} budget.`);
        } finally {
            setSubmitting(false);
        }
    };

    const selectedCategory = categories.find((c) => c.id === categoryId);
    const filteredCategories = categories.filter((c) =>
        c.name.toLowerCase().includes(categorySearch.toLowerCase())
    );

    return (
        <>
            <Modal visible={visible} animationType="slide" transparent onRequestClose={handleClose}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalSheet}>
                        {/* ── Drag handle ── */}
                        <View style={styles.dragHandle} />

                        {/* ── Header ── */}
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                {initialData ? "Edit Budget" : "Add Budget"}
                            </Text>
                            <TouchableOpacity style={styles.closeBtn} onPress={handleClose}>
                                <Ionicons name="close" size={scale(16)} color={COLORS.text} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            keyboardShouldPersistTaps="handled"
                            contentContainerStyle={{ paddingBottom: scale(8) }}
                            nestedScrollEnabled
                        >
                            {/* ── Amount ── */}
                            <Text style={styles.inputLabel}>Amount (₹) *</Text>
                            <View style={[styles.inputWrapper, amountFocused && styles.inputWrapperFocused]}>
                                <Text style={styles.amountPrefix}>₹</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="e.g. 15000"
                                    placeholderTextColor={COLORS.textGrey}
                                    keyboardType="decimal-pad"
                                    value={amount}
                                    onChangeText={setAmount}
                                    onFocus={() => setAmountFocused(true)}
                                    onBlur={() => setAmountFocused(false)}
                                    underlineColorAndroid="transparent"
                                />
                            </View>

                            {/* ── Category label row ── */}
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

                            {/* ── Dropdown trigger ── */}
                            <TouchableOpacity
                                style={styles.dropdownTrigger}
                                onPress={() => setDropdownOpen((o) => !o)}
                                activeOpacity={0.8}
                            >
                                <View style={styles.dropdownTriggerLeft}>
                                    {selectedCategory ? (
                                        <>
                                            <View style={styles.dropdownTriggerIconCircle}>
                                                <Ionicons
                                                    name={(selectedCategory.icon ?? "pricetag-outline") as IoniconsName}
                                                    size={scale(14)}
                                                    color={COLORS.textGrey}
                                                />
                                            </View>
                                            <Text style={styles.dropdownTriggerText}>
                                                {selectedCategory.name}
                                            </Text>
                                        </>
                                    ) : (
                                        <Text style={[styles.dropdownTriggerText, { color: COLORS.textGrey }]}>
                                            Select category
                                        </Text>
                                    )}
                                </View>
                                <Ionicons
                                    name={dropdownOpen ? "chevron-up" : "chevron-down"}
                                    size={scale(18)}
                                    color={COLORS.textGrey}
                                />
                            </TouchableOpacity>

                            {/* ── Dropdown panel ── */}
                            {dropdownOpen && (
                                <View style={styles.dropdownPanel}>
                                    <View style={styles.dropdownSearch}>
                                        <Ionicons name="search-outline" size={scale(16)} color={COLORS.textGrey} />
                                        <TextInput
                                            style={styles.dropdownSearchInput}
                                            placeholder="Search categories..."
                                            placeholderTextColor={COLORS.textGrey}
                                            value={categorySearch}
                                            onChangeText={setCategorySearch}
                                            underlineColorAndroid="transparent"
                                        />
                                    </View>

                                    {catLoading ? (
                                        <ActivityIndicator color={COLORS.orange} style={{ margin: scale(16) }} />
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
                                                    <View style={styles.dropdownItemIconCircle}>
                                                        <Ionicons
                                                            name={(cat.icon ?? "pricetag-outline") as IoniconsName}
                                                            size={scale(16)}
                                                            color={categoryId === cat.id ? COLORS.orange : COLORS.textGrey}
                                                        />
                                                    </View>
                                                    <View style={styles.dropdownItemInfo}>
                                                        <Text style={[
                                                            styles.dropdownItemText,
                                                            categoryId === cat.id && styles.dropdownItemTextActive,
                                                        ]}>
                                                            {cat.name}
                                                        </Text>
                                                    </View>
                                                    {categoryId === cat.id && (
                                                        <Ionicons name="checkmark-circle" size={scale(20)} color={COLORS.orange} />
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
                            {/* ── Icon picker ── */}
                            <View style={styles.iconFormRow}>
                                <View>
                                    <Text style={styles.sectionLabel}>Icon</Text>
                                    <TouchableOpacity
                                        style={styles.iconDisplay}
                                        onPress={() => setShowIconPicker(true)}
                                        activeOpacity={0.7}
                                    >
                                        <Ionicons name={selectedIcon} size={22} color="#555" />
                                        <View style={styles.iconEditBadge}>
                                            <Ionicons name="pencil" size={8} color="#fff" />
                                        </View>
                                    </TouchableOpacity>
                                </View>
                            </View>

                            {/* ── Month ── */}
                            <Text style={[styles.inputLabel, { marginTop: scale(20) }]}>Month *</Text>
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                style={styles.chipScroll}
                            >
                                {MONTH_LABELS.map((label, idx) => {
                                    const m = idx + 1;
                                    return (
                                        <TouchableOpacity
                                            key={label}
                                            style={[styles.chip, month === m && styles.chipActive]}
                                            onPress={() => setMonth(m)}
                                        >
                                            <Text style={[styles.chipText, month === m && styles.chipTextActive]}>
                                                {label}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </ScrollView>

                            {/* ── Year ── */}
                            <Text style={styles.inputLabel}>Year *</Text>
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                style={styles.chipScroll}
                            >
                                {YEAR_OPTIONS.map((y) => (
                                    <TouchableOpacity
                                        key={y}
                                        style={[styles.chip, year === y && styles.chipActive]}
                                        onPress={() => setYear(y)}
                                    >
                                        <Text style={[styles.chipText, year === y && styles.chipTextActive]}>
                                            {y}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>

                            {error ? <Text style={styles.errorText}>{error}</Text> : null}

                            <TouchableOpacity
                                style={[styles.submitBtn, submitting && { opacity: 0.7 }]}
                                onPress={handleSubmit}
                                disabled={submitting}
                                activeOpacity={0.85}
                            >
                                {submitting ? (
                                    <ActivityIndicator color={COLORS.white} />
                                ) : (
                                    <Text style={styles.submitText}>
                                        {initialData ? "Update Budget" : "Create Budget"}
                                    </Text>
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

            <IconPickerModal
                visible={showIconPicker}
                value={selectedIcon}
                onSelect={setSelectedIcon}
                onClose={() => setShowIconPicker(false)}
            />
        </>
    );
}
