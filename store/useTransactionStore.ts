// ─── store/useTransactionStore.ts ────────────────────────────────────────────
//
// Stores dashboard + transaction data globally.
//
// Dashboard screen  → reads dashboard (totalBalance, income, expense, recent 5)
// Analytics screen  → reads same dashboard data (no extra API call)
// Transactions screen → reads full transactions list
// ──────────────────────────────────────────────────────────────────────────────

import { create } from "zustand";
import { DashboardData, Transaction } from "../types";

interface TransactionStore {
  // State
  dashboard:    DashboardData | null; // dashboard summary data
  transactions: Transaction[];        // full transactions list

  // Actions
  setDashboard:    (data: DashboardData)  => void;
  setTransactions: (data: Transaction[]) => void;
  appendTransactions: (data: Transaction[]) => void;
  clearAll:        () => void; // call on logout to wipe data
}

export const useTransactionStore = create<TransactionStore>((set) => ({
  // Initial state — everything empty
  dashboard:    null,
  transactions: [],

  // Actions
  setDashboard:    (data) => set({ dashboard: data }),
  setTransactions: (data) => set({ transactions: data }),
  appendTransactions: (data) =>
    set((state) => ({ transactions: [...state.transactions, ...data] })),
  clearAll:        ()     => set({ dashboard: null, transactions: [] }),
}));