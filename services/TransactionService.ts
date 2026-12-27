// ─── services/transactionService.ts ──────────────────────────────────────────
//
// Backend returns: { success, message, data: { transactions: [...] } }
// So the correct path is: res.data.data.transactions
// ──────────────────────────────────────────────────────────────────────────────

import { Transaction, TransactionDetail } from "../types";
import api from "./api";

export interface TransactionQuery {
  type?:       "INCOME" | "EXPENSE";
  categoryId?: string;
  month?:      number;
  year?:       number;
  startDate?:  string;
  endDate?:    string;
  tags?:       string;
  page?:       number;
  limit?:      number;
}

export interface PaginatedTransactions {
  transactions: Transaction[];
  hasMore: boolean;
  total?: number;
}

export interface ReceiptAttachment {
  uri:       string;
  name:      string;
  mimeType?: string;
  size?:     number;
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
  receipt?:    ReceiptAttachment | null;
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

export interface CaptureResult {
  captured?: boolean;   // false only when the message wasn't a bank transaction
  duplicate?: boolean;
  message: string;
  data?: Transaction;   // missing when captured is false
}
export interface captureTransactionPayload {
  message: string;
}

const toNumber = (value: unknown): number => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const normalizeTransaction = (raw: Transaction): Transaction => ({
  ...raw,
  amount: toNumber(raw.amount),
});

// ─── GET /transactions ────────────────────────────────────────────────────────
export const fetchTransactions = async (
  query?: TransactionQuery
): Promise<Transaction[]> => {
  const res = await api.get("/transactions", { params: query });
  // ✅ Fixed path: res.data.data.transactions (not res.data.data)
  const transactions: Transaction[] = res.data.data.transactions ?? [];
  return transactions.map(normalizeTransaction);
};

// ─── GET /transactions with pagination metadata ───────────────────────────────
export const fetchTransactionsPage = async (
  query?: TransactionQuery
): Promise<PaginatedTransactions> => {
  const res = await api.get("/transactions", { params: query });
  const payload = res.data?.data ?? {};
  const transactions: Transaction[] = (payload.transactions ?? []).map(
    normalizeTransaction,
  );
  const page = Number(query?.page ?? 1);
  const limit = Number(query?.limit ?? transactions.length ?? 10);
  const total = typeof payload.total === "number" ? payload.total : undefined;
  const hasMore =
    typeof payload.hasMore === "boolean"
      ? payload.hasMore
      : typeof total === "number"
        ? page * limit < total
        : transactions.length >= limit;

  return { transactions, hasMore, total };
};

// ─── GET /transactions/:id ────────────────────────────────────────────────────
export const fetchTransactionById = async (id: string): Promise<TransactionDetail> => {
  const res = await api.get(`/transactions/${id}`);
  return normalizeTransaction(res.data.data) as TransactionDetail;
};

// ─── POST /transactions ───────────────────────────────────────────────────────
export const createTransaction = async (
  payload: CreateTransactionPayload
): Promise<Transaction> => {
  const form = new FormData();
  form.append("amount", String(payload.amount));
  form.append("type", payload.type);
  form.append("date", payload.date);
  form.append("categoryId", payload.categoryId);
  if (payload.note)       form.append("note", payload.note);
  if (payload.merchant)   form.append("merchant", payload.merchant);
  if (payload.location)   form.append("location", payload.location);
  if (payload.isRecurring !== undefined)
    form.append("isRecurring", payload.isRecurring ? "true" : "false");
  if (payload.tags?.length)
    form.append("tags", JSON.stringify(payload.tags));
  if (payload.receipt) {
    form.append("receipt", {
      uri:  payload.receipt.uri,
      name: payload.receipt.name,
      type: payload.receipt.mimeType ?? "image/jpeg",
    } as any);
  }

  const res = await api.post("/transactions", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return normalizeTransaction(res.data.data);
};

// ─── PATCH /transactions/:id ──────────────────────────────────────────────────
export const updateTransaction = async (
  id:      string,
  payload: UpdateTransactionPayload
): Promise<Transaction> => {
  const res = await api.patch(`/transactions/${id}`, payload);
  return normalizeTransaction(res.data.data);
};

// ─── DELETE /transactions/:id ─────────────────────────────────────────────────
export const deleteTransaction = async (id: string): Promise<void> => {
  await api.delete(`/transactions/${id}`);
};

// ─── DELETE /transactions/:id/receipt ────────────────────────────────────────
export const deleteReceipt = async (id: string): Promise<void> => {
  await api.delete(`/transactions/${id}/receipt`);
};

// ─── CAPTURE /transactions/capture ────────────────────────────────────────
export const captureTransaction = async (payload: captureTransactionPayload): Promise<CaptureResult> => {
  const res = await api.post("/transactions/capture", { message: payload.message });
  return (res.data);
}