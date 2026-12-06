import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { getPublicStore } from "@/lib/stores.functions";
import { submitBooking } from "@/lib/bookings.functions";
import { BookingSubmission } from "@/components/BookingSubmission";
import { formatKwacha } from "@/lib/listings";

const storeQuery = (slug: string) => queryOptions({ queryKey: ["public-store", slug], queryFn: () => getPublicStore({ data: { slug } }) });
export const Route = createFileRoute("/store/$slug_/book")({
  validateSearch: (s: Record<string, unknown>) => ({ pkg: typeof s["pkg"] === "string" ? s["pkg"] : "" }),
  loader: ({ params, context }) => context.queryClient.ensureQueryData(storeQuery(params.slug)),
  head: () => ({ meta: [{ title: "Submit advertising materials — AdSpace booking" }, { name: "description", content: "Send a complete booking request with your campaign materials. Prepare your campaign without signing in; register only when submitting." }, { property: "og:title", content: "Submit advertising materials — AdSpace booking" }, { property: "og:description", content: "Book a fixed-price package with materials and instructions." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: BookStore,
});
function BookStore() {
  const { slug } = Route.useParams(), { pkg: packageId } = Route.useSearch(); const { data: store } = useSuspenseQuery(storeQuery(slug));
  if (!store) throw notFound(); const pkg = store.store_packages.find((p) => p.id === packageId); if (!pkg) throw notFound();
  return <div className="container-page max-w-2xl py-8"><Link to="/store/$slug" params={{ slug }} className="text-sm text-primary">← Back to {store.name}</Link><h1 className="mt-4 font-display text-3xl font-bold">Add your advertising materials</h1><div className="mt-6 flex flex-wrap justify-between gap-3 border-y border-border py-4"><div><p className="text-sm text-muted-foreground">{store.name}</p><p className="font-semibold">{pkg.format}</p>{pkg.requirements && <p className="mt-1 text-sm text-muted-foreground">{pkg.requirements}</p>}</div><span className="font-display text-xl font-bold text-primary">{formatKwacha(pkg.price)}</span></div><BookingSubmission packageId={pkg.id} /></div>;
}