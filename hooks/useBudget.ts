// ─── hooks/useBudget.ts ───────────────────────────────────────────────────────

import { useCallback, useEffect, useState } from "react";
import { BudgetQuery, fetchBudgets } from "../services/BudgetService";
import { Budget } from "../types";

export function useBudget(query?: BudgetQuery) {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError  ] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    fetchBudgets(query)
      .then(setBudgets)
      .catch(() => setError("Failed to load budgets."))
      .finally(() => setLoading(false));
  }, [query?.month, query?.year]);

  useEffect(() => { load(); }, [load]);

  return { budgets, loading, error, refetch: load };
}