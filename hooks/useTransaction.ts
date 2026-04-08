// ─── hooks/useTransactions.ts ─────────────────────────────────────────────────

import { useCallback, useEffect, useState } from "react";
import { fetchTransactions, TransactionQuery } from "../services/TransactionService";
import { useTransactionStore } from "../store/useTransactionStore";

export function useTransactions(query?: TransactionQuery) {
  const transactions    = useTransactionStore((s) => s.transactions);
  const setTransactions = useTransactionStore((s) => s.setTransactions);
  const [loading, setLoading] = useState(transactions.length === 0);
  const [error,   setError  ] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    fetchTransactions(query)
      .then((data) => {
        setTransactions(data);
      })
      .catch((err) => {
        console.log("Transactions error:", err.message);
        setError("Failed to load transactions.");
      })
      .finally(() => setLoading(false));
  }, [query?.type, query?.month, query?.year]);

  useEffect(() => { load(); }, [load]);

  // ✅ Call refetch() after creating a transaction to refresh the list
  return { transactions, loading, error, refetch: load };
}