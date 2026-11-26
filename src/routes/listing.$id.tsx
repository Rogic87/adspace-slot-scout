import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { BadgeCheck, CalendarDays, Clock, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageAvatar } from "@/components/ListingCard";
import { formatDelivery, formatFollowers, formatKwacha, getListing } from "@/lib/listings";

export const Route = createFileRoute("/listing/$id")({
  loader: ({ params }) => {
    const listing = getListing(params.id);
    if (!listing) throw notFound();
    return { listing };
  },
  head: ({ loaderData }) => {
    const l = loaderData?.listing;
    const title = l ? `Advertise on ${l.pageName} — AdSpace` : "Listing unavailable — AdSpace";
    const desc = l ? `${l.platform} page with ${formatFollowers(l.followers)} followers. ${l.packages.length} ad packages with clear Kwacha prices.` : "This advertising space is not available.";
    return { meta: [{ title }, { name: "description", content: desc }, { property: "og:title", content: title }, { property: "og:description", content: desc }] };
  },
  notFoundComponent: () => (
    <div className="container-page py-16 text-center"><h1 className="text-2xl font-bold">Space not found</h1>
      <Link to="/browse" search={{}} className="mt-3 inline-block font-semibold text-primary">Back to browse</Link></div>
  ),
  component: ListingPage,
});

function ListingPage() {
  const { listing: l } = Route.useLoaderData();
  const [selected, setSelected] = useState(l.packages[0]?.id ?? "");
  const [date, setDate] = useState("");
  const pkg = l.packages.find((p) => p.id === selected)!;
  const book = (name: string) => toast(`${name} selected`, { description: "Add your advertising materials below, then send your booking request." });
  const [caption, setCaption] = useState("");
  const [links, setLinks] = useState("");
  const [notes, setNotes] = useState("");
  const submit = () => {
    if (!caption.trim() && !links.trim()) { toast.error("Add your caption or a link to your materials first."); return; }
    toast.success("Booking request ready", { description: "The page owner reviews your materials first. Checkout opens only after they approve them." });
  };
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="container-page py-8">
      <Link to="/browse" search={{}} className="text-sm font-medium text-muted-foreground hover:text-foreground">← All spaces</Link>
      <div className="mt-4 flex items-center gap-4">
        <PageAvatar name={l.pageName} size="lg" />
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold sm:text-3xl">{l.pageName}{l.verified && <BadgeCheck className="h-6 w-6 text-primary" aria-label="Verified" />}</h1>
          <p className="text-sm text-muted-foreground">{l.platform} · {l.category} · {l.market}</p>
        </div>
      </div>
      <p className="mt-4 max-w-2xl">{l.about}</p>
      <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
        <span className="flex items-center gap-1"><Users className="h-4 w-4" />{l.followers.toLocaleString()} followers</span>
        <span>Audience: {l.audience}</span>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_22rem]">
        <section>
          <h2 className="text-lg font-semibold">Rate card</h2>
          <div className="mt-3 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
            {l.packages.map((p) => (
              <div key={p.id} className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between ${p.id === selected ? "bg-secondary" : ""}`}>
                <div className="min-w-0">
                  <h3 className="font-semibold">{p.name}</h3>
                  <p className="text-sm text-muted-foreground">{p.description}</p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><Clock className="h-3.5 w-3.5" />{formatDelivery(p.deliveryHours)} · {p.slotsLeft} slots left</p>
                </div>
                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span className="font-display text-xl font-semibold text-primary">{formatKwacha(p.price)}</span>
                  <Button size="sm" disabled={p.slotsLeft === 0} variant={p.id === selected ? "default" : "outline"}
                    onClick={() => { setSelected(p.id); book(p.name); }}>Book</Button>
                </div>
              </div>
            ))}
          </div>
        </section>
        <aside className="h-fit rounded-xl border border-border bg-card p-5 lg:sticky lg:top-20">
          <h2 className="font-semibold">Booking summary</h2>
          <p className="mt-2 text-sm text-muted-foreground">{pkg.name}</p>
          <label className="mt-4 flex flex-col gap-1 text-xs font-medium text-muted-foreground">
            <span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />Preferred publishing date</span>
            <input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} className="h-10 rounded-lg border border-input bg-background px-2 text-sm text-foreground" />
          </label>
          <div className="mt-4 flex justify-between border-t border-border pt-4"><span className="text-sm">Total</span><span className="font-display text-2xl font-semibold">{formatKwacha(pkg.price)}</span></div>
          <div className="mt-4 space-y-3 border-t border-border pt-4">
            <h3 className="text-sm font-semibold">Your advertising materials</h3>
            <textarea value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Post caption" rows={3} className="w-full rounded-lg border border-input bg-background p-2 text-sm" />
            <label className="block text-xs font-medium text-muted-foreground">Images or videos
              <input type="file" multiple accept="image/*,video/*" className="mt-1 block w-full text-xs" /></label>
            <input value={links} onChange={(e) => setLinks(e.target.value)} placeholder="Links to materials (optional)" className="h-10 w-full rounded-lg border border-input bg-background px-2 text-sm" />
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Publishing instructions and notes" rows={2} className="w-full rounded-lg border border-input bg-background p-2 text-sm" />
          </div>
          <Button size="lg" className="mt-4 w-full" onClick={submit}>Request Booking</Button>
          <ol className="mt-3 list-decimal space-y-0.5 pl-4 text-xs text-muted-foreground">
            <li>Send your request with your materials</li>
            <li>Page owner accepts and approves your materials</li>
            <li>Checkout: verify your phone and pay by Airtel Money, MTN MoMo, Zamtel Kwacha or bank</li>
          </ol>
        </aside>
      </div>
    </div>
  );
}
