import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CookieConsent } from "@/components/legal/CookieConsent";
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
      <body>
        <a href="#main-content" className="skip-link">
          Skip to calculator
        </a>
        <Navbar />
        <main id="main-content" className="max-w-3xl mx-auto px-4 py-6">
          {children}
        </main>
        <Footer />
        <CookieConsent />
      </body>
    </html>
  );
}
