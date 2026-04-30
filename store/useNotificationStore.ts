import { Notification } from "@/types";
import { create } from "zustand";

interface NotificationStore {
  notifications: Notification[];
  unreadCount: number;
  setNotifications: (items: Notification[], unreadCount?: number) => void;
  appendNotifications: (items: Notification[]) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  clearNotifications: () => void;
}

export const useNotificationStore = create<NotificationStore>((set) => ({
  notifications: [],
  unreadCount: 0,

  setNotifications: (items, unreadCount) =>
    set({
      notifications: items,
      unreadCount: unreadCount ?? items.filter((n) => !n.isRead).length,
    }),

  appendNotifications: (items) =>
    set((state) => {
      const merged = [...state.notifications, ...items];
      return {
        notifications: merged,
        unreadCount: merged.filter((n) => !n.isRead).length,
      };
    }),

  markRead: (id) =>
    set((state) => {
      const updated = state.notifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n
      );
      return {
        notifications: updated,
        unreadCount: updated.filter((n) => !n.isRead).length,
      };
    }),

  markAllRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
      unreadCount: 0,
    })),

  clearNotifications: () => set({ notifications: [], unreadCount: 0 }),
}));
