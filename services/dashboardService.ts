import { DashboardData } from "../types";
import api from "./api";

export const fetchDashboard = async (): Promise<DashboardData> => {
    const response = await api.get("/dashboard");
    return response.data.data;
}