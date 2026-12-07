"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/** True when Kramkiste is already running from the home screen. */
function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    // iOS Safari before display-mode support
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

const STEPS: { icon: string; text: React.ReactNode }[] = [
  {
    icon: "🧭",
    text: (
      <>
        Öffne diese Seite in <b>Safari</b> (nicht in WhatsApp oder Instagram).
      </>
    ),
  },
  {
    icon: "⬆️",
    text: (
      <>
        Tippe auf <b>„•••“</b> neben der Adressleiste und dann auf <b>„Teilen“</b>.
        <span className="block text-xs text-[#9a8767]">
          Bei älterem iOS direkt unten auf das Teilen-Symbol (Quadrat mit Pfeil nach oben).
        </span>
      </>
    ),
  },
  {
    icon: "➕",
    text: (
      <>
        Etwas nach unten scrollen und <b>„Zum Home-Bildschirm“</b> wählen.
      </>
    ),
  },
  {
    icon: "📦",
    text: (
      <>
        „Als Web-App öffnen“ eingeschaltet lassen, dann oben rechts auf <b>„Hinzufügen“</b>.
        Fertig – die Kramkiste wohnt jetzt auf deinem Home-Bildschirm!
      </>
    ),
  },
];

export function InstallInfo() {
  const [open, setOpen] = useState(false);
  const standalone = useSyncExternalStore(noopSubscribe, isStandalone, () => false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Already installed: nothing to explain.
  if (standalone) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Kramkiste auf dem iPhone installieren"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-[#d8c39a] bg-[#fdf6e6] text-base font-bold text-[#9a8767] transition hover:border-[#caad79] hover:bg-[#f7ecce] hover:text-[#5b4a36] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#caad79]/60"
      >
        i
      </button>

      <dialog
        ref={dialogRef}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          // click on the backdrop closes
          if (e.target === e.currentTarget) setOpen(false);
        }}
        className="m-auto w-[calc(100%-2.5rem)] max-w-sm rounded-3xl border-2 border-dashed border-[#d8c39a] bg-[#fdf6e6] p-0 text-[#5b4a36] shadow-[0_12px_32px_rgba(120,95,55,0.25)] backdrop:bg-[#5b4a36]/30 backdrop:backdrop-blur-sm"
      >
        <div className="flex flex-col gap-4 p-6">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/apple-touch-icon.png"
              alt=""
              width={56}
              height={56}
              className="h-14 w-14 rounded-[14px] shadow-md"
            />
            <div>
              <h2 className="text-lg font-extrabold leading-tight">Kramkiste als App</h2>
              <p className="text-sm text-[#9a8767]">So kommt sie auf deinen Home-Bildschirm.</p>
            </div>
          </div>

          <ol className="flex flex-col gap-3">
            {STEPS.map((step, i) => (
              <li key={i} className="flex gap-3 text-sm leading-snug">
                <span
                  aria-hidden
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f7ecce] text-base"
                >
                  {step.icon}
                </span>
                <span className="pt-1.5">{step.text}</span>
              </li>
            ))}
          </ol>

          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-1 rounded-2xl bg-[#5b4a36] px-4 py-3 text-sm font-semibold text-[#fdf6e6] transition hover:bg-[#4a3b2a]"
          >
            Alles klar 💛
          </button>
        </div>
      </dialog>
    </>
  );
}
