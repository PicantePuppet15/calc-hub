"use client";

import { useEffect, useRef, useState } from "react";

const CONSENT_KEY = "calchub-consent";

export function AdSlot() {
  const ref = useRef<HTMLDivElement>(null);
  const [hasConsent, setHasConsent] = useState(false);

  useEffect(() => {
    setHasConsent(localStorage.getItem(CONSENT_KEY) === "accepted");
  }, []);

  if (!hasConsent || !process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID) {
    return null;
  }

  return (
    <div
      ref={ref}
      className="my-6 min-h-[90px] flex items-center justify-center
        bg-bg-surface border border-border/50 rounded-card"
      aria-hidden="true"
    >
      <p className="text-xs text-text-dim">Advertisement</p>
      {/* AdSense ins tag will be injected here once approved */}
    </div>
  );
}
