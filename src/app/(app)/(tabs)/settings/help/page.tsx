import {
  ChartColumn,
  ChevronDown,
  ChevronRight,
  House,
  type LucideIcon,
  Moon,
  Plus,
  Sunrise,
  Target,
} from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { ListenButton } from "@/components/feature/ListenButton";
import { ENTRY_LOOK } from "@/components/feature/entryLook";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { type SalesMode, takesSaleEntries } from "@/domain/entry";
import { type Translate, msg, translator } from "@/i18n/translate";
import { cn } from "@/lib/cn";
import { type Lang, formatClock } from "@/lib/dates";
import { formatRupees } from "@/lib/money";
import { SITUATIONS, situationHref, situationTarget } from "@/lib/situations";
import { requireShop } from "@/server/queries/shop";

export const metadata = { title: "How to use" };

const MODE_NAMES: Record<SalesMode, string> = {
  totals: msg("Totals only"),
  totals_items: msg("Totals + item count"),
  bills: msg("Bill each sale"),
};

const MODE_BODIES: Record<SalesMode, string> = {
  totals: msg("Enter cash and UPI at closing."),
  totals_items: msg("Also count plates of main items. Can be skipped any day."),
  bills: msg("Tap the items for every sale. See what sells best; send bills on WhatsApp."),
};

/** "Made a mistake?" questions, in the owner's words, with where to go. */
const MISTAKES: ReadonlyArray<{ q: string; a: string; href?: string; go?: string }> = [
  {
    q: msg("I typed the wrong amount"),
    a: msg("Tap the entry on Today. Change the amount. Press Save."),
  },
  {
    q: msg("I want to remove an entry"),
    a: msg("Press and hold the entry on Today, then press OK. Removed the wrong one? Press Undo."),
  },
  {
    q: msg("I forgot to write something yesterday"),
    a: msg("Open Calendar, tap yesterday, and add it there."),
    href: "/calendar",
    go: msg("Open Calendar"),
  },
  {
    q: msg("There is no internet"),
    a: msg(
      "Keep using the app. It saves on your phone and sends everything when internet comes back.",
    ),
  },
  {
    q: msg("I forgot to close the day"),
    a: msg("Today shows a yellow note for that day. Tap it and close the day."),
  },
  {
    q: msg("The cash in the drawer does not match"),
    a: msg(
      "Something was not written: a sale, an expense, or money you took home. Check the list on Today.",
    ),
  },
  {
    q: msg("The letters are too small"),
    a: msg("Make them bigger in Settings, Appearance, Text size."),
    href: "/settings/appearance",
    go: msg("Open Appearance"),
  },
  {
    q: msg("I want the app in another language"),
    a: msg("Change it in Settings, Shop details, Language."),
    href: "/setup",
    go: msg("Open Shop details"),
  },
];

/**
 * Settings > How to use, written for an owner who has never used an app like this:
 * short sentences, the same icons as the real buttons, "Try it" links, answers to
 * common worries, and Listen for owners who find reading hard.
 */
export default function HelpPage() {
  return (
    <Suspense fallback={<p className="pt-8 text-center text-muted">…</p>}>
      <HelpContent />
    </Suspense>
  );
}

async function HelpContent() {
  const shop = await requireShop();
  const lang = shop.language;
  const t = translator(lang);
  const salesAtClosing = !takesSaleEntries(shop.salesMode);
  const time = formatClock(shop.closingTime);

  return (
    <>
      <ScreenHeader title={t("How to use")} back={{ href: "/settings", label: t("Settings") }} />
      <WhatItIs t={t} lang={lang} />
      <EveryDay t={t} lang={lang} salesAtClosing={salesAtClosing} time={time} />
      <WhichButton t={t} lang={lang} salesAtClosing={salesAtClosing} />
      <Mistakes t={t} />
      <WhatYouGet t={t} />
      <MoreHelp t={t} salesMode={shop.salesMode} />
    </>
  );
}

// ---------- 1. What the app is ----------

function WhatItIs({ t, lang }: { t: Translate; lang: Lang }) {
  const title = t("This app is your stall's notebook");
  const body = t(
    "Write down the money that comes in and the money that goes out. The app does the maths and shows what you really earned.",
  );
  const tiles = [
    {
      icon: ENTRY_LOOK.sale.icon,
      tone: ENTRY_LOOK.sale.tone,
      top: t("Money comes in"),
      name: t("Sale"),
    },
    {
      icon: ENTRY_LOOK.expense.icon,
      tone: ENTRY_LOOK.expense.tone,
      top: t("Money goes out"),
      name: t("Expense"),
    },
    {
      icon: Moon,
      tone: "bg-accent-soft text-accent-fg",
      top: t("At night"),
      name: t("Your profit"),
    },
  ];
  return (
    <Card tone="muted" className="gap-3 py-4" aria-labelledby="help-what">
      <div className="flex items-start justify-between gap-2">
        <h2 id="help-what" className="font-display text-xl leading-tight font-bold">
          {title}
        </h2>
        <ListenButton
          lang={lang}
          text={[title, body, ...tiles.map((tile) => `${tile.top}: ${tile.name}.`)].join(" ")}
        />
      </div>
      <p className="text-[15px]">{body}</p>
      <div className="grid grid-cols-3 gap-2">
        {tiles.map(({ icon: Icon, tone, top, name }) => (
          <div
            key={name}
            className="flex flex-col items-center gap-1.5 rounded-control bg-field p-2.5 text-center"
          >
            <span className={cn("flex size-11 items-center justify-center rounded-2xl", tone)}>
              <Icon size={22} aria-hidden />
            </span>
            <span className="text-[11px] text-muted">{top}</span>
            <span className="text-sm font-bold">{name}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

// ---------- 2. Every day ----------

type DayStep = {
  icon: LucideIcon;
  title: string;
  body: string;
  tries: Array<{ href: string; label: string }>;
};

function EveryDay({
  t,
  lang,
  salesAtClosing,
  time,
}: {
  t: Translate;
  lang: Lang;
  salesAtClosing: boolean;
  time: string;
}) {
  const steps: DayStep[] = [
    ...(salesAtClosing
      ? []
      : [
          {
            icon: Sunrise,
            title: t("Morning"),
            body: t("Open the app. Check that the cash in your drawer is right."),
            tries: [{ href: "/", label: t("Open Today") }],
          },
        ]),
    {
      icon: Plus,
      title: t("All day"),
      body: salesAtClosing
        ? t("When you spend money, press + and then Expense. Sales are written at night.")
        : t(
            "When a customer pays, press + and then Sale. When you spend money, press + and then Expense.",
          ),
      tries: [
        ...(salesAtClosing ? [] : [{ href: "/add/sale", label: t("Try: add a sale") }]),
        { href: "/add/expense", label: t("Try: add an expense") },
      ],
    },
    {
      icon: Moon,
      title: t("At night, {time}", { time }),
      body: salesAtClosing
        ? t(
            "Press Close day. Write today's cash and UPI sales. Count the drawer. The app shows today's profit.",
          )
        : t("Press Close day. Count the cash in the drawer. The app shows today's profit."),
      tries: [{ href: "/close/today", label: t("Close the day") }],
    },
  ];
  const title =
    steps.length === 2 ? t("Do these 2 things every day") : t("Do these 3 things every day");

  return (
    <Card className="gap-3" aria-labelledby="help-day">
      <div className="flex items-center justify-between gap-2">
        <h2 id="help-day" className="text-lg font-bold">
          {title}
        </h2>
        <ListenButton
          lang={lang}
          text={[title, ...steps.map((s, i) => `${i + 1}. ${s.title}. ${s.body}`)].join(" ")}
        />
      </div>
      <ol className="flex flex-col gap-3">
        {steps.map((step, i) => {
          const Icon = step.icon;
          return (
            <li key={step.title} className="flex flex-col gap-2 rounded-control bg-field p-3">
              <div className="flex items-start gap-3">
                <span className="relative flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent-fg">
                  <Icon size={22} aria-hidden />
                  <span className="absolute -top-1.5 -left-1.5 flex size-5 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-accent-ink">
                    {i + 1}
                  </span>
                </span>
                <span className="flex flex-col">
                  <span className="text-base font-bold">{step.title}</span>
                  <span className="text-sm">{step.body}</span>
                </span>
              </div>
              <div className="flex flex-wrap gap-2 pl-14">
                {step.tries.map((link) => (
                  <ButtonLink
                    key={link.href}
                    href={link.href}
                    variant="outline"
                    className="min-h-10 px-3 text-[13px]"
                  >
                    {link.label}
                  </ButtonLink>
                ))}
              </div>
            </li>
          );
        })}
      </ol>
      <p className="text-xs text-muted">
        {t("Trying is safe. To remove a test entry, press and hold it on Today.")}
      </p>
    </Card>
  );
}

// ---------- 3. Which button ----------

function WhichButton({
  t,
  lang,
  salesAtClosing,
}: {
  t: Translate;
  lang: Lang;
  salesAtClosing: boolean;
}) {
  const title = t("Which button do I press?");
  const intro = t("Find what happened. Tap it to open the right page.");
  const rows = SITUATIONS.map((s) => {
    const atClosing = s.type === "sale" && salesAtClosing;
    return {
      key: s.said,
      said: t(s.said),
      where: atClosing ? t("Enter sales when you close the day") : situationTarget(s, t),
      href: atClosing ? "/close/today" : situationHref(s),
      ...ENTRY_LOOK[s.type],
    };
  });
  return (
    <Card className="gap-2.5" aria-labelledby="help-which">
      <div className="flex items-center justify-between gap-2">
        <h2 id="help-which" className="text-lg font-bold">
          {title}
        </h2>
        <ListenButton
          lang={lang}
          text={[title, intro, ...rows.map((r) => `${r.said}: ${r.where}.`)].join(" ")}
        />
      </div>
      <p className="text-sm text-muted">{intro}</p>
      <ul className="flex flex-col gap-1.5">
        {rows.map(({ key, said, where, href, icon: Icon, tone }) => (
          <li key={key}>
            <Link
              href={href}
              className="flex min-h-16 press items-center gap-3 rounded-control bg-field px-3 py-2"
            >
              <span
                className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", tone)}
              >
                <Icon size={20} aria-hidden />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-sm font-semibold">{said}</span>
                <span className="text-xs font-bold text-accent-fg">{where}</span>
              </span>
              <ChevronRight size={18} aria-hidden className="shrink-0 text-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

// ---------- 4. Mistakes ----------

function Mistakes({ t }: { t: Translate }) {
  return (
    <Card className="gap-2" aria-labelledby="help-mistakes">
      <h2 id="help-mistakes" className="text-lg font-bold">
        {t("Made a mistake? No problem")}
      </h2>
      <p className="text-sm text-muted">{t("Everything can be fixed. Tap a question.")}</p>
      <div className="flex flex-col">
        {MISTAKES.map((m) => (
          <details key={m.q} className="group border-t border-line first:border-t-0">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 py-2 text-[15px] font-semibold [&::-webkit-details-marker]:hidden">
              {t(m.q)}
              <ChevronDown
                size={18}
                aria-hidden
                className="shrink-0 text-muted transition-transform group-open:rotate-180"
              />
            </summary>
            <div className="flex flex-col gap-2 pb-3">
              <p className="text-sm">{t(m.a)}</p>
              {m.href && m.go && (
                <Link
                  href={m.href}
                  className="self-start text-sm font-bold text-accent-fg underline"
                >
                  {t(m.go)}
                </Link>
              )}
            </div>
          </details>
        ))}
      </div>
    </Card>
  );
}

// ---------- 5. What you get ----------

function WhatYouGet({ t }: { t: Translate }) {
  const rows: Array<{ icon: LucideIcon; term: string; meaning: string }> = [
    {
      icon: House,
      term: t("Today"),
      meaning: t("Profit so far, and the cash that should be in the drawer."),
    },
    {
      icon: Moon,
      term: t("Each night"),
      meaning: t("Today's real profit, and whether the drawer cash matches."),
    },
    {
      icon: ChartColumn,
      term: t("Reports"),
      meaning: t("Your best days, where your money goes, and which items earn most."),
    },
    {
      icon: Target,
      term: t("Target"),
      meaning: t("How much more to sell this month for the profit you want."),
    },
  ];
  return (
    <Card className="gap-2.5" aria-labelledby="help-get">
      <h2 id="help-get" className="text-lg font-bold">
        {t("What the app tells you")}
      </h2>
      <ul className="flex flex-col gap-2.5">
        {rows.map(({ icon: Icon, term, meaning }) => (
          <li key={term} className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent-fg">
              <Icon size={18} aria-hidden />
            </span>
            <span className="flex flex-col">
              <span className="text-sm font-bold">{term}</span>
              <span className="text-sm text-muted">{meaning}</span>
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

// ---------- 6. More help (folded away) ----------

function MoreHelp({ t, salesMode }: { t: Translate; salesMode: SalesMode }) {
  const words: Array<[string, string]> = [
    [t("Profit"), t("Sales minus expenses, and the day's share of rent and salary.")],
    [
      t("Cash out"),
      t("Money you take for yourself. It is not an expense, so profit stays the same."),
    ],
    [t("Fixed costs"), t("Rent and monthly salaries. The app spreads them over each day.")],
    [
      t("Own pocket"),
      t("You paid for the shop with your own money. The app shows the stall owes you."),
    ],
  ];
  const example: Array<[string, number]> = [
    [t("Sales"), 42_000_00],
    [t("Expenses"), -23_500_00],
    [t("Rent and salary"), -5_250_00],
  ];
  return (
    <details className="group rounded-card glass-soft px-4">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between text-base font-bold [&::-webkit-details-marker]:hidden">
        {t("More help")}
        <ChevronDown
          size={18}
          aria-hidden
          className="text-muted transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="flex flex-col gap-4 pb-4">
        <section className="flex flex-col gap-1.5">
          <h3 className="text-sm font-bold">{t("How you enter sales")}</h3>
          <p className="text-sm">
            <span className="font-bold">{t(MODE_NAMES[salesMode])}</span>
            {" · "}
            {t(MODE_BODIES[salesMode])}
          </p>
          <Link href="/setup" className="self-start text-sm font-bold text-accent-fg underline">
            {t("Change it in Shop details")}
          </Link>
        </section>

        <section className="flex flex-col gap-1.5">
          <h3 className="text-sm font-bold">{t("Example: one week at a momo stall")}</h3>
          <p className="text-xs text-muted">
            {t("Made-up numbers. Yours show in Reports after a week of closing.")}
          </p>
          {example.map(([label, paise]) => (
            <div key={label} className="flex justify-between text-sm">
              <span>{label}</span>
              <span className="font-semibold">
                {paise < 0 ? `− ${formatRupees(-paise)}` : formatRupees(paise)}
              </span>
            </div>
          ))}
          <div className="flex justify-between border-t border-line pt-1.5 text-base font-bold">
            <span>{t("Profit")}</span>
            <span>{formatRupees(13_250_00)}</span>
          </div>
          <p className="text-xs text-muted">
            {t(
              "Best day: Sunday. Biggest cost: raw material. Paneer momos earn the most per plate.",
            )}
          </p>
        </section>

        <section className="flex flex-col gap-1.5">
          <h3 className="text-sm font-bold">{t("Words in the app")}</h3>
          <dl className="flex flex-col gap-2">
            {words.map(([term, meaning]) => (
              <div key={term}>
                <dt className="text-sm font-bold">{term}</dt>
                <dd className="text-xs text-muted">{meaning}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </details>
  );
}
