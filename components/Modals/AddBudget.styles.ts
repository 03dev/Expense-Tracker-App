import { COLORS, scale } from "@/constants/Theme";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.55)",
        justifyContent: "flex-end",
    },
    modalSheet: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: scale(24),
        borderTopRightRadius: scale(24),
        paddingHorizontal: scale(24),
        paddingBottom: scale(32),
        maxHeight: "92%",
    },

    // ── drag handle ──────────────────────────────────────────────────────────
    dragHandle: {
        width: scale(36),
        height: scale(4),
        borderRadius: scale(2),
        backgroundColor: "#E0E0E0",
        alignSelf: "center",
        marginTop: scale(12),
        marginBottom: scale(4),
    },

    // ── header ───────────────────────────────────────────────────────────────
    modalHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: scale(16),
        position: "relative",
    },
    modalTitle: {
        fontSize: scale(18),
        fontWeight: "700",
        color: COLORS.text,
        textAlign: "center",
    },
    closeBtn: {
        position: "absolute",
        right: 0,
        width: scale(32),
        height: scale(32),
        borderRadius: scale(16),
        backgroundColor: "#F5F5F5",
        justifyContent: "center",
        alignItems: "center",
    },

    // ── icon picker ───────────────────────────────────────────────────────────
    sectionLabel: {
        fontSize: scale(12),
        fontWeight: "600",
        color: "#888",
        marginBottom: scale(8),
        marginTop: scale(4),
    },
    iconFormRow: {
        flexDirection: "row",
        alignItems: "flex-end",
        gap: scale(14),
        marginBottom: scale(16),
    },
    iconDisplay: {
        width: scale(56),
        height: scale(46),
        borderRadius: scale(12),
        borderWidth: 1,
        borderColor: COLORS.orange,
        backgroundColor: "#FAFAFA",
        alignItems: "center",
        justifyContent: "center",
    },
    iconEditBadge: {
        position: "absolute",
        bottom: -4,
        right: -4,
        width: scale(16),
        height: scale(16),
        borderRadius: scale(8),
        backgroundColor: COLORS.orange,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1.5,
        borderColor: "#fff",
    },
    iconGrid: {
        marginBottom: scale(16),
    },
    iconOption: {
        flex: 1,
        margin: scale(3),
        height: scale(40),
        borderRadius: scale(10),
        backgroundColor: "#F4F4F4",
        alignItems: "center",
        justifyContent: "center",
    },
    iconOptionActive: {
        backgroundColor: COLORS.orange,
    },

    // ── inputs ───────────────────────────────────────────────────────────────
    labelRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: scale(18),
        marginBottom: scale(8),
    },
    inputLabel: {
        fontSize: scale(13),
        fontWeight: "600",
        color: COLORS.text,
        marginBottom: scale(8),
        marginTop: scale(18),
    },
    inputWrapper: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: COLORS.orange,
        borderRadius: scale(14),
        paddingHorizontal: scale(16),
        paddingVertical: scale(13),
        backgroundColor: "#FAFAFA",
    },
    inputWrapperFocused: {
        borderColor: "#1E1E1E",
        backgroundColor: COLORS.white,
    },
    input: {
        flex: 1,
        fontSize: scale(15),
        color: COLORS.text,
        padding: 0,
    },
    amountPrefix: {
        fontSize: scale(15),
        fontWeight: "700",
        color: COLORS.textGrey,
        marginRight: scale(6),
    },

    // ── new category button ───────────────────────────────────────────────────
    newCategoryBtn: {
        flexDirection: "row",
        alignItems: "center",
        gap: scale(4),
        paddingHorizontal: scale(10),
        paddingVertical: scale(5),
        borderRadius: scale(20),
        backgroundColor: "#FFF3E8",
    },
    newCategoryText: {
        color: COLORS.orange,
        fontSize: scale(12),
        fontWeight: "600",
    },

    // ── dropdown ─────────────────────────────────────────────────────────────
    dropdownTrigger: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderWidth: 1,
        borderColor: COLORS.orange,
        borderRadius: scale(14),
        paddingHorizontal: scale(16),
        paddingVertical: scale(13),
        backgroundColor: "#FAFAFA",
    },
    dropdownTriggerLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: scale(10),
        flex: 1,
    },
    dropdownTriggerIconCircle: {
        width: scale(30),
        height: scale(30),
        borderRadius: scale(15),
        backgroundColor: "#EFEFEF",
        justifyContent: "center",
        alignItems: "center",
    },
    dropdownTriggerText: {
        fontSize: scale(14),
        color: COLORS.text,
        fontWeight: "500",
    },
    dropdownPanel: {
        borderWidth: 1.5,
        borderColor: "#E8E8E8",
        borderRadius: scale(14),
        marginTop: scale(6),
        backgroundColor: COLORS.white,
        overflow: "hidden",
    },
    dropdownSearch: {
        flexDirection: "row",
        alignItems: "center",
        gap: scale(8),
        borderBottomWidth: 1,
        borderBottomColor: "#F0F0F0",
        paddingHorizontal: scale(14),
        paddingVertical: scale(11),
    },
    dropdownSearchInput: {
        flex: 1,
        fontSize: scale(14),
        color: COLORS.text,
        padding: 0,
    },
    dropdownItem: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(16),
        paddingVertical: scale(13),
        gap: scale(12),
        borderBottomWidth: 2,
        borderBottomColor: COLORS.iconBg,
    },
    dropdownItemActive: {
        backgroundColor: "#FFF8F0",
    },
    dropdownItemIconCircle: {
        width: scale(36),
        height: scale(36),
        borderRadius: scale(18),
        backgroundColor: "#EFEFEF",
        justifyContent: "center",
        alignItems: "center",
    },
    dropdownItemInfo: {
        flex: 1,
    },
    dropdownItemText: {
        fontSize: scale(14),
        color: COLORS.text,
        fontWeight: "500",
    },
    dropdownItemTextActive: {
        color: COLORS.orange,
        fontWeight: "700",
    },
    dropdownEmpty: {
        textAlign: "center",
        color: COLORS.textGrey,
        fontSize: scale(13),
        paddingVertical: scale(16),
    },

    // ── chips (month / year) ─────────────────────────────────────────────────
    chipScroll: { marginBottom: scale(4) },
    chip: {
        borderWidth: 1.5,
        borderColor: "#E8E8E8",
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
    chipTextActive: { color: COLORS.white, fontWeight: "700" },

    // ── error / submit ───────────────────────────────────────────────────────
    errorText: {
        color: "#EF4444",
        fontSize: scale(13),
        marginTop: scale(10),
    },
    submitBtn: {
        backgroundColor: COLORS.orange,
        borderRadius: scale(14),
        paddingVertical: scale(16),
        alignItems: "center",
        marginTop: scale(28),
    },
    submitText: {
        color: COLORS.white,
        fontSize: scale(15),
        fontWeight: "700",
        letterSpacing: 0.3,
    },
});
