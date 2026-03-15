"use client";

import { useState, useEffect } from "react";

const CONSENT_KEY = "calchub-consent";

export function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem(CONSENT_KEY);
    if (!consent) setShow(true);
  }, []);

  const handleAccept = () => {
    localStorage.setItem(CONSENT_KEY, "accepted");
    setShow(false);
  };

  const handleDecline = () => {
    localStorage.setItem(CONSENT_KEY, "declined");
    setShow(false);
  };

  if (!show) return null;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 bg-bg-surface border-t border-border
        p-4 z-50"
      role="dialog"
      aria-label="Cookie consent"
    >
      <div className="max-w-3xl mx-auto flex flex-col sm:flex-row items-center gap-3">
        <p className="text-xs text-text-body flex-1">
          We use cookies for analytics and ads.{" "}
          <a href="/privacy" className="text-accent hover:text-accent-hover underline">
            Learn more
          </a>
        </p>
        <div className="flex gap-2">
          <button
            id="cookie-decline"
            onClick={handleDecline}
            className="px-3 py-1.5 rounded-input bg-bg-elevated border border-border
              text-xs text-text-secondary hover:text-text-body transition-colors"
          >
            Manage preferences
          </button>
          <button
            id="cookie-accept"
            onClick={handleAccept}
            className="px-3 py-1.5 rounded-input bg-accent text-white text-xs
              font-semibold hover:bg-accent-hover transition-colors"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
