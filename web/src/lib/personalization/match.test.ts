import { describe, expect, it } from "vitest";
import { findVariant, matchesAudience, personalizeText, type VisitorContext } from "./match";

const guest: VisitorContext = {
  signedIn: false,
  hasOrders: null,
  hasCartItems: false,
  returning: false,
  campaign: null,
  country: null,
  now: Date.parse("2026-06-15T00:00:00Z"),
};

describe("matchesAudience", () => {
  it("requires every filled rule", () => {
    const audience = { key: "a", signedIn: "yes", cart: "filled" };
    expect(matchesAudience(audience, { ...guest, signedIn: true })).toBe(false);
    expect(matchesAudience(audience, { ...guest, signedIn: true, hasCartItems: true })).toBe(true);
  });

  it("does not treat an unknown order history as having no orders", () => {
    expect(matchesAudience({ key: "a", orderHistory: "none" }, guest)).toBe(false);
  });

  it("checks campaign, country and date window", () => {
    expect(matchesAudience({ key: "a", campaign: "Launch" }, { ...guest, campaign: "launch" })).toBe(true);
    expect(matchesAudience({ key: "a", countries: ["FR"] }, guest)).toBe(false);
    expect(matchesAudience({ key: "a", startsAt: "2026-07-01T00:00:00Z" }, guest)).toBe(false);
    expect(matchesAudience({ key: "a", endsAt: "2026-07-01T00:00:00Z" }, guest)).toBe(true);
  });
});

describe("findVariant", () => {
  it("takes the first match in order", () => {
    const variants = [
      { id: 1, audience: { key: "in", signedIn: "yes" } },
      { id: 2, audience: { key: "out", signedIn: "no" } },
      { id: 3, audience: { key: "new", visitor: "new" } },
    ];
    expect(findVariant(variants, guest)?.id).toBe(2);
  });
});

describe("personalizeText", () => {
  it("fills or removes the name", () => {
    expect(personalizeText({ heading: "Welcome back, {firstName}." }, "Ada").heading).toBe("Welcome back, Ada.");
    expect(personalizeText({ heading: "Welcome back, {firstName}." }, null).heading).toBe("Welcome back.");
  });
});
