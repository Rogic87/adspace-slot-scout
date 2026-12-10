/** Shared eligibility rules; server handlers must derive these values from stored records. */
export interface BookingApproval {
  advertiserId: string;
  advertiserTermsVersion: number | null;
  ownerTermsVersion: number | null;
  termsVersion: number;
  materialsVersion: number;
  ownerApprovedMaterialsVersion: number | null;
  requiredMaterialsComplete: boolean;
  closed: boolean;
}

export function checkoutOutstanding(booking: BookingApproval): string[] {
  const outstanding: string[] = [];
  if (booking.closed) outstanding.push("This request is closed.");
  if (booking.advertiserTermsVersion !== booking.termsVersion || booking.ownerTermsVersion !== booking.termsVersion) {
    outstanding.push("Both parties must agree to the current booking terms.");
  }
  if (!booking.requiredMaterialsComplete) outstanding.push("Required campaign materials are outstanding.");
  if (booking.ownerApprovedMaterialsVersion !== booking.materialsVersion) {
    outstanding.push("The page owner must approve the current campaign materials.");
  }
  return outstanding;
}

export function canInitiateCheckout(booking: BookingApproval, actorId: string): boolean {
  return actorId === booking.advertiserId && checkoutOutstanding(booking).length === 0;
}

/** Amounts are integer ngwee, keeping the two shares exactly equal to the total. */
export function commissionShares(amountNgwee: number) {
  if (!Number.isSafeInteger(amountNgwee) || amountNgwee <= 0) throw new Error("Invalid booking amount");
  const commissionNgwee = Math.round(amountNgwee * 20 / 100);
  return { commissionNgwee, partnerNgwee: amountNgwee - commissionNgwee };
}