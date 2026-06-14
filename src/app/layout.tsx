import type { Metadata } from "next";
import "./globals.css";
import { FamilyProvider } from "./context/FamilyContext";

export const metadata: Metadata = {
  title: "Chateau Chappell",
  description: "Cook smarter with your ingredients — generate recipes tailored to your pantry and family preferences.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <FamilyProvider>{children}</FamilyProvider>
      </body>
    </html>
  );
}
