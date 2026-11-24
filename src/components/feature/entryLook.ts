import {
  ArrowUpRight,
  CalendarCheck,
  HandCoins,
  Landmark,
  type LucideIcon,
  ReceiptIndianRupee,
} from "lucide-react";
import type { EntryType } from "@/domain/entry";

/**
 * Icon and colour of each entry type, as on the + sheet. The How to use page
 * shows the same ones, so owners learn to look for the button they will press.
 */
export const ENTRY_LOOK: Record<EntryType, { icon: LucideIcon; tone: string }> = {
  sale: { icon: ReceiptIndianRupee, tone: "bg-accent text-accent-ink" },
  expense: { icon: ArrowUpRight, tone: "bg-ink text-paper" },
  cash_out: { icon: HandCoins, tone: "bg-surface text-ink" },
  deposit: { icon: Landmark, tone: "bg-surface text-ink" },
  fixed_paid: { icon: CalendarCheck, tone: "bg-surface text-ink" },
};
