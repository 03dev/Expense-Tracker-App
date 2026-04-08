// ─── types/index.ts ───────────────────────────────────────────────────────────

import { ReactNode } from "react";

export interface Category {
  id:        string;
  name:      string;
  parentId?: string | null;
}

export interface Transaction {
  title: ReactNode;
  id:          string;
  amount:      number;
  type:        "INCOME" | "EXPENSE";
  note:        string | null;
  receiptUrl:  string | null;
  merchant:    string | null;
  location:    string | null;
  isRecurring: boolean;
  tags:        string[];
  date:        string;
  createdAt:   string;
  updatedAt:   string;
  userId:      string;
  categoryId:  string;
  category?: {
    id:   string;
    name: string;
  };
}

export interface Budget {
  id:         string;
  amount:     number;   // the budget limit
  month:      number;   // 1-12
  year:       number;
  categoryId: string;
  userId:     string;
  createdAt:  string;
  category?: {
    id:   string;
    name: string;
  };
  spent?: number;       // calculated by backend if included
}

export interface DashboardData {
  totalBalance: number;
  income:       number;
  expense:      number;
  transactions: Transaction[];
}

export interface User {
  id:    string;
  name:  string;
  email: string;
}