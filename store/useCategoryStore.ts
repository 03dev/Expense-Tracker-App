import { create } from "zustand";
import { Category } from "../types";

interface CategoryStore {
  categories: Category[];
  hydrated:   boolean;
  setCategories: (data: Category[]) => void;
  invalidate: () => void;
  clearAll:   () => void;
}

export const useCategoryStore = create<CategoryStore>((set) => ({
  categories: [],
  hydrated:   false,
  setCategories: (data) => set({ categories: data, hydrated: true }),
  invalidate: ()        => set({ hydrated: false }),
  clearAll:   ()        => set({ categories: [], hydrated: false }),
}));