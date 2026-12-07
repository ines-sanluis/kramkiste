"use client";

import { useState, useSyncExternalStore } from "react";
import { InviteInesButton } from "@/components/InviteInesButton";
import { todayInMunich } from "@/lib/munichDate";

/**
 * Each activity carries the phrase that slots into the invitation
 * ("…, wenn du <when> <phrase> würdest" / "Willst du <when> <phrase>?"),
 * so every option reads as correct German in every tone.
 */
type Activity = { label: string; emoji: string; phrase: string };

const ACTIVITIES: Activity[] = [
  { label: "bei mir übernachten", emoji: "🛏️", phrase: "bei mir übernachten" },
  { label: "ein Bier trinken", emoji: "🍺", phrase: "mit mir ein Bier trinken" },
  { label: "zusammen essen", emoji: "🍝", phrase: "mit mir essen" },
  { label: "Homeoffice", emoji: "💻", phrase: "mit mir im Homeoffice arbeiten" },
  { label: "einen Kaffee trinken", emoji: "☕", phrase: "mit mir einen Kaffee trinken" },
  { label: "spazieren gehen", emoji: "🚶‍♀️", phrase: "mit mir spazieren gehen" },
  { label: "kuscheln", emoji: "🫂", phrase: "mit mir kuscheln" },
  { label: "ficken", emoji: "🔥", phrase: "mit mir ficken" },
  { label: "auf eine Demo gehen", emoji: "✊", phrase: "mit mir auf eine Demo gehen" },
  { label: "Krokusse anschauen", emoji: "🌷", phrase: "mit mir Krokusse anschauen" },
  { label: "Sonnen\u00ADuntergang", emoji: "🌅", phrase: "mit mir den Sonnenuntergang anschauen" },
  { label: "ausschlafen", emoji: "😴", phrase: "mit mir ausschlafen" },
];

type Tone = "formal" | "sweet" | "cheeky";

const TONES: { id: Tone; label: string }[] = [
  { id: "formal", label: "🎩 Förmlich" },
  { id: "sweet", label: "🥺 Süß" },
  { id: "cheeky", label: "😏 Frech" },
];

const TIME_PRESETS = ["12:00", "15:00", "19:00", "21:00"];

/** "YYYY-MM-DD" → local Date at noon (avoids UTC off-by-one). */
function parseDay(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
}

function toDay(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function addDays(day: string, n: number) {
  const date = parseDay(day);
  date.setDate(date.getDate() + n);
  return toDay(date);
}

function nextSaturday(day: string) {
  const dow = parseDay(day).getDay(); // 0 = Sunday
  return addDays(day, (6 - dow + 7) % 7 || 7);
}

/** "19:00" → "19 Uhr", "19:30" → "19:30 Uhr" */
function formatTime(time: string) {
  const [h, m] = time.split(":");
  return m === "00" ? `${Number(h)} Uhr` : `${Number(h)}:${m} Uhr`;
}

function formatWhen(date: string, time: string, today: string) {
  let dayText = "";
  if (date === today) dayText = "heute";
  else if (date === addDays(today, 1)) dayText = "morgen";
  else if (date) {
    const formatted = parseDay(date).toLocaleDateString("de-DE", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }); // "Freitag, 12. Dezember"
    const [weekday, rest] = formatted.split(", ");
    dayText = `am ${weekday}, den ${rest}`;
    if (time) dayText += ",";
  }
  const timeText = time ? `um ${formatTime(time)}` : "";
  return [dayText, timeText].filter(Boolean).join(" ");
}

function buildMessage(tone: Tone, phrase: string, when: string) {
  const core = [when, phrase].filter(Boolean).join(" ");
  switch (tone) {
    case "formal":
      return `Es wäre mir eine außerordentliche Freude, wenn du ${core} würdest. Ich würde mich sehr über deine geschätzte Gesellschaft freuen. 🎩`;
    case "sweet":
      return `Willst du ${core}? 🥺💕`;
    case "cheeky":
      return `Wichtige Frage: Würdest du ${core}?\n☐ Ja\n☐ Auf jeden Fall 😏`;
  }
}

const noopSubscribe = () => () => {};

const chip = (active: boolean) =>
  `rounded-full border-2 px-3 py-1.5 text-sm transition-all duration-200 ${
    active
      ? "border-rose-400 bg-rose-100 text-rose-800 shadow-sm"
      : "border-slate-200 bg-white text-slate-600 hover:border-rose-300 hover:bg-rose-50"
  }`;

export default function EinladenPage() {
  const [selected, setSelected] = useState<string | null>(null); // label, or "custom"
  const [customPhrase, setCustomPhrase] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [tone, setTone] = useState<Tone>("formal");

  // Page is prerendered, so read "today" on the client only ("" on the server).
  const today = useSyncExternalStore(noopSubscribe, () => todayInMunich(), () => "");

  const phrase =
    selected === "custom"
      ? customPhrase.trim()
      : ACTIVITIES.find((a) => a.label === selected)?.phrase ?? "";

  const message = phrase ? buildMessage(tone, phrase, formatWhen(date, time, today)) : "";

  const pickRandom = () => {
    const pool = ACTIVITIES.filter((a) => a.label !== selected);
    setSelected(pool[Math.floor(Math.random() * pool.length)].label);
  };

  const reset = () => {
    setSelected(null);
    setCustomPhrase("");
    setDate("");
    setTime("");
  };

  const datePresets = today
    ? [
        { label: "Heute", value: today },
        { label: "Morgen", value: addDays(today, 1) },
        { label: "Samstag", value: nextSaturday(today) },
      ]
    : [];

  return (
    <div className="min-h-screen-dvh bg-gradient-to-br from-rose-50 via-pink-50 to-violet-100 text-slate-800">
      <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-5 pb-28 pt-10">
        <header className="text-center">
          <h1 className="text-3xl font-bold">Inés einladen 💌</h1>
          <p className="mt-1 text-slate-600">Erstelle die perfekte Einladung für Inés ✨</p>
        </header>

        {/* Activity */}
        <section className="rounded-3xl border border-rose-200 bg-white/90 p-5 shadow-lg">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Was möchtest du machen?</h2>
            <button
              type="button"
              onClick={pickRandom}
              className="shrink-0 whitespace-nowrap rounded-full px-2 py-1 text-sm text-rose-600 hover:bg-rose-50"
            >
              🎲 Zufall
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {ACTIVITIES.map((a) => {
              const active = selected === a.label;
              return (
                <button
                  key={a.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelected(a.label)}
                  className={`flex min-w-0 items-center gap-2 rounded-xl border-2 p-2.5 text-left text-sm transition-all duration-200 ${
                    active
                      ? "border-rose-400 bg-gradient-to-r from-rose-50 to-violet-50 text-rose-800 shadow-md"
                      : "border-slate-200 text-slate-700 hover:border-rose-300 hover:bg-rose-50"
                  }`}
                >
                  <span className="text-lg" aria-hidden>
                    {a.emoji}
                  </span>
                  <span className="min-w-0 break-words hyphens-auto leading-snug">{a.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-pressed={selected === "custom"}
            onClick={() => setSelected("custom")}
            className={`mt-2 w-full rounded-xl border-2 p-2.5 text-left text-sm transition-all duration-200 ${
              selected === "custom"
                ? "border-rose-400 bg-gradient-to-r from-rose-50 to-violet-50 text-rose-800 shadow-md"
                : "border-slate-200 text-slate-700 hover:border-rose-300 hover:bg-rose-50"
            }`}
          >
            ✏️ Etwas anderes…
          </button>

          {selected === "custom" && (
            <div className="mt-3">
              <input
                type="text"
                autoFocus
                value={customPhrase}
                onChange={(e) => setCustomPhrase(e.target.value)}
                placeholder="z. B. mit mir Pizza backen"
                className="w-full rounded-xl border border-slate-300 p-3 text-slate-700 placeholder-slate-400 transition-all focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-200/50"
              />
              <p className="mt-1 text-xs text-slate-500">
                So schreiben, dass es nach „Willst du …“ passt.
              </p>
            </div>
          )}
        </section>

        {/* When */}
        <section className="rounded-3xl border border-rose-200 bg-white/90 p-5 shadow-lg">
          <h2 className="mb-3 text-lg font-semibold">
            Wann? <span className="text-sm font-normal text-slate-500">(optional)</span>
          </h2>

          <div className="flex flex-wrap gap-2">
            {datePresets.map((p) => (
              <button
                key={p.label}
                type="button"
                aria-pressed={date === p.value}
                onClick={() => setDate(date === p.value ? "" : p.value)}
                className={chip(date === p.value)}
              >
                {p.label}
              </button>
            ))}
            <input
              type="date"
              aria-label="Datum"
              min={today || undefined}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="rounded-full border-2 border-slate-200 px-3 py-1 text-sm text-slate-600 focus:border-rose-400 focus:outline-none"
            />
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {TIME_PRESETS.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={time === t}
                onClick={() => setTime(time === t ? "" : t)}
                className={chip(time === t)}
              >
                {formatTime(t)}
              </button>
            ))}
            <input
              type="time"
              aria-label="Uhrzeit"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="rounded-full border-2 border-slate-200 px-3 py-1 text-sm text-slate-600 focus:border-rose-400 focus:outline-none"
            />
          </div>
        </section>

        {/* Tone + preview */}
        <section className="rounded-3xl border border-rose-200 bg-white/90 p-5 shadow-lg">
          <h2 className="mb-3 text-lg font-semibold">Wie soll es klingen?</h2>
          <div className="flex flex-wrap gap-2">
            {TONES.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={tone === t.id}
                onClick={() => setTone(t.id)}
                className={chip(tone === t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="mt-4 rounded-2xl border border-rose-200 bg-gradient-to-r from-rose-100 to-violet-100 p-5 shadow-inner">
            {message ? (
              <p className="whitespace-pre-line text-lg font-medium" aria-live="polite">
                {message}
              </p>
            ) : (
              <p className="italic text-slate-500">
                Wähle eine Aktivität aus, um eine Einladung zu erstellen.
              </p>
            )}
          </div>

          <div className="mt-5 flex flex-col items-center gap-2">
            {message && (
              <InviteInesButton
                message={message}
                shareTitle="Einladung für Inés"
                fancy
                className="rounded-2xl bg-gradient-to-r from-rose-500 via-pink-500 to-violet-500 px-8 py-4 font-semibold text-white shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl"
              />
            )}
            {(selected || date || time) && (
              <button
                type="button"
                onClick={reset}
                className="text-xs text-slate-500 underline-offset-2 hover:underline"
              >
                Neu anfangen
              </button>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
