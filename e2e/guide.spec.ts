import { type Page, expect, test } from "@playwright/test";
import { randomPhone, registerUser } from "./helpers";
import { addSale, newShop } from "./shop";

// Help for new owners: "Not sure which one?" in the + sheet, the day guide, and setup's two questions.

const guide = (page: Page) => page.getByRole("region", { name: "Your day in the app" });

async function openHelp(page: Page) {
  await page.getByRole("button", { name: "Add an entry" }).click();
  await page.getByRole("button", { name: "Not sure which one?" }).click();
  await expect(page.getByRole("heading", { name: "What happened?" })).toBeVisible();
}

test("'Not sure which one?' opens the right entry with its details filled in", async ({ page }) => {
  await newShop(page);

  await openHelp(page);
  await page.getByRole("link", { name: /I bought a gas cylinder/ }).click();
  await expect(page).toHaveURL(/\/add\/expense\?category=gas$/);
  await expect(
    page.getByRole("radiogroup", { name: "Category" }).getByRole("radio", { name: "Gas" }),
  ).toHaveAttribute("aria-checked", "true");

  await page.goto("/");
  await openHelp(page);
  await page.getByRole("link", { name: /I paid for the shop from my own money/ }).click();
  await expect(
    page.getByRole("radiogroup", { name: "Paid from" }).getByRole("radio", { name: "Own pocket" }),
  ).toHaveAttribute("aria-checked", "true");
  await page.getByLabel("Amount").fill("300");
  await page.getByRole("button", { name: "Save expense" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("link").filter({ hasText: "Paid from own pocket" })).toContainText(
    "₹300",
  );

  // Taking money home is a cash out, not an expense.
  await openHelp(page);
  await page.getByRole("link", { name: /I took money home for myself/ }).click();
  await expect(page).toHaveURL(/\/add\/cash-out$/);
});

test("a Totals only shop is told to enter sales at closing", async ({ page }) => {
  await newShop(page, { totalsOnly: true });
  await openHelp(page);
  await expect(
    page
      .getByRole("link", { name: /A customer paid me/ })
      .getByText("Enter sales when you close the day"),
  ).toBeVisible();
  await expect(guide(page)).toContainText("During the day: tap + for every expense");
});

test("the day guide ticks off steps, hides, and comes back from Settings", async ({ page }) => {
  await newShop(page);
  await expect(guide(page)).toBeVisible();
  await expect(guide(page).getByText("(done)")).toHaveCount(0);

  await addSale(page, 200, "Cash");
  // The first sale ticks off the morning and during-the-day steps; closing is still to do.
  await expect(guide(page).getByText("(done)")).toHaveCount(2);
  await expect(guide(page).getByRole("link", { name: /close the day/ })).toBeVisible();

  await guide(page).getByRole("button", { name: "Hide the day guide" }).click();
  await expect(guide(page)).toHaveCount(0);
  await page.reload();
  await expect(page.getByText("All entries saved")).toBeVisible();
  await expect(guide(page)).toHaveCount(0);

  await page.goto("/settings");
  const toggle = page.getByRole("switch", { name: "Day guide" });
  await expect(toggle).toHaveAttribute("aria-checked", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-checked", "true");
  await page.goto("/");
  await expect(guide(page)).toBeVisible();
});

test("setup's two questions pick the sales mode", async ({ page }) => {
  await registerUser(page, randomPhone());
  await page.getByLabel("Shop name").fill("Chai Point");
  const mode = (name: RegExp) => page.getByRole("radio", { name });

  // Before any answer, the usual choice is marked.
  await expect(mode(/^Totals \+ item count/)).toBeChecked();
  await expect(page.getByText("Most popular")).toBeVisible();

  const tapEachSale = page.getByRole("radiogroup", {
    name: "Can you tap the phone for every sale, even at busy times?",
  });
  await tapEachSale.getByRole("radio", { name: "No" }).click();
  await expect(page.getByText("We picked “Totals only” for you below.")).toBeVisible();
  await expect(mode(/^Totals only/)).toBeChecked();

  await tapEachSale.getByRole("radio", { name: "Yes" }).click();
  await page
    .getByRole("radiogroup", { name: "Do you want a bill with items for every customer?" })
    .getByRole("radio", { name: "Yes" })
    .click();
  await expect(mode(/^Bill each sale/)).toBeChecked();
  await expect(mode(/^Bill each sale/)).toHaveAccessibleName(/Recommended for you/);

  await page.getByRole("button", { name: "Save and start" }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/setup");
  await expect(mode(/^Bill each sale/)).toBeChecked();
});

test("the expense form points rent, money for home and a monthly salary elsewhere", async ({
  page,
}) => {
  await newShop(page); // has a fixed cost, so "Pay rent or salary" is set up
  await page.goto("/add/expense");
  const category = page.getByRole("radiogroup", { name: "Category" });

  await category.getByRole("radio", { name: "Other" }).click();
  await page.getByLabel("What was it for? (optional)").fill("ghar ke liye");
  await expect(
    page.getByText("Money for home is not a shop cost. Saving it here makes profit look lower."),
  ).toBeVisible();
  await page.getByLabel("What was it for? (optional)").fill("shop rent");
  await expect(page.getByText(/^Monthly rent\?/)).toBeVisible();

  await category.getByRole("radio", { name: "Salary" }).click();
  await expect(page.getByText("Only daily wages here. Paying a monthly salary?")).toBeVisible();
  await page.getByRole("link", { name: "Use “Pay rent or salary”" }).click();
  await expect(page).toHaveURL(/\/add\/fixed-cost$/);
});

test("closing the first day explains a cash gap and starts the first week", async ({ page }) => {
  await newShop(page, { openingCash: 1000 });
  await addSale(page, 500, "Cash");
  await expect(page.getByText("All entries saved")).toBeVisible();

  await page.getByRole("link", { name: "Close day" }).click();
  await page.getByLabel("1. Cash in drawer now").fill("1400"); // ₹100 less than recorded
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "₹100 less cash than you recorded" })
      .filter({ visible: true }),
  ).toContainText("Maybe an expense or cash taken home was not added");
  await page.getByLabel("2. UPI total").fill("0");
  await page.getByRole("button", { name: "Close day and see summary" }).click();

  const card = page.getByRole("region", { name: "Your first day is closed!" });
  await expect(card).toBeVisible();
  await expect(card.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "14"); // 1 of 7
});

test("How to use walks a first-time owner through the app", async ({ page }) => {
  await newShop(page);
  await guide(page).getByRole("link", { name: "How to use the app" }).click();
  await expect(page.getByRole("heading", { name: "How to use", exact: true })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "This app is your stall's notebook" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Do these 3 things every day" })).toBeVisible();

  // A worry, answered when tapped.
  const answer = page.getByText("Tap the entry on Today. Change the amount. Press Save.");
  await expect(answer).toBeHidden();
  await page.getByText("I typed the wrong amount").click();
  await expect(answer).toBeVisible();

  // The example week is folded away under More help.
  await page.getByText("More help").click();
  await expect(page.getByText("Example: one week at a momo stall")).toBeVisible();

  // "Try it" opens the real screen.
  await page.getByRole("link", { name: "Try: add an expense" }).click();
  await expect(page).toHaveURL(/\/add\/expense$/);

  await page.goto("/settings");
  await page.getByRole("link", { name: /How to use the app/ }).click();
  await page.getByRole("link", { name: /I took money home for myself/ }).click();
  await expect(page).toHaveURL(/\/add\/cash-out$/);
});

test("How to use for a Totals only shop has 2 daily steps and no sale button", async ({ page }) => {
  await newShop(page, { totalsOnly: true });
  await page.goto("/settings/help");
  await expect(page.getByRole("heading", { name: "Do these 2 things every day" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Try: add a sale" })).toHaveCount(0);
});
