import { create } from "zustand";
import { Budget } from "../types";

interface BudgetStore {
  budgets:    Budget[];
  hydrated:   boolean;
  setBudgets: (data: Budget[]) => void;
  clearAll:   () => void;
}

export const useBudgetStore = create<BudgetStore>((set) => ({
  budgets:    [],
  hydrated:   false,
  setBudgets: (data) => set({ budgets: data, hydrated: true }),
  clearAll:   ()     => set({ budgets: [], hydrated: false }),
}));
