"use client";

import { Square, Volume2 } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useT } from "@/i18n/client";
import type { Lang } from "@/lib/dates";

// Phones read Indian languages best with an Indian voice. Marathi falls back to a
// Hindi voice (same script) when the phone has no Marathi one.
const VOICE_LANGS: Record<Lang, string[]> = {
  en: ["en-IN", "en"],
  hi: ["hi-IN", "hi"],
  mr: ["mr-IN", "mr", "hi-IN", "hi"],
};

const canSpeak = () => typeof speechSynthesis !== "undefined";

function subscribeVoices(onChange: () => void) {
  if (!canSpeak()) return () => {};
  speechSynthesis.addEventListener("voiceschanged", onChange);
  return () => speechSynthesis.removeEventListener("voiceschanged", onChange);
}

function pickVoice(lang: Lang): SpeechSynthesisVoice | null {
  if (!canSpeak()) return null;
  const voices = speechSynthesis.getVoices();
  for (const want of VOICE_LANGS[lang]) {
    const found = voices.find((v) =>
      v.lang.replace("_", "-").toLowerCase().startsWith(want.toLowerCase()),
    );
    if (found) return found;
  }
  return null;
}

/**
 * "Listen" reads a part of the help aloud, for owners who find reading hard.
 * Hidden when the phone has no voice for the language.
 */
export function ListenButton({ text, lang }: { text: string; lang: Lang }) {
  const t = useT();
  // A string, not the voice object: the phone may hand out new objects on each read.
  const voiceId = useSyncExternalStore(
    subscribeVoices,
    () => pickVoice(lang)?.voiceURI ?? "",
    () => "",
  );
  const [speaking, setSpeaking] = useState(false);

  // Leaving the page stops the reading.
  useEffect(
    () => () => {
      if (canSpeak()) speechSynthesis.cancel();
    },
    [],
  );

  if (!voiceId) return null;

  const toggle = () => {
    speechSynthesis.cancel();
    if (speaking) return setSpeaking(false);
    const voice = pickVoice(lang);
    if (!voice) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = 0.9; // a little slower than normal
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    speechSynthesis.speak(utterance);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={speaking}
      className="flex min-h-10 shrink-0 press items-center gap-1.5 rounded-full bg-accent px-3 text-[13px] font-bold text-accent-ink"
    >
      {speaking ? <Square size={14} aria-hidden /> : <Volume2 size={16} aria-hidden />}
      {speaking ? t("Stop") : t("Listen")}
    </button>
  );
}
