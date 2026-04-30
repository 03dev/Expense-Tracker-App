import { Notification, PaginatedResponse } from "../types";
import api from "./api";

export interface NotificationsResponse extends PaginatedResponse<Notification> {
  unreadCount: number;
}

export const fetchNotifications = async (
  page = 1,
  limit = 20
): Promise<NotificationsResponse> => {
  const res = await api.get("/notifications", { params: { page, limit } });
  // Backend wraps response: { success, data: { notification[], unreadCount, total, page, limit, totalPages } }
  const d = res.data?.data ?? res.data;
  const items: Notification[] = Array.isArray(d?.notifications)
    ? d.notifications
    : Array.isArray(d?.data)
    ? d.data
    : [];
  return {
    data: items,
    unreadCount: typeof d?.unreadCount === "number" ? d.unreadCount : items.filter((n) => !n.isRead).length,
    total: d?.total ?? items.length,
    page: d?.page ?? page,
    limit: d?.limit ?? limit,
    totalPages: d?.totalPages ?? 1,
  };
};

export const fetchUnreadCount = async (): Promise<number> => {
  const res = await api.get("/notifications/unread-count");
  const d = res.data?.data ?? res.data;
  return typeof d === "number" ? d : (d?.count ?? d?.unreadCount ?? 0);
};

export const markNotificationRead = async (id: string): Promise<void> => {
  await api.patch(`/notifications/${id}/read`);
};

export const markAllNotificationsRead = async (): Promise<void> => {
  await api.patch("/notifications/read-all");
};
