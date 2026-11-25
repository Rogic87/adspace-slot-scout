import { describe, expect, it } from "vitest";
import { findFreeSlug, slugify } from "@/lib/slug";

describe("store links", () => {
  it("lowercases and hyphenates names", () => {
    expect(slugify("Rogic Media")).toBe("rogic-media");
    expect(slugify("Copperbelt Updates")).toBe("copperbelt-updates");
  });
  it("removes special characters", () => {
    expect(slugify("  Zed News!!! @2026 ")).toBe("zed-news-2026");
  });
  it("adds a number when the link is taken", async () => {
    const taken = new Set(["zed-news", "zed-news-2"]);
    expect(await findFreeSlug("Zed News", async (s) => taken.has(s))).toBe("zed-news-3");
  });
  it("keeps the plain link when free", async () => {
    expect(await findFreeSlug("Lusaka Lifestyle", async () => false)).toBe("lusaka-lifestyle");
  });
});
