interface FAQ {
  question: string;
  answer: string;
}

interface FAQSectionProps {
  faqs: FAQ[];
}

export function FAQSection({ faqs }: FAQSectionProps) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="space-y-2">
        {faqs.map((faq, i) => (
          <details
            key={i}
            className="bg-bg-surface border border-border rounded-card group"
          >
            <summary className="px-3 py-2.5 text-sm font-semibold text-text-primary cursor-pointer list-none flex justify-between items-center">
              {faq.question}
              <span className="text-text-secondary group-open:rotate-180 transition-transform">
                ▼
              </span>
            </summary>
            <div className="px-3 pb-2.5 text-sm text-text-body leading-relaxed">
              {faq.answer}
            </div>
          </details>
        ))}
      </div>
    </>
  );
}
