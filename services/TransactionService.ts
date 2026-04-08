// ─── services/transactionService.ts ──────────────────────────────────────────
//
// Backend returns: { success, message, data: { transactions: [...] } }
// So the correct path is: res.data.data.transactions
// ──────────────────────────────────────────────────────────────────────────────

import { Transaction } from "../types";
import api from "./api";

export interface TransactionQuery {
  type?:       "INCOME" | "EXPENSE";
  categoryId?: string;
  month?:      number;
  year?:       number;
  page?:       number;
  limit?:      number;
}

export interface CreateTransactionPayload {
  amount:      number;
  type:        "INCOME" | "EXPENSE";
  categoryId:  string;
  date:        string;
  note?:       string;
  merchant?:   string;
  location?:   string;
  isRecurring?: boolean;
  tags?:       string[];
}

export interface UpdateTransactionPayload {
  amount?:      number;
  type?:        "INCOME" | "EXPENSE";
  categoryId?:  string;
  date?:        string;
  note?:        string;
  merchant?:    string;
  location?:    string;
  isRecurring?: boolean;
  tags?:        string[];
}

// ─── GET /transactions ────────────────────────────────────────────────────────
export const fetchTransactions = async (
  query?: TransactionQuery
): Promise<Transaction[]> => {
  const res = await api.get("/transactions", { params: query });
  // ✅ Fixed path: res.data.data.transactions (not res.data.data)
  return res.data.data.transactions;
};

// ─── GET /transactions/:id ────────────────────────────────────────────────────
export const fetchTransactionById = async (id: string): Promise<Transaction> => {
  const res = await api.get(`/transactions/${id}`);
  return res.data.data;
};

// ─── POST /transactions ───────────────────────────────────────────────────────
export const createTransaction = async (
  payload: CreateTransactionPayload
): Promise<Transaction> => {
  const res = await api.post("/transactions", payload);
  return res.data.data;
};

// ─── PATCH /transactions/:id ──────────────────────────────────────────────────
export const updateTransaction = async (
  id:      string,
  payload: UpdateTransactionPayload
): Promise<Transaction> => {
  const res = await api.patch(`/transactions/${id}`, payload);
  return res.data.data;
};

// ─── DELETE /transactions/:id ─────────────────────────────────────────────────
export const deleteTransaction = async (id: string): Promise<void> => {
  await api.delete(`/transactions/${id}`);
};