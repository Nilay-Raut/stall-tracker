"use client";

import { Check, X } from "lucide-react";
import { useDailyFlag } from "@/client/dailyFlag";
import { setDayGuideOn, useDayGuideOn } from "@/client/dayGuide";
import { AppLink } from "@/components/ui/AppLink";
import { Card } from "@/components/ui/Card";
import type { SalesMode } from "@/domain/entry";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/cn";
import { type BusinessDate, formatClock } from "@/lib/dates";

type Step = { title: string; note: string; done: boolean; href?: string };

/**
 * "Your day" on Today: what to enter and when, ticked off as the day goes. Fits the
 * shop's sales mode, since a "Totals only" shop enters its sales at closing.
 * Shown until the owner hides it; Settings can turn it back on.
 */
export function DayGuide({
  today,
  salesMode,
  entryCount,
  closed,
  closingTime,
}: {
  today: BusinessDate;
  salesMode: SalesMode;
  entryCount: number;
  closed: boolean;
  closingTime: string | undefined;
}) {
  const t = useT();
  const on = useDayGuideOn();
  const [drawerChecked] = useDailyFlag("stall:drawer-checked", today);
  if (!on) return null;

  const time = closingTime ? formatClock(closingTime) : null;
  const closeTitle = time ? t("At {time}: close the day", { time }) : t("At night: close the day");
  const started = entryCount > 0;

  const steps: Step[] =
    salesMode === "totals"
      ? [
          {
            title: t("During the day: tap + for every expense"),
            note: t(
              "Stock, gas, plates or a helper's wage: Expense. Money you take home: Cash out.",
            ),
            done: started || closed,
          },
          {
            title: closeTitle,
            note: t("Enter today's cash and UPI sales, count the drawer and see today's profit."),
            done: closed,
            href: "/close/today",
          },
        ]
      : [
          {
            title: t("Morning: check the cash in the drawer"),
            note: t("So the app knows how much cash you started with."),
            done: !!drawerChecked || started || closed,
          },
          {
            title: t("During the day: tap + for every sale and expense"),
            note: t("Add it when it happens, so nothing is forgotten by night."),
            done: started || closed,
          },
          {
            title: closeTitle,
            note: t("Count the drawer and see today's profit."),
            done: closed,
            href: "/close/today",
          },
        ];
  const allDone = steps.every((step) => step.done);

  return (
    <Card className="gap-2.5 py-3.5" aria-labelledby="day-guide-title">
      <div className="flex items-start justify-between gap-2">
        <span className="flex flex-col">
          <h2 id="day-guide-title" className="text-[15px] font-bold">
            {allDone ? t("All done for today") : t("Your day in the app")}
          </h2>
          <span className="text-xs text-muted">
            {allDone
              ? t("Do the same tomorrow. Reports get better every day you close.")
              : t("Do these every day to see your real profit.")}
          </span>
        </span>
        <button
          type="button"
          onClick={() => setDayGuideOn(false)}
          aria-label={t("Hide the day guide")}
          className="flex size-10 shrink-0 press items-center justify-center rounded-full text-muted"
        >
          <X size={18} aria-hidden />
        </button>
      </div>
      <ol className="flex flex-col gap-2">
        {steps.map((step, i) => {
          const body = (
            <>
              <span
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                  step.done ? "bg-accent text-accent-ink" : "border border-edge text-muted",
                )}
              >
                {step.done ? <Check size={16} aria-hidden /> : i + 1}
              </span>
              <span className="flex min-w-0 flex-col">
                <span className={cn("text-sm font-semibold", step.done && "text-muted")}>
                  {step.title}
                  {step.done && <span className="sr-only"> ({t("done")})</span>}
                </span>
                <span className="text-xs text-muted">{step.note}</span>
              </span>
            </>
          );
          return (
            <li key={step.title}>
              {step.href && !step.done ? (
                <AppLink href={step.href} className="flex press items-start gap-3 rounded-control">
                  {body}
                </AppLink>
              ) : (
                <div className="flex items-start gap-3">{body}</div>
              )}
            </li>
          );
        })}
      </ol>
      <AppLink
        href="/settings/help"
        className="self-start text-[13px] font-bold text-accent-fg underline"
      >
        {t("How to use the app")}
      </AppLink>
    </Card>
  );
}
