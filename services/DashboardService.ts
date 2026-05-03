import { DashboardData } from "../types";
import api from "./api";

export const fetchDashboard = async (
    month?: number,
    year?: number
): Promise<DashboardData> => {
    const now = new Date();

    const res = await api.get("/dashboard", {
        params: {
            month: month ?? now.getMonth() + 1,
            year:  year  ?? now.getFullYear(),
        }
    });

    const data = res.data?.data;

    return {
        totalBalance:       data.totalBalance,
        income:             data.totalIncome,
        expense:            data.totalExpense,
        transactionCount:   data.transactionCount,
        recentTransactions: data.recentTransactions ?? [],
        topCategories:      data.topCategories      ?? [],
        month:              data.month  ?? month ?? now.getMonth() + 1,
        year:               data.year   ?? year  ?? now.getFullYear(),
    };
};
