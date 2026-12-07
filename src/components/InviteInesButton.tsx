"use client";

import { useCallback } from "react";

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
  const onClick = useCallback(async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: message,
        });
      } catch {
        // user cancelled or share failed; do nothing
      }
      return;
    }

    // Fallback: show the text so it can be selected / shared manually
    // eslint-disable-next-line no-alert
    alert(message);
  }, [message, shareTitle]);

  if (!fancy) {
    return (
      <button type="button" onClick={onClick} className={className}>
        Inés einladen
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
        <span>Inés einladen</span>
        <span className="text-xl group-hover:animate-bounce">💌</span>
      </span>
      <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </button>
  );
}
