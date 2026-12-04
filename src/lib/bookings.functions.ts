import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { accessSchema, bookingInputSchema, materialSchema, attachmentSchema, phoneSchema, todayZambia, bookingEligible } from "./booking-contract";

const formValidator = (data: FormData) => { if (!(data instanceof FormData)) throw new Error("Invalid booking form"); return data; };
const formFiles = (data: FormData) => data.getAll("files").filter((v): v is File => typeof v !== "string" && v.size > 0);
const formMaterials = (data: FormData) => ({ caption: String(data.get("caption") ?? ""), links: String(data.get("links") ?? "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean), instructions: String(data.get("instructions") ?? ""), notes: String(data.get("notes") ?? "") });

export const submitBooking = createServerFn({ method: "POST" }).inputValidator(formValidator).handler(async ({ data }) => {
  const input = bookingInputSchema.parse({ ...formMaterials(data), package_id: data.get("package_id"), campaign_name: data.get("campaign_name"), publishing_date: data.get("publishing_date") });
  if (input.publishing_date < todayZambia() || Number.isNaN(Date.parse(`${input.publishing_date}T12:00:00Z`))) throw new Error("Choose an upcoming publishing date.");
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const { uploadFiles, removeFiles, privateToken, hash } = await import("./bookings.server");
  const { data: pkg } = await db.from("store_packages").select("id,slots,stores(published)").eq("id", input.package_id).maybeSingle();
  if (!pkg?.stores.published || pkg.slots < 1) throw new Error("This package is unavailable.");
  const id = crypto.randomUUID(), token = privateToken();
  const files = await uploadFiles(id, formFiles(data));
  try {
    const { error } = await db.rpc("submit_guest_booking", { _id: id, _token_hash: await hash(token), _package: input.package_id, _data: { ...input, files } });
    if (error) throw new Error("Could not save the booking. The package may no longer be available.");
    return { id, token };
  } catch (error) { await removeFiles(files); throw error; }
});

export const getGuestBooking = createServerFn({ method: "POST" }).inputValidator(accessSchema).handler(async ({ data }) => {
  const { guestAccess, bookingView } = await import("./bookings.server");
  const { booking, access } = await guestAccess(data.id, data.token);
  return { ...await bookingView(booking), phoneVerified: !!access.verified_at && Date.now() - Date.parse(access.verified_at) < 30 * 60 * 1000, smsAvailable: false };
});

export const reviseBooking = createServerFn({ method: "POST" }).inputValidator(formValidator).handler(async ({ data }) => {
  const access = accessSchema.parse({ id: data.get("id"), token: data.get("token") });
  const material = materialSchema.parse(formMaterials(data));
  const { guestAccess, uploadFiles, removeFiles } = await import("./bookings.server");
  const { booking } = await guestAccess(access.id, access.token);
  if (booking.status !== "revisions") throw new Error("This booking is not awaiting revisions.");
  const newFiles = await uploadFiles(booking.id, formFiles(data));
  const files = [...attachmentSchema.array().parse(booking.files), ...newFiles];
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const { error } = await db.rpc("revise_booking", { _id: booking.id, _data: { ...material, files } });
  if (error) { await removeFiles(newFiles); throw new Error("Could not resubmit. Refresh the booking and try again."); }
  return { ok: true };
});

export const listOwnerBookings = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from("bookings").select("id,reference,campaign_name,package_name,amount_ngwee,status,publishing_date,created_at").eq("owner_id", context.userId).order("created_at", { ascending: false }).limit(100);
  if (error) throw new Error("Could not load booking requests.");
  return data;
});
export const getOwnerBooking = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.string().uuid() })).handler(async ({ data, context }) => {
  const { data: booking } = await context.supabase.from("bookings").select("*").eq("id", data.id).eq("owner_id", context.userId).maybeSingle();
  if (!booking) throw new Error("Booking not found.");
  const { bookingView } = await import("./bookings.server");
  return bookingView(booking);
});
export const reviewBooking = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.string().uuid(), action: z.enum(["accept", "approve", "reject", "revisions"]), message: z.string().max(5000), version: z.number().int().positive() })).handler(async ({ data, context }) => {
  const { data: booking } = await context.supabase.from("bookings").select("id").eq("id", data.id).eq("owner_id", context.userId).maybeSingle();
  if (!booking) throw new Error("Booking not found.");
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const { error } = await db.rpc("review_booking", { _id: data.id, _owner: context.userId, _action: data.action, _message: data.message, _version: data.version });
  if (error) throw new Error("Could not review this booking. Refresh; check its status, materials and available slots.");
  return { ok: true };
});
export const submitProof = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(formValidator).handler(async ({ data, context }) => {
  const id = z.string().uuid().parse(data.get("id")), url = z.string().url().refine((s) => s.startsWith("https://")).parse(data.get("url"));
  const { data: booking } = await context.supabase.from("bookings").select("id,status").eq("id", id).eq("owner_id", context.userId).maybeSingle();
  if (booking?.status !== "paid") throw new Error("Payment must be confirmed before publishing proof.");
  const files = formFiles(data); if (files.length !== 1 || !files[0]?.type.startsWith("image/")) throw new Error("Upload one screenshot with the live post URL.");
  const { uploadFiles, removeFiles } = await import("./bookings.server"); const uploaded = await uploadFiles(id, files); const screenshot = uploaded[0];
  if (!screenshot) throw new Error("Screenshot required.");
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const { error } = await db.rpc("publish_booking_proof", { _id: id, _owner: context.userId, _url: url, _file: screenshot.path });
  if (error) { await removeFiles(uploaded); throw new Error("Could not save publication proof."); }
  return { ok: true };
});

// SMS setup was declined. Fail closed: never provide a demo code, create an
// advertiser account, or treat entering a phone number as proof of ownership.
export const requestPhoneCode = createServerFn({ method: "POST" }).inputValidator(accessSchema.extend({ phone: phoneSchema })).handler(async ({ data }) => {
  const { guestAccess } = await import("./bookings.server"); const { booking } = await guestAccess(data.id, data.token);
  if (!bookingEligible(booking)) throw new Error("The owner must accept your booking and approve its current materials first.");
  return { available: false, message: "SMS verification is not connected yet. Your approved booking is saved; payment remains locked." };
});
export const verifyPhoneCode = createServerFn({ method: "POST" }).inputValidator(accessSchema.extend({ code: z.string().regex(/^\d{6}$/) })).handler(async ({ data }) => {
  const { guestAccess, hash } = await import("./bookings.server"); await guestAccess(data.id, data.token);
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const { data: ok, error } = await db.rpc("verify_booking_phone", { _id: data.id, _hash: await hash(`${data.id}:${data.code}`) });
  if (error || !ok) throw new Error("Code incorrect, expired, or not yet sent."); return { ok: true };
});
export const initiatePayment = createServerFn({ method: "POST" }).inputValidator(accessSchema).handler(async ({ data }) => {
  const { guestAccess, ontech, recordResponse } = await import("./bookings.server"); const { booking, access } = await guestAccess(data.id, data.token);
  if (!bookingEligible(booking) || !access.verified_at || !access.phone || Date.now() - Date.parse(access.verified_at) >= 30 * 60 * 1000) throw new Error("Approved materials and a verified phone number are required.");
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const { data: payment, error } = await db.rpc("claim_booking_payment", { _id: booking.id });
  if (error || !payment) throw new Error("Checkout unavailable. Refresh your booking.");
  if (payment.status === "success") return { status: "success" };
  if (payment.transaction_id) return { status: payment.status };
  const response = await ontech("/pay/collect", { amount: payment.amount_ngwee / 100, phone: access.phone, reference: payment.id, description: `AdSpace ${booking.reference}` }, payment.id);
  await recordResponse(payment, response);
  return { status: "submitted" };
});
export const checkPayment = createServerFn({ method: "POST" }).inputValidator(accessSchema).handler(async ({ data }) => {
  const { guestAccess, ontech, recordResponse } = await import("./bookings.server"); await guestAccess(data.id, data.token);
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const { data: payment } = await db.from("booking_payments").select("*").eq("booking_id", data.id).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (!payment?.transaction_id || !["pending", "processing"].includes(payment.status)) return { checked: false };
  await recordResponse(payment, await ontech(`/pay/status/${encodeURIComponent(payment.transaction_id)}`)); return { checked: true };
});