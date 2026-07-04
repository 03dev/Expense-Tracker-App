// ─── hooks/useBudget.ts ───────────────────────────────────────────────────────

import { useCallback, useEffect, useState } from "react";
import { BudgetQuery, fetchBudgets } from "../services/BudgetService";
import { useBudgetStore } from "../store/useBudgetStore";

export function useBudget(query?: BudgetQuery) {
  const budgets = useBudgetStore((state) => state.budgets);
  const hydrated = useBudgetStore((state) => state.hydrated);
  const setBudgets = useBudgetStore((state) => state.setBudgets);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Only fetches when the store hasn't been populated yet.
  // `hydrated` is the dependency — effect re-runs only when it flips false→true.
  useEffect(() => {
    if (hydrated) return;
    setLoading(true);
    fetchBudgets(query)
      .then(setBudgets)
      .catch(() => setError("Failed to load budgets."))
      .finally(() => setLoading(false));
  }, [hydrated]);

  // Force a fresh fetch — call this after add / edit / delete.
  const refetch = useCallback((): Promise<void> => {
    setLoading(true);
    setError(null);
    return fetchBudgets(query)
      .then(setBudgets)
      .catch(() => setError("Failed to load budgets."))
      .finally(() => setLoading(false));
  }, [query?.month, query?.year]);

  return { budgets, loading, error, refetch };
}
