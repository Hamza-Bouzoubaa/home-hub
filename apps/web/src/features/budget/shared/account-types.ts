import type { AccountType } from "./use-accounts";

/** How each account type is shown, in the order the add-account form offers them. */
export const accountTypes: Record<AccountType, { label: string; emoji: string }> = {
  chequing: { label: "Chequing", emoji: "🏦" },
  savings: { label: "Savings", emoji: "🐷" },
  credit_card: { label: "Credit card", emoji: "💳" },
  tfsa: { label: "TFSA", emoji: "📈" },
  fhsa: { label: "FHSA", emoji: "🔑" },
  rrsp: { label: "RRSP", emoji: "🧓" },
  non_registered: { label: "Non-registered", emoji: "📊" },
  crypto: { label: "Crypto", emoji: "🪙" },
  asset: { label: "Car / home", emoji: "🚗" },
  loan: { label: "Loan", emoji: "🧾" },
};

/** Mirrors the API's rule, for the form's hint before the account exists. */
export function isOnBudgetType(type: AccountType) {
  return type === "chequing" || type === "savings" || type === "credit_card";
}

/** Balances people think of as "what I owe": typed as a positive amount, stored negative. */
export function isDebtType(type: AccountType) {
  return type === "credit_card" || type === "loan";
}
