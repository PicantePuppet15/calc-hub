"use client";

import { useState } from "react";
import Link from "next/link";

const categories = [
  { name: "Finance", href: "/finance" },
  { name: "Health", href: "/health" },
  { name: "Math", href: "/math" },
  { name: "Date", href: "/date" },
  { name: "Lifestyle", href: "/lifestyle" },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="border-b border-border" aria-label="Main navigation">
      <div className="max-w-3xl mx-auto px-4 py-3 flex justify-between items-center">
        <Link
          href="/"
          className="text-text-primary font-bold text-lg hover:text-accent transition-colors"
        >
          CalcHub
        </Link>

        {/* Desktop nav */}
        <div className="hidden sm:flex gap-4 text-xs text-text-secondary items-center">
          {categories.map((cat) => (
            <Link
              key={cat.href}
              href={cat.href}
              className="hover:text-text-body transition-colors"
            >
              {cat.name}
            </Link>
          ))}
          <Link
            href="/tools"
            id="search-link"
            className="bg-bg-elevated border border-border rounded-input px-2 py-1
              text-text-secondary hover:text-text-body transition-colors"
          >
            Search
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          id="mobile-menu-toggle"
          type="button"
          className="sm:hidden text-text-secondary hover:text-text-body p-1"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? "\u2715" : "\u2630"}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="sm:hidden border-t border-border px-4 py-3 space-y-2">
          {categories.map((cat) => (
            <Link
              key={cat.href}
              href={cat.href}
              onClick={() => setMenuOpen(false)}
              className="block text-sm text-text-secondary hover:text-text-body transition-colors"
            >
              {cat.name}
            </Link>
          ))}
          <Link
            href="/tools"
            onClick={() => setMenuOpen(false)}
            className="block text-sm text-accent hover:text-accent-hover transition-colors"
          >
            Search all calculators
          </Link>
        </div>
      )}
    </nav>
  );
}
