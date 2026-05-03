import {
  fetchNotifications,
  fetchUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/services/NotificationService";
import { useNotificationStore } from "@/store/useNotificationStore";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";

export function useNotifications() {
  const { notifications, unreadCount, setNotifications, appendNotifications, markRead, markAllRead } =
    useNotificationStore();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pageRef = useRef(1);

  const fetchPage = useCallback(async (pageNum: number) => {
    const res = await fetchNotifications(pageNum);
    return res;
  }, []);

  const initialLoad = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetchPage(1);
      setNotifications(res.data, res.unreadCount);
      pageRef.current = 2;
      pageRef.current = 2;
      setHasMore(1 < res.totalPages);
    } finally {
      setLoading(false);
    }
  }, [fetchPage, setNotifications]);

  useEffect(() => {
    initialLoad().catch(() => {
      setError("Failed to load notifications");
      setLoading(false);
    });
  }, [initialLoad]);

  const refetch = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      const res = await fetchPage(1);
      setNotifications(res.data, res.unreadCount);
      pageRef.current = 2;
      pageRef.current = 2;
      setHasMore(1 < res.totalPages);
    } catch {
      setError("Failed to refresh");
    } finally {
      setRefreshing(false);
    }
  }, [fetchPage, setNotifications]);

  const loadMore = useCallback(async () => {
    if (!hasMore || loadingMore) return;
    setLoadingMore(true);
    try {
      const res = await fetchPage(pageRef.current);
      appendNotifications(res.data);
      pageRef.current += 1;
      setHasMore(pageRef.current - 1 < res.totalPages);
    } catch {
      // silently ignore
    } finally {
      setLoadingMore(false);
    }
  }, [hasMore, loadingMore, fetchPage, appendNotifications]);

  const readOne = useCallback(
    async (id: string) => {
      markRead(id);
      await markNotificationRead(id).catch(() => {});
    },
    [markRead]
  );

  const readAll = useCallback(async () => {
    markAllRead();
    await markAllNotificationsRead().catch(() => {});
  }, [markAllRead]);

  return {
    notifications,
    unreadCount,
    loading,
    refreshing,
    loadingMore,
    hasMore,
    error,
    refetch,
    loadMore,
    readOne,
    readAll,
  };
}

export function useUnreadCount() {
  const unreadCount = useNotificationStore((s) => s.unreadCount);

  useFocusEffect(
    useCallback(() => {
      fetchUnreadCount()
        .then((count) => {
          useNotificationStore.setState({ unreadCount: count });
        })
        .catch(() => {});
    }, []),
  );

  return unreadCount;
}
