import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "CalcHub privacy policy — how we handle your data.",
};

export default function PrivacyPage() {
  return (
    <article className="prose prose-invert prose-sm max-w-none">
      <h1>Privacy Policy</h1>
      <p><em>Last updated: 2026-03-14</em></p>

      <h2>What We Collect</h2>
      <p>CalcHub uses Google Analytics 4 to understand how visitors use the site. This collects anonymized usage data including pages visited, time on site, and device type. No personally identifiable information is collected through the calculators &mdash; all calculations run entirely in your browser.</p>

      <h2>Cookies &amp; Third-Party Services</h2>
      <p>We use cookies only after you provide consent via our cookie banner:</p>
      <ul>
        <li><strong>Google Analytics 4</strong> &mdash; anonymized usage analytics</li>
        <li><strong>Google AdSense</strong> &mdash; display advertising</li>
      </ul>
      <p>These services may set their own cookies. You can opt out at any time by clearing your browser data.</p>

      <h2>How to Opt Out</h2>
      <p>You can decline cookies when prompted by the consent banner. If you previously accepted, clear your browser&apos;s localStorage for this site to reset your preference.</p>

      <h2>Contact</h2>
      <p>Questions about this policy? Open an issue on our GitHub repository.</p>
    </article>
  );
}
