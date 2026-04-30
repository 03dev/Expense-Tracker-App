import { COLORS, scale, TAB_CLEARANCE } from "@/constants/Theme";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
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

  footerLoader: {
    paddingVertical: scale(14),
    justifyContent: "center",
    alignItems: "center",
    gap: scale(6),
  },
  footerText: {
    fontSize: scale(12),
    color: COLORS.textGrey,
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

  filterToggleBtn: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    backgroundColor: "rgba(255,255,255,0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  filterBadge: {
    position: "absolute",
    top: scale(1),
    right: scale(1),
    minWidth: scale(14),
    height: scale(14),
    borderRadius: scale(7),
    backgroundColor: COLORS.orange,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: scale(2),
  },
  filterBadgeText: {
    color: "#FFF",
    fontSize: scale(8),
    fontWeight: "700",
  },
});
