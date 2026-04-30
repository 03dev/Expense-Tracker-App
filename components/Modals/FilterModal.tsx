import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, scale } from "@/constants/Theme";

// ── Types ──────────────────────────────────────────────────────────────────────
export type AmountRange = "0-1000" | "1000-10000" | "10000-100000" | "100000+" | null;
export type TxTypeFilter = "ALL" | "INCOME" | "EXPENSE";
export type DateRangeKey = "1m" | "3m" | "6m" | "1y" | "custom" | null;

export interface FilterValues {
  amount: AmountRange;
  txType: TxTypeFilter;
  dateRange: DateRangeKey;
  customFrom: string;
  customTo: string;
}

export const DEFAULT_FILTERS: FilterValues = {
  amount: null,
  txType: "ALL",
  dateRange: null,
  customFrom: "",
  customTo: "",
};

// ── Calendar helpers ───────────────────────────────────────────────────────────
const WEEK_DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const parseISODate = (iso: string) => {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? new Date() : d;
};

export const toLocalISO = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const formatDisplay = (iso: string) =>
  parseISODate(iso).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
  });

// ── MiniCalendar ──────────────────────────────────────────────────────────────
function MiniCalendar({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (iso: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = value ? parseISODate(value) : new Date();
  const [view, setView] = useState({ month: ref.getMonth(), year: ref.getFullYear() });

  const firstDay = new Date(view.year, view.month, 1).getDay();
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
  const cells = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const shift = (delta: number) => {
    const d = new Date(view.year, view.month + delta, 1);
    setView({ month: d.getMonth(), year: d.getFullYear() });
  };

  return (
    <View style={s.miniCalWrap}>
      <Text style={s.miniCalLabel}>{label}</Text>
      <TouchableOpacity style={s.miniCalPill} onPress={() => setOpen((v) => !v)} activeOpacity={0.8}>
        <Ionicons
          name="calendar-outline"
          size={scale(14)}
          color={value ? COLORS.white : "rgba(255,255,255,0.35)"}
        />
        <Text style={[s.miniCalPillText, !value && s.miniCalPlaceholder]}>
          {value ? formatDisplay(value) : "Select date"}
        </Text>
        <Ionicons
          name={open ? "chevron-up" : "chevron-down"}
          size={scale(14)}
          color="rgba(255,255,255,0.4)"
        />
      </TouchableOpacity>

      {open && (
        <View style={s.miniCalPanel}>
          <View style={s.miniCalHeader}>
            <TouchableOpacity style={s.miniCalNavBtn} onPress={() => shift(-1)}>
              <Ionicons name="chevron-back" size={scale(14)} color={COLORS.white} />
            </TouchableOpacity>
            <Text style={s.miniCalTitle}>{MONTH_NAMES[view.month]} {view.year}</Text>
            <TouchableOpacity style={s.miniCalNavBtn} onPress={() => shift(1)}>
              <Ionicons name="chevron-forward" size={scale(14)} color={COLORS.white} />
            </TouchableOpacity>
          </View>
          <View style={s.miniCalWeekRow}>
            {WEEK_DAYS.map((d) => (
              <Text key={d} style={s.miniCalWeekday}>{d}</Text>
            ))}
          </View>
          <View style={s.miniCalGrid}>
            {cells.map((day, i) => {
              if (!day) return <View key={`b-${i}`} style={s.miniCalBlank} />;
              const iso = toLocalISO(new Date(view.year, view.month, day));
              const sel = value === iso;
              return (
                <TouchableOpacity
                  key={`d-${day}`}
                  style={[s.miniCalCell, sel && s.miniCalCellSel]}
                  onPress={() => { onChange(iso); setOpen(false); }}
                >
                  <Text style={[s.miniCalCellText, sel && s.miniCalCellTextSel]}>{day}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
}

// ── RadioRow ──────────────────────────────────────────────────────────────────
function RadioRow({ label, selected, onPress, last }: {
  label: string;
  selected: boolean;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <TouchableOpacity
      style={[s.radioRow, !last && s.radioRowDivider]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={s.radioLabel}>{label}</Text>
      <View style={[s.radioOuter, selected && s.radioOuterSel]}>
        {selected && <View style={s.radioInner} />}
      </View>
    </TouchableOpacity>
  );
}

// ── Option arrays ─────────────────────────────────────────────────────────────
const AMOUNT_OPTS: { label: string; value: Exclude<AmountRange, null> }[] = [
  { label: "Up to ₹1,000", value: "0-1000" },
  { label: "₹1,000 - ₹10,000", value: "1000-10000" },
  { label: "₹10,000 - ₹1,00,000", value: "10000-100000" },
  { label: "Above ₹1,00,000", value: "100000+" },
];

const TX_OPTS: { label: string; value: TxTypeFilter }[] = [
  { label: "All", value: "ALL" },
  { label: "Credit (Income)", value: "INCOME" },
  { label: "Debit (Expense)", value: "EXPENSE" },
];

const DATE_OPTS: { label: string; value: Exclude<DateRangeKey, null> }[] = [
  { label: "Last 1 month", value: "1m" },
  { label: "Last 3 months", value: "3m" },
  { label: "Last 6 months", value: "6m" },
  { label: "Last 1 year", value: "1y" },
  { label: "Custom", value: "custom" },
];

// ── FilterModal ────────────────────────────────────────────────────────────────
interface Props {
  visible: boolean;
  onClose: () => void;
  onApply: (f: FilterValues) => void;
  initial: FilterValues;
}

export function FilterModal({ visible, onClose, onApply, initial }: Props) {
  const [draft, setDraft] = useState<FilterValues>(initial);

  useEffect(() => {
    if (visible) setDraft(initial);
  }, [visible]);

  const reset = () => setDraft(DEFAULT_FILTERS);
  const apply = () => { onApply(draft); onClose(); };

  const toggleAmount = (v: Exclude<AmountRange, null>) =>
    setDraft((d) => ({ ...d, amount: d.amount === v ? null : v }));

  const setTxType = (v: TxTypeFilter) =>
    setDraft((d) => ({ ...d, txType: v }));

  const toggleDate = (v: Exclude<DateRangeKey, null>) =>
    setDraft((d) => ({
      ...d,
      dateRange: d.dateRange === v ? null : v,
      customFrom: d.dateRange === v ? "" : d.customFrom,
      customTo: d.dateRange === v ? "" : d.customTo,
    }));

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={s.root} edges={["top", "bottom"]}>
        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity style={s.backBtn} onPress={onClose} activeOpacity={0.7}>
            <Ionicons name="chevron-back" size={scale(22)} color={COLORS.white} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Filter by</Text>
          <TouchableOpacity onPress={reset} activeOpacity={0.7}>
            <Text style={s.resetText}>Reset</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* AMOUNT */}
          <Text style={s.sectionHeader}>AMOUNT</Text>
          <View style={s.card}>
            {AMOUNT_OPTS.map((opt, i) => (
              <RadioRow
                key={opt.value}
                label={opt.label}
                selected={draft.amount === opt.value}
                onPress={() => toggleAmount(opt.value)}
                last={i === AMOUNT_OPTS.length - 1}
              />
            ))}
          </View>

          {/* TRANSACTIONS */}
          <Text style={s.sectionHeader}>TRANSACTIONS</Text>
          <View style={s.card}>
            {TX_OPTS.map((opt, i) => (
              <RadioRow
                key={opt.value}
                label={opt.label}
                selected={draft.txType === opt.value}
                onPress={() => setTxType(opt.value)}
                last={i === TX_OPTS.length - 1}
              />
            ))}
          </View>

          {/* DATE RANGE */}
          <Text style={s.sectionHeader}>DATE RANGE</Text>
          <View style={s.card}>
            {DATE_OPTS.map((opt, i) => (
              <RadioRow
                key={opt.value}
                label={opt.label}
                selected={draft.dateRange === opt.value}
                onPress={() => toggleDate(opt.value)}
                last={i === DATE_OPTS.length - 1}
              />
            ))}
          </View>

          {/* Custom date pickers */}
          {draft.dateRange === "custom" && (
            <View style={s.customCard}>
              <MiniCalendar
                label="FROM"
                value={draft.customFrom}
                onChange={(v) => setDraft((d) => ({ ...d, customFrom: v }))}
              />
              <MiniCalendar
                label="TO"
                value={draft.customTo}
                onChange={(v) => setDraft((d) => ({ ...d, customTo: v }))}
              />
            </View>
          )}
        </ScrollView>

        {/* Footer */}
        <View style={s.footer}>
          <TouchableOpacity style={s.applyBtn} onPress={apply} activeOpacity={0.85}>
            <Text style={s.applyBtnText}>Apply Filters</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: scale(16),
    paddingVertical: scale(14),
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.08)",
  },
  backBtn: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: scale(17),
    fontWeight: "700",
  },
  resetText: {
    color: COLORS.orange,
    fontSize: scale(14),
    fontWeight: "600",
    paddingHorizontal: scale(4),
  },

  scrollContent: {
    paddingHorizontal: scale(20),
    paddingTop: scale(20),
    paddingBottom: scale(16),
  },
  sectionHeader: {
    color: "rgba(255,255,255,0.45)",
    fontSize: scale(11),
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: scale(8),
  },
  card: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: scale(16),
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    marginBottom: scale(22),
    overflow: "hidden",
  },
  radioRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: scale(16),
    paddingVertical: scale(15),
  },
  radioRowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.07)",
  },
  radioLabel: {
    color: COLORS.white,
    fontSize: scale(15),
    fontWeight: "500",
  },
  radioOuter: {
    width: scale(22),
    height: scale(22),
    borderRadius: scale(11),
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  radioOuterSel: {
    borderColor: COLORS.orange,
    backgroundColor: COLORS.orange,
  },
  radioInner: {
    width: scale(8),
    height: scale(8),
    borderRadius: scale(4),
    backgroundColor: COLORS.white,
  },

  customCard: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: scale(16),
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    padding: scale(14),
    marginBottom: scale(22),
    marginTop: scale(-14),
  },

  footer: {
    paddingHorizontal: scale(20),
    paddingVertical: scale(12),
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.08)",
  },
  applyBtn: {
    backgroundColor: COLORS.orange,
    borderRadius: scale(14),
    paddingVertical: scale(14),
    alignItems: "center",
  },
  applyBtnText: {
    color: COLORS.white,
    fontSize: scale(15),
    fontWeight: "700",
  },

  // MiniCalendar
  miniCalWrap: { marginBottom: scale(10) },
  miniCalLabel: {
    color: "rgba(255,255,255,0.55)",
    fontSize: scale(11),
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: scale(6),
  },
  miniCalPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(8),
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: scale(10),
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: scale(12),
    paddingVertical: scale(10),
  },
  miniCalPillText: {
    flex: 1,
    color: COLORS.white,
    fontSize: scale(13),
    fontWeight: "500",
  },
  miniCalPlaceholder: { color: "rgba(255,255,255,0.35)" },
  miniCalPanel: {
    marginTop: scale(8),
    backgroundColor: "#1C1C1E",
    borderRadius: scale(14),
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    padding: scale(12),
  },
  miniCalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: scale(10),
  },
  miniCalNavBtn: {
    width: scale(28),
    height: scale(28),
    borderRadius: scale(8),
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  miniCalTitle: { color: COLORS.white, fontSize: scale(13), fontWeight: "700" },
  miniCalWeekRow: { flexDirection: "row", marginBottom: scale(4) },
  miniCalWeekday: {
    width: `${100 / 7}%` as any,
    textAlign: "center",
    color: "rgba(255,255,255,0.4)",
    fontSize: scale(11),
    fontWeight: "600",
  },
  miniCalGrid: { flexDirection: "row", flexWrap: "wrap" },
  miniCalBlank: { width: `${100 / 7}%` as any, height: scale(36) },
  miniCalCell: {
    width: `${100 / 7}%` as any,
    height: scale(36),
    alignItems: "center",
    justifyContent: "center",
  },
  miniCalCellSel: { backgroundColor: COLORS.orange, borderRadius: scale(8) },
  miniCalCellText: { color: COLORS.white, fontSize: scale(13), fontWeight: "500" },
  miniCalCellTextSel: { color: COLORS.white, fontWeight: "700" },
});
