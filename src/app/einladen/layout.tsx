import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Inés einladen",
  description: "Erstelle die perfekte Einladung für Inés.",
};

export default function EinladenLayout({ children }: { children: React.ReactNode }) {
  return children;
}
