import { useState } from "react";
import { toast } from "sonner";
import { lovable } from "@/integrations/lovable/index";
import { Button } from "@/components/ui/button";

/** Social sign-in. Returns via onSignedIn when the session is set without a page redirect. */
export function SignInButtons({ returnPath, onSignedIn }: { returnPath: string; onSignedIn?: () => void }) {
  const [busy, setBusy] = useState<string | null>(null);
  async function go(provider: "google" | "apple") {
    setBusy(provider);
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}${returnPath}` });
    setBusy(null);
    if (result.error) { toast.error("Sign-in didn't complete. Please try again."); return; }
    if (result.redirected) return;
    onSignedIn?.();
  }
  return (
    <div className="grid gap-2">
      <Button type="button" variant="outline" disabled={!!busy} onClick={() => go("google")}>{busy === "google" ? "Opening Google…" : "Continue with Google"}</Button>
      <Button type="button" variant="outline" disabled={!!busy} onClick={() => go("apple")}>{busy === "apple" ? "Opening Apple…" : "Continue with Apple"}</Button>
      <Button type="button" variant="outline" disabled title="Facebook sign-in is being set up">Continue with Facebook (coming soon)</Button>
    </div>
  );
}
