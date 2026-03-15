import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { CookieConsent } from "./CookieConsent";

describe("CookieConsent", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("shows banner when no consent stored", () => {
    render(<CookieConsent />);
    expect(screen.getByRole("dialog", { name: "Cookie consent" })).toBeInTheDocument();
  });

  it("hides when already accepted", () => {
    localStorage.setItem("calchub-consent", "accepted");
    render(<CookieConsent />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("hides when already declined", () => {
    localStorage.setItem("calchub-consent", "declined");
    render(<CookieConsent />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it('saves "accepted" on Accept click', () => {
    render(<CookieConsent />);
    fireEvent.click(screen.getByText("Accept"));
    expect(localStorage.getItem("calchub-consent")).toBe("accepted");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it('saves "declined" on Manage preferences click', () => {
    render(<CookieConsent />);
    fireEvent.click(screen.getByText("Manage preferences"));
    expect(localStorage.getItem("calchub-consent")).toBe("declined");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
