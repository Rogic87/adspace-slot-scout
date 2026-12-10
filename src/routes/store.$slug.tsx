import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Copy, Share2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageAvatar } from "@/components/ListingCard";
import { formatKwacha, formatFollowers } from "@/lib/listings";
import { publicStoreUrl,storeShareText } from "@/lib/store-sharing";
import { getPublicStore } from "@/lib/stores.functions";

export const Route = createFileRoute("/store/$slug")({
  validateSearch: (s: Record<string, unknown>): { published?: boolean } => (s["published"] ? { published: true } : {}),
  loader: async ({ params }) => {
    const store = await getPublicStore({ data: { slug: params.slug } });
    if (!store) throw notFound();
    return { store };
  },
  head: ({ loaderData }) => {
    const s = loaderData?.store;
    const title = s ? `Book Advertising on ${s.name} on ADSPACE` : "Store unavailable — AdSpace";
    const desc = s ? (s.description.slice(0, 150) || `Book ads with ${s.name} at fixed Kwacha prices.`) : "This store isn't available.";
    return { meta: [{ title }, { name: "description", content: desc }, { property: "og:title", content: title }, { property: "og:description", content: desc }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, ...(s ? [] : [{ name: "robots", content: "noindex" }])] };
  },
  notFoundComponent: () => (
    <div className="container-page py-16 text-center"><h1 className="text-2xl font-bold">Store not found</h1>
      <Link to="/browse" search={{}} className="mt-3 inline-block font-semibold text-primary">Browse advertising spaces</Link></div>
  ),
  component: StorePage,
});

function StorePage() {
  const { store: s } = Route.useLoaderData();
  const { published } = Route.useSearch();
  const url = publicStoreUrl(s.slug);
  const shareText = storeShareText(s.name,s.slug);

  async function copy() { try { await navigator.clipboard.writeText(url); toast.success("Link copied"); } catch { toast.error("Could not copy. Copy the address from your browser."); } }
  async function share() {
    if (navigator.share) { try { await navigator.share({ title: s.name, url }); } catch { /* cancelled */ } }
    else { await copy(); }
  }

  return (
    <div className="container-page py-10">
      {published && (
        <div className="mb-8 rounded-lg border border-primary/30 bg-primary/5 p-5">
          <p className="flex items-center gap-2 font-display text-lg font-semibold"><CheckCircle2 className="h-5 w-5 text-primary" />Your store is live</p>
          <p className="mt-1 break-all text-sm">{url}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" onClick={copy}><Copy className="h-4 w-4" />Copy Link</Button>
            <Button size="sm" variant="outline" asChild><a href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noreferrer">WhatsApp</a></Button>
            <Button size="sm" variant="outline" asChild><a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer">Facebook</a></Button>
            <Button size="sm" variant="outline" onClick={share}><Share2 className="h-4 w-4" />Share Store</Button>
            <Button size="sm" variant="ghost" asChild><Link to="/dashboard">Go to dashboard</Link></Button>
          </div>
        </div>
      )}
      <div className="flex items-start gap-4">
        {s.profileUrl?<img src={s.profileUrl} alt={`${s.name} profile`} width={64} height={64} fetchPriority="high" className="size-16 shrink-0 rounded-full object-cover"/>:<PageAvatar name={s.name} />}
        <div>
          <h1 className="font-display text-3xl font-bold">{s.name}</h1>
          <p className="text-sm text-muted-foreground">{[s.category, s.market].filter(Boolean).join(" · ")}</p>
        </div>
        <Button variant="ghost" size="sm" className="ml-auto" onClick={share}><Share2 className="h-4 w-4" />Share</Button>
      </div>
      <p className="mt-4 max-w-2xl whitespace-pre-line">{s.description}</p>
      {s.audience && <p className="mt-2 text-sm"><span className="font-semibold">Audience:</span> {s.audience}</p>}
      {s.followers!==null&&<p className="mt-3 text-sm font-semibold">{formatFollowers(s.followers)} followers <span className="font-normal text-muted-foreground">· Owner-reported</span></p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {s.socials.map((so) => <a key={so.url} href={so.url} target="_blank" rel="noreferrer nofollow" className="rounded-full border border-border px-3 py-1 text-sm hover:bg-muted">{so.platform}</a>)}
      </div>

      <h2 className="mt-10 font-display text-2xl font-semibold">Rate card</h2>
      <div className="mt-4 divide-y divide-border rounded-lg border border-border bg-card">
        {s.store_packages.map((p) => (
          <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{p.format}</p>
            </div>
            <p className="font-display text-xl font-bold">{formatKwacha(p.price)}</p>
            <Button disabled={p.slots === 0} asChild><Link to="/store/$slug/book" params={{ slug: s.slug }} search={{ pkg: p.id }}>Book</Link></Button>
          </div>
        ))}
      </div>
      <Button variant="outline" className="mt-6" onClick={copy}>Copy store link</Button>
      <p className="mt-8 text-sm text-muted-foreground">Own a page? <Link to="/create-store" className="font-semibold text-primary">Create your ADSPACE store</Link></p>
    </div>
  );
}
