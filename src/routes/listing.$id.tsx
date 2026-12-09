import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { BadgeCheck, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageAvatar } from "@/components/ListingCard";
import { formatFollowers, formatKwacha, getListing } from "@/lib/listings";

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
    return { meta: [{ title }, { name: "description", content: desc }, { property: "og:title", content: title }, { property: "og:description", content: desc }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] };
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
  const pkg = l.packages.find((p) => p.id === selected)!;
  const navigate = useNavigate();
  const book = (pkgId: string) => navigate({ to: "/listing/$id/book", params: { id: l.id }, search: { pkg: pkgId } });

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
                </div>
                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span className="font-display text-xl font-semibold text-primary">{formatKwacha(p.price)}</span>
                  <Button size="sm" disabled={p.slotsLeft === 0} variant={p.id === selected ? "default" : "outline"}
                    onClick={() => { setSelected(p.id); book(p.id); }}>Book</Button>
                </div>
              </div>
            ))}
          </div>
        </section>
        <aside className="h-fit rounded-xl border border-border bg-card p-5 lg:sticky lg:top-20">
          <h2 className="font-semibold">Booking summary</h2>
          <p className="mt-2 text-sm text-muted-foreground">{pkg.name}</p>
          <div className="mt-4 flex justify-between border-t border-border pt-4"><span className="text-sm">Total</span><span className="font-display text-2xl font-semibold">{formatKwacha(pkg.price)}</span></div>
          <Button size="lg" className="mt-4 w-full" onClick={() => book(pkg.id)}>Book</Button>

        </aside>
      </div>
    </div>
  );
}
