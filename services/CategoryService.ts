import { Category } from "../types";
import api from "./api";

export const fetchCategories = async (): Promise<Category[]> => {
  const res = await api.get("/categories");
  return res.data.data;
};

export const createCategory = async (payload: {
  name:      string;
  icon?:     string;
  parentId?: string;
}): Promise<Category> => {
  const res = await api.post("/categories", payload);
  return res.data.data;
};

export const updateCategory = async (
  id: string,
  payload: { name?: string; icon?: string }
): Promise<Category> => {
  const res = await api.patch(`/categories/${id}`, payload);
  return res.data.data;
};

export const deleteCategory = async (id: string): Promise<void> => {
  await api.delete(`/categories/${id}`);
};
