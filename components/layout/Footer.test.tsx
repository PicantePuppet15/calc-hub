import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("next/link", () => ({
  default: ({ children, href, ...props }: any) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

import { Footer } from "./Footer";

describe("Footer", () => {
  it("renders privacy and terms links", () => {
    render(<Footer />);
    expect(screen.getByText("Privacy Policy")).toBeInTheDocument();
    expect(screen.getByText("Terms of Use")).toBeInTheDocument();
  });

  it("links have correct hrefs", () => {
    render(<Footer />);
    expect(screen.getByText("Privacy Policy").closest("a")).toHaveAttribute("href", "/privacy");
    expect(screen.getByText("Terms of Use").closest("a")).toHaveAttribute("href", "/terms");
  });

  it("renders copyright text", () => {
    render(<Footer />);
    const year = new Date().getFullYear();
    expect(screen.getByText(new RegExp(`${year}.*CalcHub`))).toBeInTheDocument();
  });
});
