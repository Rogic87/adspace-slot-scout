import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { BookingDetails, BookingHistory } from "@/components/BookingDetails";
import { getOwnerBooking, reviewBooking, submitProof } from "@/lib/bookings.functions";
import { formatKwacha } from "@/lib/listings";

const ownerQuery = (id: string) => queryOptions({ queryKey: ["owner-booking", id], queryFn: () => getOwnerBooking({ data: { id } }) });
export const Route = createFileRoute("/_authenticated/bookings/$id")({ loader: ({ params, context }) => context.queryClient.ensureQueryData(ownerQuery(params.id)), head: () => ({ meta: [{ title: "Review booking and materials — AdSpace" }, { name: "description", content: "Accept or reject fixed-price bookings, request material revisions and submit publishing proof." }, { property: "og:title", content: "Review booking and materials — AdSpace" }, { property: "og:description", content: "Review campaign materials before payment becomes available." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }), component: OwnerReview });
function OwnerReview() {
  const { id } = Route.useParams(); const { data: b } = useSuspenseQuery(ownerQuery(id)); const qc = useQueryClient(); const review = useServerFn(reviewBooking), proof = useServerFn(submitProof);
  const [message, setMessage] = useState(""), [error, setError] = useState(""), [busy, setBusy] = useState(false);
  const refresh = async () => { await qc.invalidateQueries({ queryKey: ["owner-booking", id] }); await qc.invalidateQueries({ queryKey: ["owner-bookings"] }); };
  async function act(action: "accept" | "approve" | "reject" | "revisions") { setBusy(true); setError(""); try { await review({ data: { id, action, message, version: b.materials_version } }); await refresh(); } catch (e) { setError(e instanceof Error ? e.message : "Could not save review."); } finally { setBusy(false); } }
  async function uploadProof(e: FormEvent<HTMLFormElement>) { e.preventDefault(); const data = new FormData(e.currentTarget); data.set("id", id); setBusy(true); setError(""); try { await proof({ data }); await refresh(); } catch (e) { setError(e instanceof Error ? e.message : "Could not submit proof."); } finally { setBusy(false); } }
  const pending = b.payments.some((p) => ["pending", "processing", "success"].includes(p.status));
  return <div className="container-page max-w-3xl py-8"><Link to="/dashboard" className="mb-6 inline-block text-sm text-primary">← Your dashboard</Link><BookingDetails booking={b} />
    {!["paid", "published", "rejected"].includes(b.status) && !pending && <section className="mt-8 border-t border-border pt-6"><h2 className="font-display text-xl font-semibold">Review request</h2><label className="mt-4 block text-sm font-medium">Review notes / required revisions<Textarea className="mt-2" rows={3} maxLength={5000} value={message} onChange={(e) => setMessage(e.target.value)} /></label><div className="mt-4 flex flex-wrap gap-2">{b.status === "requested" && <Button disabled={busy} onClick={() => act("accept")}>Accept booking</Button>}{b.status === "accepted" && <><Button disabled={busy || b.approved_materials_version === b.materials_version} onClick={() => act("approve")}>Approve all required materials</Button><Button variant="outline" disabled={busy || !message.trim()} onClick={() => act("revisions")}>Request material revisions</Button></>}<Button variant="destructive" disabled={busy} onClick={() => act("reject")}>Reject booking</Button></div></section>}
    {b.status === "paid" && <form className="mt-8 space-y-4 border-t border-border pt-6" onSubmit={uploadProof}><h2 className="font-display text-xl font-semibold">Submit publishing proof</h2><label className="block space-y-2 text-sm">Live advert URL<Input type="url" name="url" required placeholder="https://…" /></label><label className="block space-y-2 text-sm">Published advert screenshot<Input type="file" name="files" required accept="image/jpeg,image/png,image/webp" /></label><Button disabled={busy}>{busy ? "Saving…" : "Confirm advert published"}</Button></form>}
    {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
    {b.payments.some((p) => p.status === "success") && <section className="mt-8 border-t border-border pt-6"><h2 className="font-display text-xl font-semibold">Earnings record</h2>{b.payments.filter((p) => p.status === "success").map((p) => <div key={p.id} className="mt-4 space-y-2 text-sm"><p>Your 85% share: <strong>{formatKwacha(p.partner_ngwee / 100)}</strong></p><p>AdSpace 15% commission: {formatKwacha(p.commission_ngwee / 100)}</p><p className="text-muted-foreground">Recorded earnings only. Partner payout is handled separately; no automatic split or escrow.</p></div>)}</section>}
    <BookingHistory booking={b} /></div>;
}