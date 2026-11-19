import { Link } from "@tanstack/react-router";
import { BadgeCheck, Users } from "lucide-react";
import { type Listing, formatFollowers, formatKwacha, minPrice } from "@/lib/listings";

export function PageAvatar({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
  const initials = name.split(" ").slice(0, 2).map((w) => w[0]).join("");
  return (
    <div className={`flex shrink-0 items-center justify-center rounded-full bg-ink font-display font-semibold text-ink-foreground ${size === "lg" ? "h-16 w-16 text-xl" : "h-11 w-11 text-sm"}`}>
      {initials}
    </div>
  );
}

export function ListingCard({ listing }: { listing: Listing }) {
  return (
    <Link to="/listing/$id" params={{ id: listing.id }}
      className="group flex flex-col rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/50">
      <div className="flex items-center gap-3">
        <PageAvatar name={listing.pageName} />
        <div className="min-w-0">
          <div className="flex items-center gap-1">
            <h3 className="truncate text-base font-semibold">{listing.pageName}</h3>
            {listing.verified && <BadgeCheck className="h-4 w-4 shrink-0 text-primary" aria-label="Verified" />}
          </div>
          <p className="text-xs text-muted-foreground">{listing.platform} · {listing.category}</p>
        </div>
      </div>
      <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{listing.about}</p>
      <div className="mt-4 flex items-end justify-between border-t border-border pt-3">
        <span className="flex items-center gap-1 text-xs text-muted-foreground"><Users className="h-3.5 w-3.5" />{formatFollowers(listing.followers)} · {listing.market}</span>
        <span className="text-right">
          <span className="block text-[11px] uppercase tracking-wide text-muted-foreground">From</span>
          <span className="font-display text-lg font-semibold text-primary">{formatKwacha(minPrice(listing))}</span>
        </span>
      </div>
    </Link>
  );
}
