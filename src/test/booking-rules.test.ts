import { describe, expect, it } from "vitest";
import { canInitiateCheckout, commissionShares, type BookingApproval } from "@/lib/booking-rules";

const approved: BookingApproval = {
  advertiserId: "advertiser", advertiserTermsVersion: 2, ownerTermsVersion: 2,
  termsVersion: 2, materialsVersion: 3, ownerApprovedMaterialsVersion: 3,
  requiredMaterialsComplete: true, closed: false,
};

describe("booking checkout prerequisites", () => {
  it("booking acceptance alone never unlocks payment", () => {
    expect(canInitiateCheckout({ ...approved, ownerApprovedMaterialsVersion: null }, "advertiser")).toBe(false);
  });
  it("requires both parties to agree to current terms", () => {
    expect(canInitiateCheckout({ ...approved, advertiserTermsVersion: 1 }, "advertiser")).toBe(false);
    expect(canInitiateCheckout({ ...approved, ownerTermsVersion: null }, "advertiser")).toBe(false);
  });
  it("requires all required campaign materials", () => {
    expect(canInitiateCheckout({ ...approved, requiredMaterialsComplete: false }, "advertiser")).toBe(false);
  });
  it("revisions invalidate material approval", () => {
    expect(canInitiateCheckout({ ...approved, materialsVersion: 4 }, "advertiser")).toBe(false);
  });
  it("only the advertiser can initiate eligible checkout", () => {
    expect(canInitiateCheckout(approved, "owner")).toBe(false);
    expect(canInitiateCheckout(approved, "advertiser")).toBe(true);
  });
  it("closed requests cannot enter checkout", () => {
    expect(canInitiateCheckout({ ...approved, closed: true }, "advertiser")).toBe(false);
  });
  it("allocates 15 percent to AdSpace and 85 percent to the partner", () => {
    expect(commissionShares(120000)).toEqual({ commissionNgwee: 18000, partnerNgwee: 102000 });
  });
});