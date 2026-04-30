export const formatAmount = (amount: number): string => {
  const normalizedAmount =
    typeof amount === "number" ? amount : Number(amount);
  const safeAmount = Number.isFinite(normalizedAmount) ? normalizedAmount : 0;

  return safeAmount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};
export const formatDate = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

export const getCurrentMonth = (): string => {
  return new Date().toLocaleString("en-IN", { month: "long" });
};

export const getCurrentYear = (): string => {
  return new Date().getFullYear().toString();
};