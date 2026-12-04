import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { validOntechSignature } from "@/lib/ontech-signature";
import { toNgwee } from "@/lib/booking-contract";

export const Route = createFileRoute("/api/public/ontech-webhook")({ server: { handlers: {
  POST: async ({ request }) => {
    const secret = process.env["ONTECH_WEBHOOK_SECRET"];
    if (!secret) return Response.json({ error: "Payment confirmations are not configured." }, { status: 503 });
    if (!request.headers.get("content-type")?.includes("application/json")) return new Response("JSON required", { status: 415 });
    const raw = await request.text(); if (raw.length > 65536) return new Response("Payload too large", { status: 413 });
    let signed = false;
    try { signed = await validOntechSignature(raw, request.headers.get("x-webhook-signature") ?? "", secret); } catch { /* invalid JSON */ }
    if (!signed) return new Response("Invalid signature", { status: 401 });
    const schema = z.object({ event: z.string().max(80), transaction_id: z.string().min(3).max(100), app_reference: z.string().uuid(), amount: z.number().positive(), currency: z.literal("ZMW"), status: z.enum(["success", "failed", "pending", "processing", "reversed"]), provider: z.string().max(100), commission_amount: z.number().nonnegative().optional(), nonce: z.string().min(16).max(128), timestamp: z.string().max(80) });
    const result = schema.safeParse(JSON.parse(raw)); if (!result.success) return new Response("Invalid event", { status: 400 });
    const payload = result.data;
    if (request.headers.get("x-webhook-nonce") !== payload.nonce || request.headers.get("x-webhook-timestamp") !== payload.timestamp || request.headers.get("x-transaction-id") !== payload.transaction_id || request.headers.get("x-gateway-event") !== payload.event) return new Response("Event headers mismatch", { status: 400 });
    if (!["payment.success", "payment.completed", "payment.failed", "payment.reversed"].includes(payload.event)) return new Response("Unsupported event", { status: 400 });
    const expected = payload.event === "payment.failed" ? "failed" : payload.event === "payment.reversed" ? "reversed" : "success";
    if (payload.status !== expected) return new Response("Event status mismatch", { status: 400 });
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    try {
      const { error } = await db.rpc("record_booking_payment", { _payment: payload.app_reference, _transaction: payload.transaction_id, _amount: toNgwee(payload.amount), _status: expected, _provider: payload.provider, _fee: toNgwee(payload.commission_amount ?? 0), _nonce: payload.nonce });
      if (error) return new Response("Payment not matched", { status: 409 });
      return new Response("OK");
    } catch { return new Response("Could not process confirmation", { status: 503 }); }
  },
} } });