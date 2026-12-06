import { supabaseAdmin as db } from "@/integrations/supabase/client.server";
import { attachmentSchema, bookingEligible, toNgwee, validateFiles } from "./booking-contract";
import type { Tables } from "@/integrations/supabase/types";
import { z } from "zod";

export async function hash(value: string) { const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)); return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join(""); }
export function privateToken() { return Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, "0")).join(""); }
export async function guestAccess(id: string, token: string) {
  const { data: access } = await db.from("booking_access").select("booking_id,phone,verified_at,otp_sent_at").eq("booking_id", id).eq("token_hash", await hash(token)).maybeSingle();
  if (!access) throw new Error("This private booking link is invalid.");
  const { data: booking, error } = await db.from("bookings").select("*").eq("id", id).single();
  if (error) throw new Error("Booking unavailable.");
  return { booking, access };
}
export async function uploadFiles(id: string, files: File[]) {
  validateFiles(files); const uploaded: z.infer<typeof attachmentSchema>[] = [];
  try {
    for (const file of files) {
      const path = `${id}/${crypto.randomUUID()}`;
      const { error } = await db.storage.from("campaign-materials").upload(path, await file.arrayBuffer(), { contentType: file.type, upsert: false });
      if (error) throw new Error("Could not upload campaign materials.");
      uploaded.push({ path, name: file.name.slice(0, 200), type: file.type, size: file.size });
    }
    return uploaded;
  } catch (error) { await removeFiles(uploaded); throw error; }
}
export async function removeFiles(files: { path: string }[]) { if (files.length) await db.storage.from("campaign-materials").remove(files.map((f) => f.path)); }
export async function bookingView(booking: Tables<"bookings">) {
  const files = attachmentSchema.array().parse(booking.files);
  const paths = [...files.map((f) => f.path), ...(booking.proof_file ? [booking.proof_file] : [])];
  const { data: signed } = paths.length ? await db.storage.from("campaign-materials").createSignedUrls(paths, 600) : { data: [] };
  const urlFor = (path: string) => signed?.find((s) => s.path === path)?.signedUrl ?? "";
  const [{ data: events }, { data: payments }, { data: proposals }, { data: refunds }] = await Promise.all([
    db.from("booking_events").select("id,kind,actor,detail,created_at").eq("booking_id", booking.id).order("created_at", { ascending: false }).limit(200),
    db.from("booking_payments").select("id,status,amount_ngwee,commission_ngwee,partner_ngwee,transaction_id,provider,created_at").eq("booking_id", booking.id).order("created_at", { ascending: false }).limit(20),
    db.from("booking_proposals").select("*").eq("booking_id", booking.id).order("created_at", { ascending: false }).limit(100),
    db.from("refund_requests").select("*").eq("booking_id", booking.id).order("created_at", { ascending: false }).limit(50),
  ]);
  return { ...booking, links: z.array(z.string()).parse(booking.links), files: files.map((f) => ({ ...f, url: urlFor(f.path) })), proofImage: booking.proof_file ? urlFor(booking.proof_file) : null, events: events ?? [], payments: payments ?? [], proposals: proposals ?? [], refunds: refunds ?? [] };
}
export async function ontech(path: string, body?: object, idempotency?: string) {
  const api = process.env["UDC_ONTECH_PAYMENTS_API_KEY"], gateway = process.env["LOVABLE_API_KEY"];
  if (!api || !gateway) throw new Error("Payments are not connected.");
  const headers = new Headers({ Authorization: `Bearer ${gateway}`, "X-Connection-Api-Key": api });
  if (body) headers.set("Content-Type", "application/json");
  if (idempotency) headers.set("X-Idempotency-Key", idempotency);
  const response = await fetch(`https://connector-gateway.lovable.dev/udc_ontech_payments${path}`, { method: body ? "POST" : "GET", headers, ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(15000), redirect: "manual" });
  if (!response.ok) {
    // Never expose provider response bodies: they can include phone numbers or credentials.
    throw new Error(response.status === 402 ? "Ontech requires a float top-up before this payment can proceed." : `Ontech could not process the request (${response.status}). Check the payment status before retrying.`);
  }
  return await response.json() as unknown;
}
export const paymentResponse = z.object({ success: z.boolean().optional(), transaction_id: z.string().min(3).max(100), amount: z.number().nonnegative(), status: z.enum(["success", "failed", "pending", "processing"]), provider: z.string().max(100).optional(), commission: z.number().nonnegative().optional(), app_reference: z.string().optional(), currency: z.literal("ZMW").optional() });
export async function recordResponse(payment: Tables<"booking_payments">, input: unknown, nonce?: string) {
  const response = paymentResponse.parse(input);
  if (response.success === false && response.status === "success") throw new Error("Conflicting payment confirmation.");
  if (response.app_reference && response.app_reference !== payment.id) throw new Error("Payment reference mismatch.");
  if (toNgwee(response.amount) !== payment.amount_ngwee) throw new Error("Payment amount mismatch.");
  const { error } = await db.rpc("record_booking_payment", { _payment: payment.id, _transaction: response.transaction_id, _amount: toNgwee(response.amount), _status: response.status, _provider: response.provider ?? "Mobile money", _fee: toNgwee(response.commission ?? 0), ...(nonce ? { _nonce: nonce } : {}) });
  if (error) throw new Error("Could not record payment confirmation.");
}