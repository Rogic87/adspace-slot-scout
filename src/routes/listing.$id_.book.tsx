import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { formatKwacha, getListing } from '@/lib/listings';
import { pageHead } from '@/lib/metadata';

export const Route = createFileRoute('/listing/$id_/book')({
  validateSearch: (s: Record<string, unknown>): { pkg?: string } => typeof s['pkg'] === 'string' ? { pkg: s['pkg'] } : {},
  loader: ({ params }) => { const listing = getListing(params.id); if (!listing) throw notFound(); return { listing }; },
  head: () => pageHead('Demo advertising space', 'Preview fixed ad prices. Choose a published creator store to make a real booking.'),
  errorComponent: () => <div className="container-page py-10">Could not load this space.</div>,
  notFoundComponent: () => <div className="container-page py-10">Space not found.</div>,
  component: BookPage,
});
function BookPage() {
  const { listing } = Route.useLoaderData(), search = Route.useSearch();
  const pkg = listing.packages.find(p => p.id === search.pkg) ?? listing.packages[0];
  return <div className="container-page max-w-xl py-10"><Link to="/listing/$id" params={{ id: listing.id }} className="text-sm text-primary">← {listing.pageName}</Link>
    <h1 className="mt-5 text-3xl font-bold">Demo advertising space</h1>
    {pkg && <p className="mt-4 font-semibold">{pkg.name} · {formatKwacha(pkg.price)}</p>}
    <p className="mt-4 text-sm text-muted-foreground">This is a sample listing, not a bookable creator store. Choose a published store to send your caption and media.</p>
    <Button asChild className="mt-6"><Link to="/browse" search={{ platform: 'Facebook' }}>Explore Facebook Pages</Link></Button>
  </div>;
}
