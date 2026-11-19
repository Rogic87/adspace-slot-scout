import { describe, expect, it } from "vitest";
import { LISTINGS, filterListings, formatKwacha } from "@/lib/listings";
describe("listing filters", () => {
  it("filters by max starting price", () => {
    expect(filterListings(LISTINGS, { maxPrice: 150 }).map((l) => l.id)).toEqual(["livingstone-life"]);
  });
  it("every page offers the six rate-card items", () => {
    for (const l of LISTINGS) expect(l.packages.map((p) => p.name)).toEqual(["24hrs story", "Reel", "Post", "Video post", "Shared page", "Pinned post"]);
  });
  it("formats Kwacha", () => expect(formatKwacha(1000)).toBe("K1,000"));
});
