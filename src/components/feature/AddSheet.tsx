"use client";

import { ArrowLeft, ChevronRight, CircleHelp, X } from "lucide-react";
import { type Ref, useState } from "react";
import { useShopSnapshot } from "@/client/localStore";
import { AppLink } from "@/components/ui/AppLink";
import { type EntryType, takesSaleEntries } from "@/domain/entry";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/translate";
import { cn } from "@/lib/cn";
import { ENTRY_PATHS } from "@/lib/labels";
import { SITUATIONS, situationHref, situationTarget } from "@/lib/situations";
import { ENTRY_LOOK } from "./entryLook";

// Notes are everyday examples, not definitions: owners pick by what just happened.
const OPTIONS: ReadonlyArray<{ type: EntryType; label: string; note: string }> = [
  {
    type: "sale",
    label: msg("Sale"),
    note: msg("A customer paid you, in cash or UPI"),
  },
  {
    type: "expense",
    label: msg("Expense"),
    note: msg("Stock, gas, plates, auto fare, a daily helper"),
  },
  {
    type: "cash_out",
    label: msg("Cash out"),
    note: msg("Money you take home. Not a shop cost."),
  },
  {
    type: "deposit",
    label: msg("Cash to bank"),
    note: msg("Drawer cash you put into the bank or UPI account"),
  },
  {
    type: "fixed_paid",
    label: msg("Pay rent or salary"),
    note: msg("Monthly rent, or a helper's monthly salary"),
  },
];

/**
 * Bottom sheet opened by the + in the tab bar. A native <dialog>, so the
 * browser handles focus, the Back gesture and Esc. Tapping outside closes it.
 * "Not sure which one?" swaps the list for everyday situations.
 */
export function AddSheet({ ref }: { ref: Ref<HTMLDialogElement> }) {
  const t = useT();
  const snapshot = useShopSnapshot();
  const [helping, setHelping] = useState(false);
  // "Totals only" shops enter sales at closing, not one by one (rule 13).
  const salesAtClosing = !!snapshot && !takesSaleEntries(snapshot.salesMode);
  const options = OPTIONS.filter((o) => o.type !== "sale" || !salesAtClosing);

  const close = (dialog: HTMLDialogElement | null) => dialog?.close();

  return (
    <dialog
      ref={ref}
      aria-label={t("Add an entry")}
      className="sheet"
      onClick={(e) => e.target === e.currentTarget && close(e.currentTarget)}
      onClose={() => setHelping(false)}
    >
      <div className="m-2 mb-[max(8px,env(safe-area-inset-bottom))] flex max-h-[calc(100dvh-24px)] flex-col gap-2 overflow-y-auto rounded-[28px] border border-glass-edge bg-glass-strong p-3 shadow-glass backdrop-blur-xl">
        <div className="flex items-center justify-between gap-2 px-1.5 pt-1">
          {helping ? (
            <button
              type="button"
              onClick={() => setHelping(false)}
              aria-label={t("Back")}
              className="flex size-10 press items-center justify-center rounded-full bg-surface"
            >
              <ArrowLeft size={18} aria-hidden />
            </button>
          ) : null}
          <h2 className="flex-1 font-display text-lg font-bold">
            {helping ? t("What happened?") : t("Add an entry")}
          </h2>
          <button
            type="button"
            aria-label={t("Close")}
            onClick={(e) => close(e.currentTarget.closest("dialog"))}
            className="flex size-10 press items-center justify-center rounded-full bg-surface"
          >
            <X size={18} aria-hidden />
          </button>
        </div>

        {helping ? (
          <ul className="flex flex-col gap-1.5">
            {SITUATIONS.map((s) => {
              const atClosing = s.type === "sale" && salesAtClosing;
              const where = atClosing
                ? t("Enter sales when you close the day")
                : situationTarget(s, t);
              return (
                <li key={s.said}>
                  <AppLink
                    href={atClosing ? "/close/today" : situationHref(s)}
                    onClick={(e) => close(e.currentTarget.closest("dialog"))}
                    className="flex min-h-14 press items-center gap-3 rounded-[18px] bg-field px-3.5 py-2"
                  >
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="text-sm font-semibold">{t(s.said)}</span>
                      <span className="text-xs font-bold text-accent-fg">{where}</span>
                    </span>
                    <ChevronRight size={18} aria-hidden className="shrink-0 text-muted" />
                  </AppLink>
                </li>
              );
            })}
          </ul>
        ) : (
          <>
            {options.map((option) => {
              const { icon: Icon, tone } = ENTRY_LOOK[option.type];
              return (
                <AppLink
                  key={option.type}
                  href={ENTRY_PATHS[option.type]}
                  onClick={(e) => close(e.currentTarget.closest("dialog"))}
                  className="flex min-h-16 press items-center gap-3.5 rounded-[20px] bg-field px-3 py-2.5"
                >
                  <span
                    className={cn(
                      "flex size-12 shrink-0 items-center justify-center rounded-2xl",
                      tone,
                    )}
                  >
                    <Icon size={22} aria-hidden />
                  </span>
                  <span className="flex flex-col">
                    <span className="text-base font-bold">{t(option.label)}</span>
                    <span className="text-xs text-muted">{t(option.note)}</span>
                  </span>
                </AppLink>
              );
            })}
            <button
              type="button"
              onClick={() => setHelping(true)}
              className="flex min-h-12 press items-center justify-center gap-2 rounded-[20px] text-sm font-bold text-accent-fg"
            >
              <CircleHelp size={18} aria-hidden />
              {t("Not sure which one?")}
            </button>
          </>
        )}
      </div>
    </dialog>
  );
}
