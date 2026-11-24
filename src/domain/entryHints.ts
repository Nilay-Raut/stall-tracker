import type { EntryType } from "./entry";

/**
 * Words owners type in an "Other" expense note when the money was really something
 * else: rent, money taken home, a bank deposit. English, Hinglish, Hindi and Marathi.
 */
const WORDS: ReadonlyArray<{ type: Exclude<EntryType, "sale" | "expense">; words: string[] }> = [
  {
    type: "fixed_paid",
    words: ["rent", "kiraya", "kiraaya", "bhada", "bhaada", "किराया", "भाड़ा", "भाडा", "भाडे"],
  },
  {
    type: "cash_out",
    words: ["home", "ghar", "self", "personal", "khud", "family", "घर", "खुद", "स्वतः", "स्वतःसाठी"],
  },
  { type: "deposit", words: ["bank", "deposit", "jama", "बैंक", "बँक", "जमा"] },
];

// "Auto bhada" is a fare (Transport), not rent.
const FARE = ["auto", "rickshaw", "tempo", "taxi", "ऑटो", "रिक्शा", "रिक्षा", "टेम्पो"];

// NFC, so ड़ typed as one letter or as ड + dot compares the same.
const words = (note: string) =>
  note
    .normalize("NFC")
    .toLowerCase()
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter(Boolean);

/**
 * The entry an expense note sounds like it should have been, or null. A gentle
 * hint only: the owner can still save it as an expense.
 */
export function noteSuggestsOtherEntry(note: string): EntryType | null {
  const said = words(note);
  if (said.length === 0) return null;
  for (const { type, words: list } of WORDS) {
    if (type === "fixed_paid" && said.some((w) => FARE.includes(w))) continue;
    if (said.some((w) => list.some((word) => word.normalize("NFC") === w))) return type;
  }
  return null;
}
