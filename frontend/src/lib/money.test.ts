import { describe, expect, it } from "vitest";
import { formatPrice, parseRupees } from "./money";

describe("formatPrice", () => {
  it("formats paise as Indian rupees", () => {
    expect(formatPrice(149900)).toBe("₹1,499.00");
  });

  it("uses Indian digit grouping for large amounts", () => {
    expect(formatPrice(12999900)).toBe("₹1,29,999.00");
  });
});

describe("parseRupees", () => {
  it("parses whole and decimal rupee amounts", () => {
    expect(parseRupees("1499")).toBe(149900);
    expect(parseRupees("₹1,499.50")).toBe(149950);
  });

  it("rejects text that isn't an amount", () => {
    expect(parseRupees("abc")).toBeNull();
    expect(parseRupees("-5")).toBeNull();
  });
});
