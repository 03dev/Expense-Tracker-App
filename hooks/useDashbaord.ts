// hooks/useDashboard.ts — saves to store
import { fetchDashboard } from "@/services/dashboardService";
import { useEffect, useState } from "react";
import { useTransactionStore } from "../store/useTransactionStore";


export function useDashboard() {
  const setDashboard = useTransactionStore((s) => s.setDashboard);
  const dashboard    = useTransactionStore((s) => s.dashboard);
  const [loading, setLoading] = useState(!dashboard); // skip if already loaded
  const [error, setError]     = useState<string | null>(null);

  useEffect(() => {
    if (dashboard) return; // ✅ already in store, don't re-fetch
    fetchDashboard()
      .then(setDashboard)
      .catch(() => setError("Failed to load"))
      .finally(() => setLoading(false));
  }, []);

  return { data: dashboard, loading, error };
}