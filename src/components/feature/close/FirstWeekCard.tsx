import { PartyPopper } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { translator } from "@/i18n/translate";
import type { Lang } from "@/lib/dates";

const WEEK = 7;

/**
 * On the day summary during the shop's first week: what closing every day gives
 * the owner, so the habit sticks. Gone after the 7th closed day.
 */
export function FirstWeekCard({ closedDays, lang }: { closedDays: number; lang: Lang }) {
  if (closedDays < 1 || closedDays > WEEK) return null;
  const t = translator(lang);
  const left = WEEK - closedDays;

  return (
    <Card className="gap-2" aria-labelledby="first-week-title">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent-fg">
          <PartyPopper size={20} aria-hidden />
        </span>
        <span className="flex flex-col">
          <h2 id="first-week-title" className="text-[15px] font-bold">
            {closedDays === 1
              ? t("Your first day is closed!")
              : closedDays === WEEK
                ? t("One full week closed!")
                : t("{n} of 7 days closed", { n: closedDays })}
          </h2>
          <span className="text-xs text-muted">
            {closedDays === 1
              ? t("You now know today's real profit, not a guess.")
              : closedDays === WEEK
                ? t("Reports now show your best days and where your money goes.")
                : left === 1
                  ? t("1 more day for a full week.")
                  : t("{n} more days for a full week.", { n: left })}{" "}
            {closedDays < WEEK &&
              t("After a week, Reports show your best days and where your money goes.")}
          </span>
        </span>
      </div>
      <ProgressBar value={closedDays / WEEK} label={t("Days closed in your first week")} />
      {closedDays === WEEK && (
        <Link href="/reports" className="self-start text-sm font-bold text-accent-fg underline">
          {t("See reports")}
        </Link>
      )}
    </Card>
  );
}
