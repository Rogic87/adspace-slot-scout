import { Link } from "@tanstack/react-router";
import { NotificationBell } from "./NotificationBell";
import type { ReactNode } from "react";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
      <div className="container-page flex h-14 items-center justify-between">
        <Link to="/" className="font-display text-xl font-bold">Ad<span className="text-copper">Space</span></Link>
        <nav className="flex items-center gap-1 text-sm">
          <Link to="/browse" search={{}} className="rounded-md px-3 py-2 font-medium hover:bg-muted" activeProps={{ className: "text-primary" }}>Browse</Link>
          <Link to="/create-store" className="rounded-md bg-primary px-2 py-2 font-semibold text-primary-foreground hover:bg-primary/90">Create a Store</Link>
          <Link to="/dashboard" className="rounded-md px-2 py-2 font-medium hover:bg-muted">Account</Link>
          <NotificationBell />
          <Link to="/how-it-works" className="hidden rounded-md px-3 py-2 font-medium hover:bg-muted sm:block" activeProps={{ className: "text-primary" }}>How it works</Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-ink text-ink-foreground">
      <div className="container-page flex flex-col gap-2 py-8 text-sm sm:flex-row sm:justify-between">
        <span className="font-display font-semibold">AdSpace — On-Demand Social Advertising</span>
        <span className="opacity-70">Made for Zambia · Prices in Kwacha (ZMW)</span>
      </div>
    </footer>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  return (<div className="flex min-h-screen flex-col"><SiteHeader /><main className="flex-1">{children}</main><SiteFooter /></div>);
}
