import { fetchDashboard } from "@/services/DashboardService";
import { useCallback, useEffect, useState } from "react";
import { useTransactionStore } from "../store/useTransactionStore";


export function useDashboard() {
  const setDashboard = useTransactionStore((s) => s.setDashboard);
  const dashboard    = useTransactionStore((s) => s.dashboard);
  const [loading, setLoading] = useState(!dashboard);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setError(null);
    const data = await fetchDashboard();
    setDashboard(data);
}, [setDashboard]);

  const refetch = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadDashboard();
    } catch {
      setError("Failed to load");
    } finally {
      setRefreshing(false);
    }
  }, [loadDashboard]);

  useEffect(() => {
    if (dashboard) return;
    loadDashboard()
      .catch(() => setError("Failed to load"))
      .finally(() => setLoading(false));
  }, [dashboard, loadDashboard]);

  return { data: dashboard, loading, error, refreshing, refetch };
}
