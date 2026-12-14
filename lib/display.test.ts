import { describe, expect, it } from "vitest";
import { formatMoney } from "./format";
import { urgencyBarPercent, urgencyLabel, urgencyLevel } from "./urgency";

describe("formatMoney", () => {
  it("renders integer cents in the given currency", () => {
    expect(formatMoney(10000, "USD")).toBe("$100.00");
    expect(formatMoney(1000, "USD")).toBe("$10.00");
    expect(formatMoney(0, "USD")).toBe("$0.00");
  });

  it("supports non-USD currencies", () => {
    expect(formatMoney(10000, "EUR")).toBe("€100.00");
  });
});

describe("urgencyLevel", () => {
  it("maps remaining counts to levels by threshold", () => {
    expect(urgencyLevel(0)).toBe("soldOut");
    expect(urgencyLevel(5)).toBe("critical"); // <= 10
    expect(urgencyLevel(30)).toBe("high"); // <= 50
    expect(urgencyLevel(200)).toBe("normal");
  });
});

describe("urgencyLabel", () => {
  it("describes each level", () => {
    expect(urgencyLabel("soldOut", 0)).toBe("Sold out");
    expect(urgencyLabel("critical", 3)).toBe("Only 3 left");
    expect(urgencyLabel("high", 30)).toBe("Selling fast");
    expect(urgencyLabel("normal", 120)).toBe("120 left");
  });
});

describe("urgencyBarPercent", () => {
  it("clamps between 0 and 100", () => {
    expect(urgencyBarPercent(0, 100)).toBe(0);
    expect(urgencyBarPercent(100, 100)).toBe(100);
    expect(urgencyBarPercent(200, 100)).toBe(100);
  });

  it("scales remaining against capacity", () => {
    expect(urgencyBarPercent(25, 100)).toBe(25);
  });
});
