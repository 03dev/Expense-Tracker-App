// ─── services/categoryService.ts ─────────────────────────────────────────────
//
// Matches category.routes.ts:
//   GET  /categories       ← getCategories (no query params needed)
//   POST /categories       ← createCategory
//   GET  /categories/:id
//   PATCH /categories/:id
//   DELETE /categories/:id
// ──────────────────────────────────────────────────────────────────────────────

import { Category } from "../types";
import api from "./api";

// ─── GET /categories ──────────────────────────────────────────────────────────
export const fetchCategories = async (): Promise<Category[]> => {
  const res = await api.get("/categories");
  return res.data.data; // { success, data: [...] }
};

// ─── POST /categories ─────────────────────────────────────────────────────────
export const createCategory = async (payload: {
  name:      string;
  parentId?: string;
}): Promise<Category> => {
  const res = await api.post("/categories", payload);
  return res.data.data;
};

// ─── DELETE /categories/:id ───────────────────────────────────────────────────
export const deleteCategory = async (id: string): Promise<void> => {
  await api.delete(`/categories/${id}`);
};