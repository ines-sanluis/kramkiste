import type { Metadata, Viewport } from "next";
import "./globals.css";
import { BottomTabBar } from "@/components/BottomTabBar";

export const metadata: Metadata = {
  title: "Kramkiste",
  description: "Eine kleine Kramkiste voller Seiten, mit Liebe für dich gemacht.",
  applicationName: "Kramkiste",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    // iPhone home screen: square, no transparency (iOS fills transparent parts with black)
    apple: { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
  },
  // Lets "Zum Home-Bildschirm" open Kramkiste full-screen, like an app.
  appleWebApp: { capable: true, title: "Kramkiste", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#fdf8ea",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de">
      <body className="antialiased">
        {children}
        <BottomTabBar />
      </body>
    </html>
  );
}
