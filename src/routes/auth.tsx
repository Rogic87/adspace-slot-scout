import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SignInButtons } from "@/components/SignInButtons";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [
    { title: "Page owner sign-in — AdSpace" },
    { name: "description", content: "Sign in to manage your AdSpace advertising store, packages and bookings." },
    { property: "og:title", content: "Page owner sign-in — AdSpace" },
    { property: "og:description", content: "Sign in to manage your AdSpace advertising store." },
  ] }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => { if (data.user) navigate({ to: "/dashboard", replace: true }); });
  }, [navigate]);
  return (
    <div className="container-page max-w-md py-16">
      <h1 className="font-display text-3xl font-bold">Page owner sign-in</h1>
      <p className="mt-2 text-muted-foreground">Manage your store, packages and booking requests. Advertisers don't need an account.</p>
      <div className="mt-6"><SignInButtons returnPath="/auth" onSignedIn={() => navigate({ to: "/dashboard" })} /></div>
    </div>
  );
}
