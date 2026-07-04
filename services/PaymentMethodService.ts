import { PaymentMethod } from "../types";
import api from "./api";

export interface CreatePaymentMethodPayload {
  name: string;
  type: "BANK" | "CASH" | "UPI" | "CREDIT_CARD" | "DEBIT_CARD" | "WALLET";
  lastFourDigits?: string;
  isDefault?: boolean;
}

export interface UpdatePaymentMethodPayload extends Partial<CreatePaymentMethodPayload> {}

export const fetchPaymentMethods = async (): Promise<PaymentMethod[]> => {
  const res = await api.get("/payment-methods");
  return res.data?.data ?? [];
};

export const createPaymentMethod = async (
  payload: CreatePaymentMethodPayload
): Promise<PaymentMethod> => {
  const res = await api.post("/payment-methods", payload);
  return res.data.data;
};

export const updatePaymentMethod = async (
  id: string,
  payload: UpdatePaymentMethodPayload
): Promise<PaymentMethod> => {
  const res = await api.patch(`/payment-methods/${id}`, payload);
  return res.data.data;
};

export const deletePaymentMethod = async (id: string): Promise<void> => {
  await api.delete(`/payment-methods/${id}`);
};