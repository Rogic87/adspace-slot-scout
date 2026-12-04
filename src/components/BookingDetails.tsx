import { CheckCircle2, Clock, FileText, ShieldCheck } from "lucide-react";
import { formatKwacha } from "@/lib/listings";
import type { getOwnerBooking } from "@/lib/bookings.functions";

export type BookingDetail = Awaited<ReturnType<typeof getOwnerBooking>>;
const labels: Record<string, string> = { requested: "Awaiting owner review", accepted: "Booking accepted", revisions: "Materials revisions requested", rejected: "Booking rejected", paid: "Payment confirmed", published: "Advert published" };
export function BookingDetails({ booking: b }: { booking: BookingDetail }) {
  return <>
    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6"><div><p className="text-xs font-semibold uppercase text-copper">{b.reference}</p><h1 className="mt-2 font-display text-3xl font-bold break-words">{b.campaign_name}</h1><p className="mt-2 text-sm text-muted-foreground">{b.package_name} · {b.publishing_date}</p></div><p className="font-display text-2xl font-bold text-primary">{formatKwacha(b.amount_ngwee / 100)}</p></div>
    <div className="mt-6 flex items-center gap-2 rounded-lg bg-secondary p-4 font-semibold"><Clock className="h-5 w-5 shrink-0" />{labels[b.status] ?? b.status}</div>
    <ol className="my-6 grid gap-2 text-sm sm:grid-cols-3"><li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-primary" />Request submitted</li><li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" />{b.checkoutEligible || ["paid", "published"].includes(b.status) ? "Materials approved" : "Materials under review"}</li><li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-primary" />{["paid", "published"].includes(b.status) ? "Payment confirmed" : "Payment comes last"}</li></ol>
    {b.revision_message && <p className="mb-6 rounded-lg border border-copper/30 bg-accent p-4 text-sm whitespace-pre-wrap">{b.revision_message}</p>}
    <section className="border-t border-border pt-6"><h2 className="font-display text-xl font-semibold">Campaign materials <span className="text-sm text-muted-foreground">· version {b.materials_version}</span></h2>
      <p className="mt-4 whitespace-pre-wrap break-words text-sm">{b.caption || "No caption submitted"}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">{b.files.map((f) => <a key={f.path} href={f.url || undefined} target="_blank" rel="noreferrer" className="flex min-w-0 items-center gap-2 rounded-lg border border-border p-3 text-sm text-primary"><FileText className="h-4 w-4 shrink-0" /><span className="break-all">{f.name}</span></a>)}</div>
      <ul className="mt-4 space-y-2">{b.links.map((url) => <li key={url}><a href={url} target="_blank" rel="noreferrer" className="break-all text-sm text-primary underline">{url}</a></li>)}</ul>
      {b.instructions && <><h3 className="mt-5 text-sm font-semibold">Publishing instructions</h3><p className="mt-1 whitespace-pre-wrap break-words text-sm">{b.instructions}</p></>}
      {b.notes && <><h3 className="mt-5 text-sm font-semibold">Additional notes</h3><p className="mt-1 whitespace-pre-wrap break-words text-sm">{b.notes}</p></>}
    </section>
    {b.proof_url && <section className="mt-8 border-t border-border pt-6"><h2 className="font-display text-xl font-semibold">Publishing proof</h2><a href={b.proof_url} target="_blank" rel="noreferrer" className="mt-3 block break-all text-primary underline">View published advert</a>{b.proofImage && <img src={b.proofImage} alt="Screenshot of published advertising post" className="mt-4 max-h-96 max-w-full rounded-lg object-contain" />}</section>}
  </>;
}
export function BookingHistory({ booking }: { booking: BookingDetail }) {
  return <section className="mt-10 border-t border-border pt-6"><h2 className="font-display text-xl font-semibold">Request history</h2><ol className="mt-4 divide-y divide-border">{booking.events.map((e) => <li key={e.id} className="py-3"><p className="text-sm font-semibold capitalize">{e.kind.replaceAll("_", " ")} <span className="font-normal text-muted-foreground">· {e.actor}</span></p><time className="text-xs text-muted-foreground">{new Date(e.created_at).toLocaleString("en-ZM", { timeZone: "Africa/Lusaka" })}</time><details className="mt-1 text-xs"><summary className="cursor-pointer text-primary">Details</summary><pre className="mt-2 whitespace-pre-wrap break-words rounded-md bg-muted p-3 font-sans">{JSON.stringify(e.detail, null, 2)}</pre></details></li>)}</ol></section>;
}