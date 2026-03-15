import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { AdSlot } from "./AdSlot";

describe("AdSlot", () => {
  const originalEnv = process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID;

  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    if (originalEnv !== undefined) {
      process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID = originalEnv;
    } else {
      delete process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID;
    }
  });

  it("renders when consent accepted and publisher ID set", () => {
    localStorage.setItem("calchub-consent", "accepted");
    process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID = "pub-123";
    render(<AdSlot />);
    expect(screen.getByText("Advertisement")).toBeInTheDocument();
  });

  it("renders nothing without consent", () => {
    process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID = "pub-123";
    const { container } = render(<AdSlot />);
    expect(container.innerHTML).toBe("");
  });

  it("renders nothing when declined", () => {
    localStorage.setItem("calchub-consent", "declined");
    process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID = "pub-123";
    const { container } = render(<AdSlot />);
    expect(container.innerHTML).toBe("");
  });

  it("renders nothing without publisher ID", () => {
    localStorage.setItem("calchub-consent", "accepted");
    delete process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID;
    const { container } = render(<AdSlot />);
    expect(container.innerHTML).toBe("");
  });

  it("has aria-hidden", () => {
    localStorage.setItem("calchub-consent", "accepted");
    process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID = "pub-123";
    render(<AdSlot />);
    expect(screen.getByText("Advertisement").closest("div")).toHaveAttribute("aria-hidden", "true");
  });
});
