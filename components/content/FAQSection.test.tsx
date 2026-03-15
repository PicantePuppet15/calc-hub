import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { FAQSection } from "./FAQSection";

const faqs = [
  { question: "What is CalcHub?", answer: "A calculator site." },
  { question: "Is it free?", answer: "Yes, completely free." },
];

describe("FAQSection", () => {
  it("renders all questions", () => {
    render(<FAQSection faqs={faqs} />);
    expect(screen.getByText("What is CalcHub?")).toBeInTheDocument();
    expect(screen.getByText("Is it free?")).toBeInTheDocument();
  });

  it("renders answers", () => {
    render(<FAQSection faqs={faqs} />);
    expect(screen.getByText("A calculator site.")).toBeInTheDocument();
    expect(screen.getByText("Yes, completely free.")).toBeInTheDocument();
  });

  it("injects JSON-LD script tag with FAQPage schema", () => {
    const { container } = render(<FAQSection faqs={faqs} />);
    const script = container.querySelector('script[type="application/ld+json"]');
    expect(script).toBeInTheDocument();
    const json = JSON.parse(script!.textContent!);
    expect(json["@type"]).toBe("FAQPage");
    expect(json.mainEntity).toHaveLength(2);
    expect(json.mainEntity[0]["@type"]).toBe("Question");
  });

  it("handles empty FAQ list", () => {
    const { container } = render(<FAQSection faqs={[]} />);
    const script = container.querySelector('script[type="application/ld+json"]');
    expect(script).toBeInTheDocument();
    const json = JSON.parse(script!.textContent!);
    expect(json.mainEntity).toHaveLength(0);
  });
});
