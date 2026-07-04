import { create } from "zustand";
import { PaymentMethod } from "../types";

interface PaymentMethodStore {
  paymentMethods: PaymentMethod[];
  hydrated:       boolean;
  setPaymentMethods: (data: PaymentMethod[]) => void;
  clearAll:       () => void;
}

export const usePaymentMethodStore = create<PaymentMethodStore>((set) => ({
  paymentMethods: [],
  hydrated:       false,
  setPaymentMethods: (data) => set({ paymentMethods: data, hydrated: true }),
  clearAll:       ()        => set({ paymentMethods: [], hydrated: false }),
}));