import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, BadgeCheck, Receipt, Search, ShieldCheck, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ListingCard } from "@/components/ListingCard";
import { CATEGORIES, LISTINGS, STEPS } from "@/lib/listings";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AdSpace — Book Social Ads in Minutes" },
      { name: "description", content: "Find, compare and book ads on Zambia's top Facebook, TikTok and Instagram pages. Clear prices, no endless DMs." },
      { property: "og:title", content: "AdSpace — Book Social Ads in Minutes" },
      { property: "og:description", content: "Find, compare and book ads on Zambia's top social pages. Clear Kwacha prices." },
    ],
  }),
  component: Home,
});


function Home() {
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const featured = LISTINGS.filter((l) => l.featured).slice(0, 4);
  const recent = [...LISTINGS].sort((a, b) => a.addedDaysAgo - b.addedDaysAgo).slice(0, 4);

  return (
    <>
      <section className="bg-ink text-ink-foreground">
        <div className="container-page py-14 sm:py-20">
          <p className="text-sm font-semibold uppercase tracking-widest text-copper">On-demand social advertising · Zambia</p>
          <h1 className="mt-3 max-w-2xl text-4xl font-bold leading-[1.05] sm:text-6xl">Book Social Ads in Minutes.</h1>
          <p className="mt-4 max-w-xl text-base opacity-80 sm:text-lg">See real prices from popular Zambian pages, book a slot and pay by mobile money. No negotiating, no endless DMs.</p>
          <form className="mt-8 flex max-w-xl gap-2" onSubmit={(e) => { e.preventDefault(); navigate({ to: "/browse", search: q ? { q } : {} }); }}>
            <div className="flex flex-1 items-center gap-2 rounded-lg bg-card px-3 text-card-foreground">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search pages, e.g. news, jobs, Lusaka"
                className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground" aria-label="Search advertising spaces" />
            </div>
            <Button type="submit" size="lg" className="h-12 bg-copper text-copper-foreground hover:bg-copper/90">Search</Button>
          </form>
          <Link to="/browse" search={{}} className="mt-5 inline-flex items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline">
            Browse Advertising Spaces <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="container-page mt-10">
        <h2 className="text-xl font-semibold">Popular categories</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <Link key={c} to="/browse" search={{ category: c }} className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium hover:border-primary hover:text-primary">{c}</Link>
          ))}
        </div>
      </section>

      <ListingSection title="Featured spaces" items={featured} />
      <ListingSection title="Recently added" items={recent} />

      <section className="container-page mt-16">
        <h2 className="text-2xl font-semibold sm:text-3xl">How AdSpace works</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="rounded-xl border border-border bg-card p-5">
              <span className="font-display text-3xl font-bold text-copper">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-2 font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="container-page mt-16">
        <div className="grid gap-6 rounded-2xl bg-secondary p-6 sm:grid-cols-3 sm:p-10">
          {[
            { icon: Receipt, t: "Transparent prices", d: "Every package shows its price in Kwacha upfront." },
            { icon: Wallet, t: "Verified payments", d: "Our team checks every mobile money payment before your booking goes ahead." },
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
        <Link to="/browse" search={{}} className="text-sm font-semibold text-primary">See all</Link>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{items.map((l) => <ListingCard key={l.id} listing={l} />)}</div>
    </section>
  );
}
