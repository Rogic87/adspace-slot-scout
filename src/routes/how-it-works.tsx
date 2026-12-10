import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { STEPS } from "@/lib/listings";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How AdSpace Works — Book, Get Proof" },
      { name: "description", content: "How booking social media ads on AdSpace works: browse, send materials, arrange payment manually and receive publication proof." },
      { property: "og:title", content: "How AdSpace Works" },
      { property: "og:description", content: "Book Facebook ads and receive publication proof. Payments and refunds are manual." },
    ],
  }),
  component: HowItWorks,
});

function HowItWorks() {
  return (
    <div className="container-page max-w-3xl py-12">
      <h1 className="text-3xl font-bold sm:text-4xl">How AdSpace works</h1>
      <p className="mt-3 text-muted-foreground">Booking an ad should be as easy as ordering a ride.</p>
      <ol className="mt-8 space-y-4">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex gap-4 rounded-xl border border-border bg-card p-5">
            <span className="font-display text-3xl font-bold text-copper">{i + 1}</span>
            <div><h2 className="font-semibold">{s.title}</h2><p className="text-sm text-muted-foreground">{s.text}</p></div>
          </li>
        ))}
      </ol>
      <div className="mt-8 rounded-xl bg-secondary p-5 text-sm">
        <h2 className="font-semibold">Fees</h2>
        <p className="mt-1 text-muted-foreground">Advertisers pay the listed price. AdSpace keeps a 20% commission and the page owner receives 80%. Payments are arranged manually outside AdSpace. Dashboard earnings are estimates, not confirmed payouts.</p>
      </div>
      <Button asChild size="lg" className="mt-8"><Link to="/browse" search={{}}>Browse Advertising Spaces</Link></Button>
    </div>
  );
}
