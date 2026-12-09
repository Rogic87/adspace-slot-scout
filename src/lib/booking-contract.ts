import { z } from "zod";
import { canInitiateCheckout, type BookingApproval } from "./booking-rules";

export const accessSchema = z.object({ id: z.string().uuid(), token: z.string().regex(/^[a-f0-9]{64}$/) });
export const materialSchema = z.object({
  caption: z.string().max(10000), links: z.array(z.string().url().max(2000).refine((s) => /^https:\/\//i.test(s), "Use HTTPS links")).max(20),
  instructions: z.string().max(5000), notes: z.string().max(5000),
});
export const bookingInputSchema = materialSchema.extend({
  package_id: z.string().uuid(), campaign_name: z.string().trim().min(2).max(160),
  publishing_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export const attachmentSchema = z.object({ path: z.string().max(300), name: z.string().max(200), type: z.string().max(100), size: z.number().int().positive() });
export const phoneSchema = z.string().transform((v) => v.replace(/[\s+()-]/g, "").replace(/^0/, "260")).pipe(z.string().regex(/^260(?:9[5678]|7[5678])\d{7}$/, "Enter a valid Zambian mobile number"));
export function todayZambia() { return new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString().slice(0, 10); }
export function bookingEligible(b: { id: string; status: string; advertiser_terms_version: number; owner_terms_version: number | null; terms_version: number; materials_version: number; approved_materials_version: number | null; materials_complete: boolean }) {
  const approval: BookingApproval = { advertiserId: b.id, advertiserTermsVersion: b.advertiser_terms_version, ownerTermsVersion: b.owner_terms_version, termsVersion: b.terms_version, materialsVersion: b.materials_version, ownerApprovedMaterialsVersion: b.approved_materials_version, requiredMaterialsComplete: b.materials_complete, closed: b.status !== "accepted" };
  return canInitiateCheckout(approval, b.id);
}
export function validateFiles(files: File[]) {
  if (files.length > 10 || files.reduce((s, f) => s + f.size, 0) > 20 * 1024 * 1024) throw new Error("Upload up to 10 files, totalling at most 20 MB.");
  for (const f of files) if (!/^(image\/(jpeg|png|webp|gif)|video\/(mp4|webm|quicktime))$/.test(f.type) || f.size > 8 * 1024 * 1024 || f.size === 0) throw new Error("Use JPG, PNG, WebP, GIF, MP4, WebM or MOV files up to 8 MB each.");
}
export function toNgwee(amount: number) { const value = Math.round(amount * 100); if (!Number.isFinite(amount) || !Number.isSafeInteger(value) || value < 0 || Math.abs(value / 100 - amount) > 0.000001) throw new Error("Invalid payment amount"); return value; }
/** Initial bookings get a two-day window; owners can propose a different deadline. */
export function initialBookingDeadline(now = Date.now()) { return new Date(now + 48 * 60 * 60 * 1000).toISOString(); }
