import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "CalcHub — Every calculator you'll ever need",
    template: "%s | CalcHub",
  },
  description:
    "Fast, free online calculators for finance, health, math, and more. No sign-up required.",
  metadataBase: new URL("https://calchub.io"),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}
