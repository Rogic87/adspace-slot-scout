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
          <h2 className="text-lg font-semibold">Choose a package</h2>
          <div className="mt-3 space-y-3" role="radiogroup">
            {l.packages.map((p) => (
              <button key={p.id} role="radio" aria-checked={p.id === selected} onClick={() => setSelected(p.id)} disabled={p.slotsLeft === 0}
                className={`w-full rounded-xl border bg-card p-4 text-left transition-colors ${p.id === selected ? "border-primary ring-1 ring-primary" : "border-border hover:border-primary/50"}`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="rounded bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground">{p.format}</span>
                    <h3 className="mt-2 font-semibold">{p.name}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>
                  </div>
                  <span className="font-display text-xl font-semibold text-primary">{formatKwacha(p.price)}</span>
                </div>
                <div className="mt-3 flex gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{formatDelivery(p.deliveryHours)}</span>
                  <span>{p.slotsLeft} slots left</span>
                </div>
              </button>
            ))}
          </div>
        </section>
        <aside className="h-fit rounded-xl border border-border bg-card p-5 lg:sticky lg:top-20">
          <h2 className="font-semibold">Booking summary</h2>
          <p className="mt-2 text-sm text-muted-foreground">{pkg.name} · {pkg.format}</p>
          <label className="mt-4 flex flex-col gap-1 text-xs font-medium text-muted-foreground">
            <span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />Preferred publishing date</span>
            <input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} className="h-10 rounded-lg border border-input bg-background px-2 text-sm text-foreground" />
          </label>
          <div className="mt-4 flex justify-between border-t border-border pt-4"><span className="text-sm">Total</span><span className="font-display text-2xl font-semibold">{formatKwacha(pkg.price)}</span></div>
          <Button size="lg" className="mt-4 w-full" onClick={() => toast("Checkout is coming next", { description: "Sign-up and mobile money payment are being built in the next phase." })}>Proceed to checkout</Button>
          <p className="mt-3 text-xs text-muted-foreground">You'll create an account at checkout. Pay by Airtel Money, MTN MoMo, Zamtel Kwacha or bank transfer.</p>
        </aside>
      </div>
    </div>
  );
}
