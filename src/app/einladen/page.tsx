"use client";

import { useState } from "react";
import { InviteInesButton } from "@/components/InviteInesButton";

const PREDEFINED_OPTIONS = [
  "bei mir übernachten",
  "ein Bier trinken",
  "zusammen essen",
  "im Homeoffice arbeiten",
  "einen Kaffee trinken",
  "spazieren gehen",
  "kuscheln",
  "ficken",
  "in eine Demo gehen",
  "Krokusse anschauen",
  "den Sonnenuntergang anschauen",
  "ausschlafen",
];

export default function EinladenPage() {
  const [selectedOption, setSelectedOption] = useState<string>("");
  const [customOption, setCustomOption] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [isCustom, setIsCustom] = useState(false);

  const generateInvitationMessage = () => {
    const activity = isCustom ? customOption : selectedOption;
    if (!activity) return "";

    let dateTimeText = "";
    if (selectedDate && selectedTime) {
      const date = new Date(selectedDate);
      const formattedDate = date.toLocaleDateString("de-DE", {
        weekday: "long",
        day: "numeric",
        month: "long",
      });
      dateTimeText = ` am ${formattedDate} um ${selectedTime} Uhr`;
    } else if (selectedDate) {
      const date = new Date(selectedDate);
      const formattedDate = date.toLocaleDateString("de-DE", {
        weekday: "long",
        day: "numeric",
        month: "long",
      });
      dateTimeText = ` am ${formattedDate}`;
    } else if (selectedTime) {
      dateTimeText = ` um ${selectedTime} Uhr`;
    }

    return `Es wäre mir eine außerordentliche Freude, wenn du mich zu ${activity}${dateTimeText} begleiten würdest. Ich würde mich sehr über deine geschätzte Gesellschaft freuen. `;
  };

  const invitationMessage = generateInvitationMessage();

  return (
    <div className="min-h-screen-dvh bg-gradient-to-br from-rose-50 via-pink-50 to-violet-100">
      <main className="container mx-auto px-4 pt-8 pb-28 max-w-2xl">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-800 mb-2">
            Inés einladen
          </h1>
          <p className="text-slate-600">
            Erstelle die perfekte Einladung für Inés ✨
          </p>
        </header>

        <div className="bg-white rounded-3xl p-8 shadow-xl border border-rose-200">
          {/* Activity Selection */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-slate-800 mb-4">
              Was möchtest du machen?
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              {PREDEFINED_OPTIONS.map((option) => (
                <button
                  key={option}
                  onClick={() => {
                    setSelectedOption(option);
                    setIsCustom(false);
                    setCustomOption("");
                  }}
                  className={`p-3 text-left rounded-xl border-2 transition-all duration-200 text-slate-700 ${
                    selectedOption === option && !isCustom
                      ? "border-rose-400 bg-gradient-to-r from-rose-50 to-violet-50 text-rose-800 shadow-md"
                      : "border-slate-200 hover:border-rose-300 hover:bg-rose-50 hover:shadow-sm"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>

            <div className="mt-4">
              <button
                onClick={() => {
                  setIsCustom(true);
                  setSelectedOption("");
                }}
                className={`w-full p-3 text-left rounded-xl border-2 transition-all duration-200 text-slate-700 ${
                  isCustom
                    ? "border-rose-400 bg-gradient-to-r from-rose-50 to-violet-50 shadow-md text-rose-800"
                    : "border-slate-200 hover:border-rose-300 hover:shadow-sm hover:bg-rose-50"
                }`}
              >
                Etwas anderes...
              </button>

              {isCustom && (
                <input
                  type="text"
                  value={customOption}
                  onChange={(e) => setCustomOption(e.target.value)}
                  placeholder="Gib deine eigene Aktivität ein"
                  className="w-full mt-3 p-3 border border-slate-300 rounded-xl focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-200/50 transition-all duration-200 text-slate-700 placeholder-slate-400"
                />
              )}
            </div>
          </div>

          {/* Date and Time Selection */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-slate-800 mb-4">
              Wann? (optional)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">
                  Datum
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full p-3 border border-slate-300 rounded-xl focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-200/50 transition-all duration-200 text-slate-700"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">
                  Uhrzeit
                </label>
                <input
                  type="time"
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="w-full p-3 border border-slate-300 rounded-xl focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-200/50 transition-all duration-200 text-slate-700"
                />
              </div>
            </div>
          </div>

          {/* Preview */}
          {invitationMessage && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-slate-800 mb-4">
                Deine Einladung:
              </h2>
              <div className="bg-gradient-to-r from-rose-100 to-violet-100 p-6 rounded-2xl border border-rose-200 shadow-lg">
                <p className="text-lg text-slate-800 font-medium">
                  {invitationMessage}
                </p>
              </div>
            </div>
          )}

          {/* Invite Button */}
          <div className="text-center">
            {invitationMessage ? (
              <InviteInesButton
                message={invitationMessage}
                shareTitle="Einladung für Inés"
                fancy
                className="bg-gradient-to-r from-rose-500 via-pink-500 to-violet-500 text-white px-8 py-4 rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 hover:from-rose-600 hover:via-pink-600 hover:to-violet-600"
              />
            ) : (
              <p className="text-slate-500 italic">
                Wähle eine Aktivität aus, um eine Einladung zu erstellen
              </p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
