import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tavern Lens — Gno Realm Due-Diligence Board",
  description: "A community due-diligence board for Gno.land realms. Register a realm, review it 1-5, and see what the tavern thinks. Built for the Gnome Tavern Hackathon.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
