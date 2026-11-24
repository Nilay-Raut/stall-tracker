"use client";

import { ListChecks } from "lucide-react";
import { useSyncExternalStore } from "react";
import { dayGuideOn, setDayGuideOn, subscribeDayGuide } from "@/client/dayGuide";
import { Card } from "@/components/ui/Card";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/cn";

/** "Day guide" switch in Settings: brings back the guide on Today after it was hidden. */
export function DayGuideToggle() {
  const t = useT();
  const on = useSyncExternalStore(subscribeDayGuide, dayGuideOn, () => true);

  return (
    <Card className="gap-1.5">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent-fg">
            <ListChecks size={20} aria-hidden />
          </span>
          <span className="flex flex-col">
            <span className="text-[15px] font-semibold">{t("Day guide")}</span>
            <span className="text-xs text-muted">
              {t("Shows on Today what to enter and when: morning, during the day and closing.")}
            </span>
          </span>
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label={t("Day guide")}
          onClick={() => setDayGuideOn(!on)}
          className={cn("relative h-8 w-14 shrink-0 rounded-full", on ? "bg-accent" : "bg-track")}
        >
          <span
            className={cn(
              "absolute top-1 size-6 rounded-full bg-white transition-all",
              on ? "left-7" : "left-1",
            )}
          />
        </button>
      </div>
    </Card>
  );
}
