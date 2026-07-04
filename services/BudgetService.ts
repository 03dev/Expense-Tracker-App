// ─── services/budgetService.ts ────────────────────────────────────────────────
//
// Backend returns: { success, message, data: { budgets: [...], total: N } }
// So correct path is: res.data.data.budgets
// ──────────────────────────────────────────────────────────────────────────────

import { Budget } from "../types";
import api from "./api";

export interface BudgetQuery {
  month?: number;
  year?:  number;
}

export interface CreateBudgetPayload {
  amount:     number;
  categoryId: string;
  month:      number;
  year:       number;
  icon?:      string;
}

export interface UpdateBudgetPayload {
  amount?:     number;
  categoryId?: string;
  month?:      number;
  year?:       number;
  icon?:       string;
}

export interface BudgetHistoryMonth {
  month: number;
  year: number;
}


// ─── GET /budgets ─────────────────────────────────────────────────────────────
export const fetchBudgets = async (query?: BudgetQuery): Promise<Budget[]> => {
  const now = new Date();
  const params = {
    month: query?.month ?? now.getMonth() + 1,
    year:  query?.year  ?? now.getFullYear(),
  };
  const res = await api.get("/budgets", { params });
  const budgets: Budget[] = res.data?.data?.budgets ?? [];
  return budgets.map((b) => ({ ...b, amount: Number(b.amount) }));
};

// ─── POST /budgets ────────────────────────────────────────────────────────────
export const createBudget = async (
  payload: CreateBudgetPayload
): Promise<Budget> => {
  const res = await api.post("/budgets", payload);
  return res.data.data;
};

// ─── GET /budgets/:id ─────────────────────────────────────────────────────────
export const fetchBudgetById = async (id: string): Promise<Budget> => {
  const res = await api.get(`/budgets/${id}`);
  return res.data.data;
};

// ─── PATCH /budgets/:id ───────────────────────────────────────────────────────
export const updateBudget = async (
  id:      string,
  payload: UpdateBudgetPayload
): Promise<Budget> => {
  const res = await api.patch(`/budgets/${id}`, payload);
  return res.data.data;
};

// ─── DELETE /budgets/:id ──────────────────────────────────────────────────────
export const deleteBudget = async (id: string): Promise<void> => {
  await api.delete(`/budgets/${id}`);
};

// --- GET /history -------------------------------------------------------------
export const fetchBudgetHistory = async (): Promise<BudgetHistoryMonth[]> => {
  const res = await api.get("/budgets/history");
  return res.data?.data ?? [];
};