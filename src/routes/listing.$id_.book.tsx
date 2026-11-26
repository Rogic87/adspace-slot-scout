import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatKwacha, getListing } from "@/lib/listings";

export const Route = createFileRoute("/listing/$id_/book")({
  validateSearch: (s: Record<string, unknown>) => ({ pkg: typeof s["pkg"] === "string" ? s["pkg"] : "", date: typeof s["date"] === "string" ? s["date"] : "" }),
  loader: ({ params }) => {
    const listing = getListing(params.id);
    if (!listing) throw notFound();
    return { listing };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `Add your advertising materials — ${loaderData.listing.pageName} | AdSpace` : "Booking request — AdSpace";
    const desc = "Send your booking request with caption, images, videos and instructions. Payment comes last, after the page owner approves.";
    return { meta: [{ title }, { name: "description", content: desc }, { property: "og:title", content: title }, { property: "og:description", content: desc }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] };
  },
  component: BookPage,
});

const field = "w-full rounded-lg border border-input bg-background p-2 text-sm";

function BookPage() {
  const { listing: l } = Route.useLoaderData();
  const search = Route.useSearch();
  const pkg = l.packages.find((p) => p.id === search.pkg) ?? l.packages[0]!;
  const [date, setDate] = useState(search.date);
  const [caption, setCaption] = useState("");
  const [links, setLinks] = useState("");
  const [notes, setNotes] = useState("");
  const today = new Date().toISOString().slice(0, 10);
  const submit = () => {
    if (!caption.trim() && !links.trim()) { toast.error("Add your caption or a link to your materials first."); return; }
    toast.success("Booking request ready", { description: "The page owner reviews your materials first. Checkout opens only after they approve them." });
  };
  return (
    <div className="container-page max-w-2xl py-8">
      <Link to="/listing/$id" params={{ id: l.id }} className="text-sm font-medium text-muted-foreground hover:text-foreground">← Back to {l.pageName}</Link>
      <h1 className="mt-4 text-2xl font-bold sm:text-3xl">Add your advertising materials</h1>
      <div className="mt-4 flex items-center justify-between rounded-xl border border-border bg-card p-4">
        <div><p className="text-sm text-muted-foreground">{l.pageName}</p><p className="font-semibold">{pkg.name}</p></div>
        <span className="font-display text-xl font-semibold text-primary">{formatKwacha(pkg.price)}</span>
      </div>
      <div className="mt-6 space-y-4">
        <label className="block text-sm font-medium">Preferred publishing date
          <input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} className={`mt-1 h-10 ${field}`} /></label>
        <label className="block text-sm font-medium">Post caption
          <textarea value={caption} onChange={(e) => setCaption(e.target.value)} rows={4} className={`mt-1 ${field}`} /></label>
        <label className="block text-sm font-medium">Images or videos
          <input type="file" multiple accept="image/*,video/*" className="mt-1 block w-full text-sm" /></label>
        <label className="block text-sm font-medium">Links to materials (optional)
          <input value={links} onChange={(e) => setLinks(e.target.value)} className={`mt-1 h-10 ${field}`} /></label>
        <label className="block text-sm font-medium">Publishing instructions and notes
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className={`mt-1 ${field}`} /></label>
      </div>
      <Button size="lg" className="mt-6 w-full" onClick={submit}>Submit Booking</Button>
      <ol className="mt-3 list-decimal space-y-0.5 pl-4 text-xs text-muted-foreground">
        <li>Send your request with your materials</li>
        <li>Page owner accepts and approves your materials</li>
        <li>Checkout: verify your phone and pay by Airtel Money, MTN MoMo, Zamtel Kwacha or bank</li>
      </ol>
    </div>
  );
}
