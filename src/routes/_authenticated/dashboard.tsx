import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, ExternalLink, Plus } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { formatKwacha } from "@/lib/listings";
import { listOwnerBookings } from "@/lib/bookings.functions";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [
    { title: "Your stores — AdSpace dashboard" },
    { name: "description", content: "Manage your AdSpace stores, packages, prices and store links." },
    { property: "og:title", content: "Your stores — AdSpace dashboard" },
    { property: "og:description", content: "Manage your AdSpace stores and store links." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Dashboard,
});

function Dashboard() {
  const { userId } = Route.useRouteContext();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { data: bookings, error: bookingError } = useQuery({ queryKey: ["owner-bookings", userId], queryFn: () => listOwnerBookings() });
  const { data: stores, isLoading } = useQuery({
    queryKey: ["my-stores", userId],
    queryFn: async () => {
      const { data, error } = await supabase.from("stores").select("id, slug, name, published, store_packages(format, price)").eq("owner_id", userId).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  async function togglePublished(id: string, published: boolean) {
    const { error } = await supabase.from("stores").update({ published: !published }).eq("id", id);
    if (error) { toast.error("Could not update the store."); return; }
    toast.success(published ? "Store hidden from the public" : "Store is live");
    qc.invalidateQueries({ queryKey: ["my-stores", userId] });
  }

  async function signOut() {
    await qc.cancelQueries(); qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="container-page py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold">Your stores</h1>
        <div className="flex gap-2">
          <Button asChild><Link to="/create-store"><Plus className="h-4 w-4" />Create a Store</Link></Button>
          <Button variant="outline" onClick={signOut}>Sign out</Button>
        </div>
      </div>
      <section className="mt-8"><h2 className="font-display text-2xl font-semibold">Booking requests</h2>{bookingError && <p role="alert" className="mt-3 text-sm text-destructive">Could not load booking requests.</p>}{bookings?.length ? <div className="mt-4 divide-y divide-border border-y border-border">{bookings.map((b) => <Link key={b.id} to="/bookings/$id" params={{ id: b.id }} className="flex flex-wrap justify-between gap-3 py-4 hover:bg-muted"><div><p className="font-semibold">{b.campaign_name}</p><p className="text-xs text-muted-foreground">{b.reference} · {b.package_name} · {b.publishing_date}</p></div><div className="text-right"><p className="font-semibold">{formatKwacha(b.amount_ngwee / 100)}</p><p className="text-xs capitalize text-primary">{b.lifecycle}</p></div></Link>)}</div> : <p className="mt-3 text-sm text-muted-foreground">No booking requests yet.</p>}</section>
      {isLoading ? <p className="mt-8 text-muted-foreground">Loading…</p> : !stores?.length ? (
        <div className="mt-8 rounded-lg border border-dashed border-border p-8 text-center">
          <p className="font-semibold">No stores yet</p>
          <Link to="/create-store" className="mt-2 inline-block font-semibold text-primary">Create your first store</Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {stores.map((s) => {
            const url = `${window.location.origin}/store/${s.slug}`;
            return (
              <div key={s.id} className="rounded-lg border border-border bg-card p-5">
                <div className="flex items-start justify-between gap-2">
                  <div><h2 className="font-display text-xl font-semibold">{s.name}</h2><p className="text-sm text-muted-foreground">/store/{s.slug}</p></div>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${s.published ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>{s.published ? "Live" : "Hidden"}</span>
                </div>
                <p className="mt-3 text-sm">{s.store_packages.length} packages · from {formatKwacha(Math.min(...s.store_packages.map((p) => Number(p.price))))}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => { navigator.clipboard.writeText(url); toast.success("Link copied"); }}><Copy className="h-4 w-4" />Copy link</Button>
                  <Button size="sm" variant="outline" asChild><Link to="/store/$slug" params={{ slug: s.slug }}><ExternalLink className="h-4 w-4" />View</Link></Button>
                  <Button size="sm" variant="ghost" onClick={() => togglePublished(s.id, s.published)}>{s.published ? "Hide store" : "Make live"}</Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
