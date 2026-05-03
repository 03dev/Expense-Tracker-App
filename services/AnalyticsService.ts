import api from "./api";

export interface CategoryBreakdown {
  categoryId: string;
  categoryName: string;
  icon: string | null;
  total: number;
}

export interface MonthlyTrend {
  month: number;
  year: number;
  label: string;
  income: number;
  expense: number;
  net: number;
}

export interface TopMerchant {
  merchant: string;
  total: number;
}

export interface AnalyticsData {
  month: number;
  year: number;
  totalIncome: number;
  totalExpense: number;
  net: number;
  transactionCount: number;
  spendingByCategory: CategoryBreakdown[];
  expenseChange: number;
  monthlyTrend: MonthlyTrend[];
  topMerchants: TopMerchant[];
}

export const fetchAnalytics = async (query?: {
  month?: number;
  year?: number;
}): Promise<AnalyticsData> => {
  const res = await api.get("/analytics", { params: query });
  const d = res.data?.data ?? {};
  return {
    month: Number(d.month),
    year: Number(d.year),
    totalIncome: Number(d.totalIncome ?? 0),
    totalExpense: Number(d.totalExpense ?? 0),
    net: Number(d.net ?? 0),
    transactionCount: Number(d.transactionCount ?? 0),
    expenseChange: Number(d.expenseChange ?? 0),
    spendingByCategory: (d.spendingByCategory ?? []).map((c: CategoryBreakdown) => ({
      ...c,
      total: Number(c.total ?? 0),
    })),
    monthlyTrend: (d.monthlyTrend ?? []).map((t: MonthlyTrend) => ({
      ...t,
      income: Number(t.income ?? 0),
      expense: Number(t.expense ?? 0),
      net: Number(t.net ?? 0),
    })),
    topMerchants: (d.topMerchants ?? []).map((m: TopMerchant) => ({
      ...m,
      total: Number(m.total ?? 0),
    })),
  };
};
