import { fetchPaymentMethods } from "@/services/PaymentMethodService";
import { usePaymentMethodStore } from "@/store/usePaymentMethodStore";
import { useCallback, useEffect, useState } from "react";

export const usePaymentMethods = () => {
  const paymentMethods = usePaymentMethodStore((state) => state.paymentMethods);
  const hydrated = usePaymentMethodStore((state) => state.hydrated);
  const setPaymentMethods = usePaymentMethodStore((state) => state.setPaymentMethods);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (hydrated) return;
    setLoading(true);
    fetchPaymentMethods()
      .then(setPaymentMethods)
      .catch(() => setError("Failed to load payment methods."))
      .finally(() => setLoading(false));
  }, [hydrated]);

  const refetch = useCallback((): Promise<void> => {
    setLoading(true);
    setError(null);
    return fetchPaymentMethods()
      .then(setPaymentMethods)
      .catch(() => setError("Failed to load payment methods."))
      .finally(() => setLoading(false));
  }, []);

  return { paymentMethods, loading, error, refetch };
};