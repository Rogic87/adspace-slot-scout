import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Suspense, useEffect, useState } from "react";
import { Copy, RefreshCw, LockKeyhole, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BookingDetails, BookingHistory } from "@/components/BookingDetails";
import { BookingMaterialsForm } from "@/components/BookingMaterialsForm";
import { getGuestBooking, reviseBooking, requestPhoneCode, verifyPhoneCode, initiatePayment, checkPayment } from "@/lib/bookings.functions";
import { formatKwacha } from "@/lib/listings";

export const Route = createFileRoute("/booking/$id")({ head: () => ({ meta: [{ title: "Your private booking — AdSpace" }, { name: "description", content: "Review your booking, submit revisions, and pay after materials approval." }, { property: "og:title", content: "Your private booking — AdSpace" }, { property: "og:description", content: "Private campaign tracking and approval-first checkout." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex,nofollow" }, { name: "referrer", content: "no-referrer" }] }), component: BookingRoute });
function BookingRoute() { return <ClientOnly fallback={<p className="container-page py-12">Loading booking…</p>}><PrivateBooking /></ClientOnly>; }
function PrivateBooking() {
  const { id } = Route.useParams(); const [token, setToken] = useState<string | null>(null);
  useEffect(() => { setToken(window.location.hash.slice(1)); }, [id]);
  if (token === null) return <p className="container-page py-12">Loading booking…</p>;
  if (!/^[a-f0-9]{64}$/.test(token)) return <div className="container-page py-12"><h1 className="text-2xl font-bold">Private booking link required</h1><p className="mt-3 text-muted-foreground">Open the full link saved when you submitted your booking.</p></div>;
  return <Suspense fallback={<p className="container-page py-12">Loading booking…</p>}><BookingTrack id={id} token={token} /></Suspense>;
}
const guestQuery = (id: string, token: string) => queryOptions({ queryKey: ["guest-booking", id, token], queryFn: () => getGuestBooking({ data: { id, token } }), staleTime: 0 });
function BookingTrack({ id, token }: { id: string; token: string }) {
  const { data: b } = useSuspenseQuery(guestQuery(id, token)); const qc = useQueryClient();
  const revise = useServerFn(reviseBooking), request = useServerFn(requestPhoneCode), verify = useServerFn(verifyPhoneCode), pay = useServerFn(initiatePayment), check = useServerFn(checkPayment);
  const [busy, setBusy] = useState(false), [phone, setPhone] = useState(""), [code, setCode] = useState(""), [codeSent, setCodeSent] = useState(false), [notice, setNotice] = useState("");
  const refresh = () => qc.invalidateQueries({ queryKey: ["guest-booking", id] });
  async function action(fn: () => Promise<unknown>) { setBusy(true); setNotice(""); try { await fn(); await refresh(); } catch (e) { setNotice(e instanceof Error ? e.message : "Could not complete this action."); } finally { setBusy(false); } }
  const latest = b.payments[0], confirmed = ["paid", "published"].includes(b.status);
  return <div className="container-page max-w-3xl py-8"><div className="mb-6 flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={async () => { await navigator.clipboard.writeText(window.location.href); toast.success("Private booking link copied"); }}><Copy />Save private link</Button><Button variant="ghost" size="sm" disabled={busy} onClick={() => action(async () => { if (latest) await check({ data: { id, token } }); })}><RefreshCw />Refresh</Button></div><BookingDetails booking={b} />
    {b.status === "revisions" && <section className="mt-8 border-t border-border pt-6"><h2 className="font-display text-xl font-semibold">Update your materials</h2><BookingMaterialsForm revision initial={b} busy={busy} onSubmit={async (form) => { setBusy(true); form.set("id", id); form.set("token", token); try { await revise({ data: form }); await refresh(); } finally { setBusy(false); } }} /></section>}
    <section className="mt-8 border-t border-border pt-6"><h2 className="flex items-center gap-2 font-display text-xl font-semibold"><CreditCard className="h-5 w-5" />Checkout</h2>
      {confirmed ? <p className="mt-4 rounded-lg bg-secondary p-4 font-semibold text-primary">Payment confirmed · {formatKwacha(b.amount_ngwee / 100)}</p> : !b.checkoutEligible ? <p className="mt-4 flex items-start gap-2 text-sm text-muted-foreground"><LockKeyhole className="h-4 w-4 shrink-0" />{b.status === "rejected" ? "This booking was rejected. No payment is due." : "Checkout opens after your booking is accepted and the owner approves all required materials."}</p> : <div className="mt-4 space-y-4">
        <p className="text-sm text-muted-foreground">Airtel Money · MTN MoMo · Zamtel Kwacha · ZedMobile</p>
        {!b.phoneVerified && <><label className="block space-y-2 text-sm font-medium">Mobile money number<Input type="tel" autoComplete="tel" placeholder="0971234567" value={phone} onChange={(e) => setPhone(e.target.value)} /></label><Button variant="outline" disabled={busy} onClick={() => action(async () => { const result = await request({ data: { id, token, phone } }); setNotice(result.message); setCodeSent(result.available); })}>Send verification code</Button>{codeSent && <><label className="block space-y-2 text-sm">SMS code<Input inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} /></label><Button disabled={busy} onClick={() => action(() => verify({ data: { id, token, code } }))}>Verify phone</Button></>}</>}
        {latest && <p className="text-sm font-semibold capitalize">Payment status: {latest.status}</p>}
        <div className="flex items-center justify-between border-t border-border pt-4"><span>Total</span><strong className="font-display text-2xl">{formatKwacha(b.amount_ngwee / 100)}</strong></div>
        <Button size="lg" disabled={busy || !b.phoneVerified} className="w-full" onClick={() => action(() => pay({ data: { id, token } }))}>{busy ? "Processing…" : latest && ["pending", "processing"].includes(latest.status) ? "Check / resume payment" : "Pay by mobile money"}</Button>
      </div>}
      {notice && <p role="alert" className="mt-4 text-sm text-destructive">{notice}</p>}
    </section><BookingHistory booking={b} /></div>;
}