// ─── types/index.ts ───────────────────────────────────────────────────────────


export interface Category {
  id: string;
  name: string;
  icon?: string | null;
  parentId?: string | null;
  _count?: { transactions: number };
}

export interface Transaction {
  id: string;
  amount: number;
  type: "INCOME" | "EXPENSE";
  date: string;
  note: string | null;
  merchant: string | null;
  isRecurring: boolean;
  tags: string[];
  categoryId: string;
  category?: { id: string; name: string };
}

export interface TransactionDetail extends Transaction {
  receiptUrl:  string | null;
  location:    string | null;
  createdAt:   string;
}

export interface Budget {
  id: string;
  amount: number;   // the budget limit
  icon?: string;
  month: number;   // 1-12
  year: number;
  categoryId: string;
  userId: string;
  createdAt: string;
  category?: {
    id: string;
    name: string;
  };
  spent?: number;
  remaining?: number;
}

export interface DashboardData {
  totalBalance: number;
  income: number;
  expense: number;
  transactionCount: number;
  recentTransactions: RecentTransaction[];  // ← renamed + separate type
  topCategories: TopCategory[];           // ← new field from backend
  month: number;
  year: number;
}

export interface RecentTransaction {
  id: string;
  amount: number;
  type: "INCOME" | "EXPENSE";
  date: string;
  note: string | null;
  merchant: string | null;
  category: { id: string; name: string };
}

export interface TopCategory {
  categoryId: string;
  _sum: { amount: number };
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  avatarUri?: string;
  profilePhotoUrl?: string;
  isTwoFactorEnabled?: boolean;
}

export interface AnalyticsSummary {
  month:                  number;
  year:                   number;
  totalIncome:            number;
  totalExpense:           number;
  net:                    number;
  transactionCount:       number;
  incomeTransactionCount: number;
  expenseTransactionCount: number;
  spendingByCategory:     TopCategory[];
  expenseChange:          string;
  monthlyTrend:           MonthlyTrend[];
  topMerchants:           TopMerchant[];
}

export interface MonthlyTrend {
  month:   number;
  year:    number;
  label:   string;
  income:  number;
  expense: number;
  net:     number;
}

export interface TopMerchant {
  merchant: string;
  total:    number;
}

export interface Notification {
  id:        string;
  title:     string;
  message:   string;
  type:      "TRANSACTION_CREATED" | "TRANSACTION_DELETED" | "BUDGET_ALERT" | "BUDGET_EXCEEDED";
  isRead:    boolean;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  data:       T[];
  total:      number;
  page:       number;
  limit:      number;
  totalPages: number;
}

export interface PaymentMethod {
  id: string;
  name: string;
  type: "BANK" | "CASH" | "UPI" | "CREDIT_CARD" | "DEBIT_CARD" | "WALLET";
  lastFourDigits?: string | null;
  isDefault: boolean;
  createdAt: string;
}

export interface BudgetHistoryMonth {
  month: number;
  year: number;
}