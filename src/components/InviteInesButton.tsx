"use client";

import { useCallback, useState } from "react";

export function InviteInesButton({
  message,
  className = "",
  shareTitle = "Einladung zum Sonnenuntergang",
  fancy = false,
}: {
  message: string;
  className?: string;
  /** Title passed to the native share sheet. */
  shareTitle?: string;
  /** Playful variant with 💌 and a hover shine (used by /einladen). */
  fancy?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const onClick = useCallback(async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: shareTitle, text: message });
      } catch {
        // user cancelled or share failed; do nothing
      }
      return;
    }

    // No share sheet (e.g. desktop): copy the text instead.
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert(message);
    }
  }, [message, shareTitle]);

  const label = copied ? "Kopiert ✓" : "Inés einladen";

  if (!fancy) {
    return (
      <button type="button" onClick={onClick} className={className}>
        {label}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`${className} relative overflow-hidden group active:scale-95 transition-transform duration-150`}
    >
      <span className="relative z-10 flex items-center justify-center gap-2">
        <span>{label}</span>
        {!copied && <span className="text-xl group-hover:animate-bounce">💌</span>}
      </span>
      <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </button>
  );
}
