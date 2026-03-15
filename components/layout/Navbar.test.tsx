import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

vi.mock("next/link", () => ({
  default: ({ children, href, ...props }: any) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

import { Navbar } from "./Navbar";

describe("Navbar", () => {
  it("renders brand link to /", () => {
    render(<Navbar />);
    const brand = screen.getByText("CalcHub");
    expect(brand.closest("a")).toHaveAttribute("href", "/");
  });

  it("renders all 5 category links", () => {
    render(<Navbar />);
    for (const name of ["Finance", "Health", "Math", "Date", "Lifestyle"]) {
      expect(screen.getAllByText(name).length).toBeGreaterThanOrEqual(1);
    }
  });

  it("toggles mobile menu via aria-expanded", () => {
    render(<Navbar />);
    const toggle = screen.getByLabelText("Toggle navigation menu");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("has search link", () => {
    render(<Navbar />);
    const searchLink = screen.getByText("Search");
    expect(searchLink.closest("a")).toHaveAttribute("href", "/tools");
  });
});
