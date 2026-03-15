import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CookieConsent } from "@/components/legal/CookieConsent";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to calculator
      </a>
      <Navbar />
      <main id="main-content" className="max-w-3xl mx-auto px-4 py-6">
        {children}
      </main>
      <Footer />
      <CookieConsent />
    </>
  );
}
