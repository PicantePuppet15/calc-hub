import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "CalcHub terms of use.",
};

export default function TermsPage() {
  return (
    <article className="prose prose-invert prose-sm max-w-none">
      <h1>Terms of Use</h1>
      <p><em>Last updated: 2026-03-14</em></p>

      <h2>Disclaimer</h2>
      <p>The calculators on CalcHub are provided for <strong>informational and educational purposes only</strong>. They are not a substitute for professional financial, medical, or legal advice. Results are estimates and should not be relied upon for critical decisions.</p>

      <h2>Accuracy</h2>
      <p>While we strive for accuracy, CalcHub makes no guarantees about the correctness of any calculation. Formulas and methods are documented on each calculator page. Always verify important calculations independently.</p>

      <h2>Use at Your Own Risk</h2>
      <p>By using CalcHub, you agree that you use the calculators at your own risk. CalcHub is not liable for any damages arising from the use of the site or its calculators.</p>
    </article>
  );
}
