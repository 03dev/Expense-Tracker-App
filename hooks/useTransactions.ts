// ─── hooks/useTransactions.ts ─────────────────────────────────────────────────

import { useCallback, useEffect, useState } from "react";
import {
  fetchTransactionsPage,
  TransactionQuery,
} from "../services/TransactionService";
import { useTransactionStore } from "../store/useTransactionStore";

export function useTransactions(query?: TransactionQuery) {
  const transactions    = useTransactionStore((s) => s.transactions);
  const setTransactions = useTransactionStore((s) => s.setTransactions);
  const appendTransactions = useTransactionStore((s) => s.appendTransactions);
  const [loading, setLoading] = useState(transactions.length === 0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [error,   setError  ] = useState<string | null>(null);
  const pageSize = query?.limit ?? 10;

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchTransactionsPage({ ...query, page: 1, limit: pageSize });
      setTransactions(result.transactions);
      setPage(1);
      setHasMore(result.hasMore);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      console.log("Transactions error:", message);
      setError("Failed to load transactions.");
    } finally {
      setLoading(false);
    }
  }, [query?.type, query?.categoryId, query?.month, query?.year, query?.startDate, query?.endDate, query?.tags, pageSize, setTransactions]);

  const loadMore = useCallback(async () => {
    if (loading || loadingMore || !hasMore) return;

    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const result = await fetchTransactionsPage({
        ...query,
        page: nextPage,
        limit: pageSize,
      });
      appendTransactions(result.transactions);
      setPage(nextPage);
      setHasMore(result.hasMore);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      console.log("Transactions pagination error:", message);
      setError("Failed to load more transactions.");
    } finally {
      setLoadingMore(false);
    }
  }, [appendTransactions, hasMore, loading, loadingMore, page, pageSize, query]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      const result = await fetchTransactionsPage({ ...query, page: 1, limit: pageSize });
      setTransactions(result.transactions);
      setPage(1);
      setHasMore(result.hasMore);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      console.log("Transactions refresh error:", message);
      setError("Failed to refresh transactions.");
    } finally {
      setRefreshing(false);
    }
  }, [pageSize, query, setTransactions]);

  useEffect(() => { load(); }, [load]);

  // ✅ Call refetch() after creating a transaction to reset pagination
  return {
    transactions,
    loading,
    loadingMore,
    refreshing,
    hasMore,
    error,
    refetch: load,
    refresh,
    loadMore,
  };
}