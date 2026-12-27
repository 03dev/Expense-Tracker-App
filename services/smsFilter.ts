export function looksLikeBankMessage(body: string): boolean {
  const movement = /\b(debited|credited|withdrawn|withdrawal|deposited|received)\b/i;
  const amount = /(\b(rs\.?|inr)\s?\d)|(₹\s?\d)/i;

  return movement.test(body) && amount.test(body);
}