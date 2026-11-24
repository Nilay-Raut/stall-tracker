import { describe, expect, it } from "vitest";
import { noteSuggestsOtherEntry } from "./entryHints";

describe("noteSuggestsOtherEntry", () => {
  it("spots rent, money taken home and bank deposits", () => {
    expect(noteSuggestsOtherEntry("Shop rent")).toBe("fixed_paid");
    expect(noteSuggestsOtherEntry("dukan ka kiraya")).toBe("fixed_paid");
    expect(noteSuggestsOtherEntry("दुकान भाडे")).toBe("fixed_paid");
    expect(noteSuggestsOtherEntry("ghar ke liye")).toBe("cash_out");
    expect(noteSuggestsOtherEntry("घर खर्च")).toBe("cash_out");
    expect(noteSuggestsOtherEntry("Bank deposit")).toBe("deposit");
    expect(noteSuggestsOtherEntry("बँकेत जमा")).toBe("deposit");
  });

  it("leaves real expenses alone", () => {
    expect(noteSuggestsOtherEntry("")).toBeNull();
    expect(noteSuggestsOtherEntry("Ice")).toBeNull();
    expect(noteSuggestsOtherEntry("Repair of stove")).toBeNull();
    expect(noteSuggestsOtherEntry("Parent")).toBeNull(); // whole words only, not "rent" inside
  });

  it("reads an auto or tempo bhada as a fare, not rent", () => {
    expect(noteSuggestsOtherEntry("auto bhada")).toBeNull();
    expect(noteSuggestsOtherEntry("टेम्पो भाड़ा")).toBeNull();
  });

  it("reads ड़ the same however the keyboard types it", () => {
    expect(noteSuggestsOtherEntry("दुकान का भाड़ा")).toBe("fixed_paid"); // ड + dot
    expect(noteSuggestsOtherEntry("दुकान का भाड़ा")).toBe("fixed_paid"); // one letter
  });
});
