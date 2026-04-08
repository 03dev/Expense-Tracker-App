// ─── hooks/useCategories.ts ───────────────────────────────────────────────────

import { useCallback, useEffect, useState } from "react";
import { fetchCategories } from "../services/categoryService";
import { Category } from "../types";

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading,    setLoading   ] = useState(true);
  const [error,      setError     ] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    fetchCategories()
      .then(setCategories)
      .catch(() => setError("Failed to load categories."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  // ✅ Exposed so modal can refresh list after adding a new category
  return { categories, loading, error, refetch: load };
}