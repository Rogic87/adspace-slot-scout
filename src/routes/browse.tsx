import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { listPublicStores } from '@/lib/stores.functions';
import { formatKwacha } from '@/lib/listings';
import { Button } from '@/components/ui/button';
const storesQuery = queryOptions({ queryKey: ['public-stores'], queryFn: () => listPublicStores() });
import { SlidersHorizontal } from "lucide-react";
import { ListingCard } from "@/components/ListingCard";
import { CATEGORIES, FORMATS, LISTINGS, MARKETS, PLATFORMS, filterListings, type ListingFilters } from "@/lib/listings";

const str = (v: unknown) => (typeof v === "string" && v ? v : undefined);
const num = (v: unknown) => (v !== undefined && v !== "" && !isNaN(Number(v)) ? Number(v) : undefined);

export const Route = createFileRoute("/browse")({
  validateSearch: (s: Record<string, unknown>): ListingFilters => ({
    q: str(s["q"]), platform: str(s["platform"]), category: str(s["category"]), format: str(s["format"]), market: str(s["market"]),
    maxPrice: num(s["maxPrice"]), minFollowers: num(s["minFollowers"]), available: s["available"] === true || s["available"] === "true" ? true : undefined,
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(storesQuery),
  errorComponent: () => <div className="container-page py-10">Could not load pages. Refresh and try again.</div>,
  notFoundComponent: () => <div className="container-page py-10">Pages unavailable.</div>,
  head: () => ({
    meta: [
      { title: "Browse Advertising Spaces — AdSpace" },
      { name: "description", content: "Filter Zambian social media pages by platform, category, price, audience size and ad format." },
      { property: "og:title", content: "Browse Advertising Spaces — AdSpace" },
      { property: "og:description", content: "Compare Zambian social pages and their ad prices in Kwacha." },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary' },
    ],
  }),
  component: Browse,
});

function Select({ label, value, options, onChange }: { label: string; value?: string | number | undefined; options: { v: string; l: string }[]; onChange: (v: string) => void }) {
  return (
    <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
      {label}
      <select value={value ?? ""} onChange={(e) => onChange(e.target.value)} className="h-10 rounded-lg border border-input bg-card px-2 text-sm text-foreground">
        <option value="">Any</option>
        {options.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
      </select>
    </label>
  );
}
const opts = (a: readonly string[]) => a.map((v) => ({ v, l: v }));

function Browse() {
  const f = Route.useSearch();
  const { data: stores } = useSuspenseQuery(storesQuery);
  const published = stores.filter(s => (!f.q || `${s.name} ${s.category}`.toLowerCase().includes(f.q.toLowerCase())) && (!f.category || s.category === f.category) && (!f.maxPrice || (s.fromPrice !== null && s.fromPrice <= f.maxPrice)));
  const navigate = useNavigate({ from: "/browse" });
  const set = (patch: Partial<ListingFilters>) => navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true });
  const results = filterListings(LISTINGS, f);

  return (
    <div className="container-page py-8">
      <h1 className="text-3xl font-bold">Explore Facebook Pages</h1>
      <section className="mt-6"><h2 className="text-xl font-semibold">Published stores</h2><div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{published.map(s => <div key={s.slug} className="rounded-lg border border-border bg-card p-4"><h3 className="font-semibold">{s.name}</h3><p className="mt-1 text-sm text-muted-foreground">{s.category}</p>{s.fromPrice!==null&&<p className="mt-3 font-semibold">From {formatKwacha(s.fromPrice)}</p>}<Button asChild className="mt-3"><Link to="/store/$slug" params={{slug:s.slug}}>View rate card</Link></Button></div>)}</div>{!published.length&&<p className="mt-3 text-sm text-muted-foreground">No published stores match. Try another search.</p>}</section>
      <input defaultValue={f.q} onChange={(e) => set({ q: e.target.value || undefined })} placeholder="Search by page name or topic"
        className="mt-4 h-11 w-full rounded-lg border border-input bg-card px-3 text-sm" aria-label="Search" />
      <div className="mt-4 rounded-xl border border-border bg-card p-4">
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold"><SlidersHorizontal className="h-4 w-4" />Filters</p>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-7">
          <Select label="Platform" value={f.platform} options={opts(PLATFORMS)} onChange={(v) => set({ platform: v || undefined })} />
          <Select label="Category" value={f.category} options={opts(CATEGORIES)} onChange={(v) => set({ category: v || undefined })} />
          <Select label="Ad format" value={f.format} options={opts(FORMATS)} onChange={(v) => set({ format: v || undefined })} />
          <Select label="Audience market" value={f.market} options={opts(MARKETS)} onChange={(v) => set({ market: v || undefined })} />
          <Select label="Max starting price" value={f.maxPrice} options={[300, 500, 1000, 2000].map((n) => ({ v: String(n), l: `Up to K${n.toLocaleString()}` }))} onChange={(v) => set({ maxPrice: v ? Number(v) : undefined })} />
          <Select label="Audience size" value={f.minFollowers} options={[50000, 100000, 250000].map((n) => ({ v: String(n), l: `${n / 1000}K+ followers` }))} onChange={(v) => set({ minFollowers: v ? Number(v) : undefined })} />
          <label className="flex items-end gap-2 pb-2 text-sm font-medium">
            <input type="checkbox" checked={!!f.available} onChange={(e) => set({ available: e.target.checked || undefined })} className="h-4 w-4 accent-primary" />
            Slots available
          </label>
        </div>
      </div>
      <p className="mt-6 text-sm text-muted-foreground">Sample listings · not bookable · {results.length} examples</p>
      {results.length ? (
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{results.map((l) => <ListingCard key={l.id} listing={l} />)}</div>
      ) : (
        <div className="mt-3 rounded-xl border border-dashed border-border p-10 text-center">
          <p className="font-semibold">No spaces match these filters</p>
          <button onClick={() => navigate({ search: {}, replace: true })} className="mt-2 text-sm font-semibold text-primary">Clear filters</button>
        </div>
      )}
    </div>
  );
}
