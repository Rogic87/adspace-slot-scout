import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, BadgeCheck, Receipt, Search, ShieldCheck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ListingCard } from "@/components/ListingCard";
import { CATEGORIES, LISTINGS } from "@/lib/listings";
import { pageHead } from "@/lib/metadata";
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { listPublicStores } from '@/lib/stores.functions';
import { formatKwacha } from '@/lib/listings';
const storesQuery = queryOptions({ queryKey: ['public-stores'], queryFn: () => listPublicStores() });

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(storesQuery),
  errorComponent: () => <div className="container-page py-10">Could not load pages. Refresh and try again.</div>,
  notFoundComponent: () => <div className="container-page py-10">Page unavailable.</div>,
  head: () => pageHead("Book Ads on Zambia's Top Facebook Pages in Minutes", "Book ads with Zambian Facebook page owners and creators. Fixed Kwacha prices, publication proof and manual payment arrangements."),
  component: Home,
});


function Home() {
  const { data: stores } = useSuspenseQuery(storesQuery);
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const featured = LISTINGS.filter((l) => l.platform === "Facebook" && l.featured).slice(0, 4);
  const recent = LISTINGS.filter((l) => l.platform === "Facebook").sort((a, b) => a.addedDaysAgo - b.addedDaysAgo).slice(0, 4);

  return (
    <>
      <section className="bg-ink text-ink-foreground">
        <div className="container-page py-14 sm:py-20">
          <p className="text-sm font-semibold uppercase tracking-widest text-copper">No DMs. No calls.</p>
          <h1 className="mt-3 max-w-2xl text-4xl font-bold leading-[1.05] sm:text-6xl">Book Ads on Zambia’s Top Facebook Pages in Minutes</h1>
          <p className="mt-4 max-w-xl text-base opacity-80 sm:text-lg">Book with community news page owners and content creators. Fixed Kwacha prices. Publication proof. Payments and refund reviews handled manually.</p>
          <form className="mt-8 flex max-w-xl gap-2" onSubmit={(e) => { e.preventDefault(); navigate({ to: "/browse", search: q ? { q, platform: "Facebook" } : { platform: "Facebook" } }); }}>
            <div className="flex flex-1 items-center gap-2 rounded-lg bg-card px-3 text-card-foreground">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search pages, e.g. news, jobs, Lusaka"
                className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground" aria-label="Search advertising spaces" />
            </div>
            <Button type="submit" size="lg" className="h-12 bg-copper text-copper-foreground hover:bg-copper/90">Search</Button>
          </form>
          <Link to="/browse" search={{platform:"Facebook"}} className="mt-5 inline-flex items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline">
            Explore Facebook Pages <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/create-store" className="mt-5 ml-5 inline-block text-sm font-semibold underline underline-offset-4">Create your page store</Link>
        </div>
      </section>

      <section className="container-page mt-10">
        <h2 className="text-xl font-semibold">Popular categories</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <Link key={c} to="/browse" search={{ category: c, platform: "Facebook" }} className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium hover:border-primary hover:text-primary">{c}</Link>
          ))}
        </div>
      </section>

      <section className="container-page mt-10"><h2 className="text-xl font-semibold">Book a page</h2><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{stores.slice(0,4).map(s=><div key={s.slug} className="rounded-lg border border-border bg-card p-4"><h3 className="font-semibold">{s.name}</h3><p className="mt-1 text-sm text-muted-foreground">{s.category}</p>{s.fromPrice!==null&&<p className="mt-3 font-semibold">From {formatKwacha(s.fromPrice)}</p>}<Button asChild className="mt-3"><Link to="/store/$slug" params={{slug:s.slug}}>View rate card</Link></Button></div>)}</div>{!stores.length&&<p className="mt-3 text-sm text-muted-foreground">Creator stores are coming soon.</p>}</section>
      <ListingSection title="Sample spaces · not bookable" items={featured.length ? featured : recent} />

      <section className="container-page mt-16">
        <div className="grid gap-6 rounded-2xl bg-secondary p-6 sm:grid-cols-3 sm:p-10">
          {[
            { icon: Receipt, t: "Transparent prices", d: "Every package shows its price in Kwacha upfront." },
            { icon: Users, t: "Direct booking", d: "Send your caption and media to the page owner in one place." },
            { icon: ShieldCheck, t: "Proof of publishing", d: "Every ad comes with a screenshot and live link as evidence." },
          ].map(({ icon: Icon, t, d }) => (
            <div key={t}><Icon className="h-6 w-6 text-primary" /><h3 className="mt-3 font-semibold">{t}</h3><p className="mt-1 text-sm text-muted-foreground">{d}</p></div>
          ))}
        </div>
        <p className="mt-3 flex items-center gap-1 text-xs text-muted-foreground"><BadgeCheck className="h-3.5 w-3.5 text-primary" /> Verified pages have been reviewed by the AdSpace team.</p>
      </section>
    </>
  );
}

function ListingSection({ title, items }: { title: string; items: typeof LISTINGS }) {
  return (
    <section className="container-page mt-12">
      <div className="flex items-end justify-between">
        <h2 className="text-xl font-semibold">{title}</h2>
        <Link to="/browse" search={{platform:"Facebook"}} className="text-sm font-semibold text-primary">See all</Link>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{items.map((l) => <ListingCard key={l.id} listing={l} />)}</div>
    </section>
  );
}
