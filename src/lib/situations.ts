import type { EntryType, ExpenseCategory, PaidFrom } from "@/domain/entry";
import { type Translate, english, msg } from "@/i18n/translate";
import { CATEGORY_LABELS, ENTRY_PATHS, PAID_FROM_LABELS } from "./labels";

/** Names of the entry types, as on the + sheet. */
export const ENTRY_TYPE_LABELS: Record<EntryType, string> = {
  sale: msg("Sale"),
  expense: msg("Expense"),
  cash_out: msg("Cash out"),
  deposit: msg("Cash to bank"),
  fixed_paid: msg("Pay rent or salary"),
};

export type Situation = {
  said: string;
  type: EntryType;
  category?: ExpenseCategory;
  paidFrom?: PaidFrom;
};

/**
 * Everyday situations and the entry each belongs in: "Not sure which one?" on the
 * + sheet and the How to use page. Owners think "I bought gas", not "Expense".
 */
export const SITUATIONS: ReadonlyArray<Situation> = [
  { said: msg("A customer paid me"), type: "sale" },
  {
    said: msg("I bought vegetables, oil, flour or other stock"),
    type: "expense",
    category: "raw_material",
  },
  { said: msg("I bought a gas cylinder"), type: "expense", category: "gas" },
  { said: msg("I bought plates, parcels or bags"), type: "expense", category: "packaging" },
  { said: msg("I paid auto or tempo fare"), type: "expense", category: "transport" },
  { said: msg("I paid a helper for today's work"), type: "expense", category: "salary" },
  { said: msg("I paid for the shop from my own money"), type: "expense", paidFrom: "own_pocket" },
  { said: msg("I took money home for myself"), type: "cash_out" },
  { said: msg("I put drawer cash into the bank or UPI"), type: "deposit" },
  { said: msg("I paid the monthly rent or a monthly salary"), type: "fixed_paid" },
];

/** Address of the add screen for a situation, with the expense details filled in. */
export function situationHref(s: Situation): string {
  const params = new URLSearchParams();
  if (s.category) params.set("category", s.category);
  if (s.paidFrom) params.set("paidFrom", s.paidFrom);
  const query = params.toString();
  return query ? `${ENTRY_PATHS[s.type]}?${query}` : ENTRY_PATHS[s.type];
}

/** Where a situation goes, in words: "Expense · Gas", "Cash out". */
export function situationTarget(s: Situation, t: Translate = english): string {
  const type = t(ENTRY_TYPE_LABELS[s.type]);
  if (s.paidFrom) return `${type} · ${t(PAID_FROM_LABELS[s.paidFrom])}`;
  if (s.category) return `${type} · ${t(CATEGORY_LABELS[s.category])}`;
  return type;
}
