import { useCallback, useEffect, useState } from "react";
import { fetchCategories } from "../services/CategoryService";
import { useCategoryStore } from "../store/useCategoryStore";

export function useCategories() {
  const categories = useCategoryStore((state) => state.categories);
  const hydrated   = useCategoryStore((state) => state.hydrated);
  const setCategories = useCategoryStore((state) => state.setCategories);

  const [loading, setLoading] = useState(!hydrated);
  const [error,   setError  ] = useState<string | null>(null);

  useEffect(() => {
    if (hydrated) return;
    setLoading(true);
    fetchCategories()
      .then(setCategories)
      .catch(() => setError("Failed to load categories."))
      .finally(() => setLoading(false));
  }, [hydrated]);

  const refetch = useCallback((): Promise<void> => {
    setLoading(true);
    setError(null);
    return fetchCategories()
      .then(setCategories)
      .catch(() => setError("Failed to load categories."))
      .finally(() => setLoading(false));
  }, []);

  return { categories, loading, error, refetch };
}