import { setSessionExpiredHandler } from "@/services/authSession";
import { useAuthStore } from "@/store/useAuthStore";
import { useBudgetStore } from "@/store/useBudgetStore";
import { useCategoryStore } from "@/store/useCategoryStore";
import { useNotificationStore } from "@/store/useNotificationStore";
import { usePaymentMethodStore } from "@/store/usePaymentMethodStore";
import { useTransactionStore } from "@/store/useTransactionStore";
import { User } from "@/types";
import * as SecureStore from "expo-secure-store";
import React, { createContext, useContext, useEffect, useState } from "react";
import { NativeModules } from "react-native";

const { TokenStorage } = NativeModules;

const clearAllStores = () => {
  useTransactionStore.getState().clearAll();
  useBudgetStore.getState().clearAll();
  useNotificationStore.getState().clearNotifications();
  useAuthStore.getState().clearUser();
  useCategoryStore.getState().clearAll();           // add this
  usePaymentMethodStore.getState().clearAll(); 
};

type AuthContextType = {
  isAuthenticated: boolean;
  user: User | null;
  login: (
    accessToken: string,
    userData: User,
    refreshToken?: string,
  ) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (userData: User) => Promise<void>;
  isLoading: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setSessionExpiredHandler(logout);
  }, []);

  // Check storage on app boot
  useEffect(() => {
    const loadStorageData = async () => {
      try {
        const token = await SecureStore.getItemAsync("accessToken");
        const userData = await SecureStore.getItemAsync("user");

        if (token) {
          setIsAuthenticated(true);
          if (userData) setUser(JSON.parse(userData));
        }
      } catch (e) {
        console.error("Failed to load auth state", e);
      } finally {
        setIsLoading(false);
      }
    };
    loadStorageData();
  }, []);

  const login = async (
  accessToken: string,
  userData: User,
  refreshToken?: string,
) => {
  await SecureStore.setItemAsync("accessToken", accessToken);
  await SecureStore.setItemAsync("user", JSON.stringify(userData));
  if (refreshToken) {
    await SecureStore.setItemAsync("refreshToken", refreshToken);
    if (TokenStorage) {
      await TokenStorage.saveTokens(accessToken, refreshToken);
    }
  }
  setUser(userData);
  setIsAuthenticated(true);
};

  const updateUser = async (userData: User) => {
    await SecureStore.setItemAsync("user", JSON.stringify(userData));
    setUser(userData);
  };

  const logout = async () => {
  await SecureStore.deleteItemAsync("accessToken");
  await SecureStore.deleteItemAsync("refreshToken");
  await SecureStore.deleteItemAsync("user");
  if (TokenStorage) {
    await TokenStorage.clearTokens();
  }
  clearAllStores();
  setUser(null);
  setIsAuthenticated(false);
};

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, user, login, logout, updateUser, isLoading }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook for easy access
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
