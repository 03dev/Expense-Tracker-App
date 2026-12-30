import { looksLikeBankMessage } from "./services/smsFilter";

const cases: [boolean, string][] = [
  [true,  "Dear Customer, your A/c X1234 has been debited by Rs.500.00 on 27Dec26. Transfer to AMAZON Ref No 123456789012."],
  [true,  "Rs.2000 withdrawn from ATM on 27Dec26"],
  [true,  "Withdrawal of Rs.2000 from A/c X1234"],
  [true,  "Rs.5000 credited via NEFT to A/c X1234"],
  [true,  "₹1,250 credited to your account"],
  [false, "Hi, are we meeting at 5?"],
  [false, "Get Rs.500 cashback on your next order!"],
  [false, "Your OTP is 123456"],
  [false, "Pay with UPI and win a scratch card on every order"],
  [false, "123456 is your OTP for transaction of Rs.99 at Flipkart. Do not share."],
  [false, "Your account is eligible for a pre-approved loan of Rs.5 lakh. Apply now."],
  [false, "I received your note, call me in 2 hours 5 mins"],
];

for (const [expected, text] of cases) {
  const actual = looksLikeBankMessage(text);
  console.log(actual === expected ? "PASS" : "FAIL", "|", text.slice(0, 55));
}