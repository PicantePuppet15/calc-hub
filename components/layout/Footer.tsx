import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border mt-12">
      <div className="max-w-3xl mx-auto px-4 py-6 text-center text-xs text-text-secondary">
        <div className="flex justify-center gap-4 mb-2">
          <Link href="/privacy" className="hover:text-text-body transition-colors">
            Privacy Policy
          </Link>
          <Link href="/terms" className="hover:text-text-body transition-colors">
            Terms of Use
          </Link>
          <Link href="/tools" className="hover:text-text-body transition-colors">
            All Calculators
          </Link>
        </div>
        <p>&copy; {new Date().getFullYear()} CalcHub &mdash; Free online calculators</p>
      </div>
    </footer>
  );
}
