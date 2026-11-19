import { describe, expect, it } from "vitest";
import { LISTINGS, filterListings, formatKwacha } from "@/lib/listings";
describe("listing filters", () => {
  it("filters by max starting price", () => {
    expect(filterListings(LISTINGS, { maxPrice: 300 }).map((l) => l.id)).toEqual(["lusaka-eats", "livingstone-life"]);
  });
  it("formats Kwacha", () => expect(formatKwacha(1000)).toBe("K1,000"));
});
