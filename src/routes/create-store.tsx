import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AccountForm } from "@/components/AccountForm";
import { useAppUser } from "@/components/SessionContext";
import { enrollAccount } from "@/lib/account.functions";
import { CATEGORIES, MARKETS, PLATFORMS, type Platform } from "@/lib/listings";
import { slugify } from "@/lib/slug";
import { clearDraft, draftProblems, emptyDraft, loadDraft, saveDraft, type StoreDraft } from "@/lib/store-draft";
import { findFreeSlug } from "@/lib/slug";
import { isSlugTaken, publishDraft } from "@/lib/publish-store";

const PENDING = "adspace.publishPending";

export const Route = createFileRoute("/create-store")({
  head: () => ({ meta: [
    { title: "Create your advertising store — AdSpace" },
    { name: "description", content: "Set up your AdSpace store with fixed Kwacha prices for stories, reels, posts and more. Publish your social advertising store." },
    { property: "og:title", content: "Create your advertising store — AdSpace" },
    { property: "og:description", content: "List your social pages and fixed ad prices. Publish your social advertising store." },
  ] }),
  ssr: false,
  component: CreateStore,
});

const sel = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm";

function CreateStore() {
  const navigate = useNavigate();
  const user = useAppUser();
  const [profilePhoto,setProfilePhoto] = useState<File|null>(null);
  const [coverPhoto,setCoverPhoto] = useState<File|null>(null);
  const [draft, setDraft] = useState<StoreDraft>(() => loadDraft() ?? emptyDraft());
  const [slugPreview, setSlugPreview] = useState("");
  const [signInOpen, setSignInOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const ran = useRef(false);

  useEffect(() => { saveDraft(draft); }, [draft]);

  useEffect(() => {
    const base = slugify(draft.name);
    if (!base) { setSlugPreview(""); return; }
    const t = setTimeout(() => { findFreeSlug(draft.name, isSlugTaken).then(setSlugPreview).catch(() => setSlugPreview(base)); }, 400);
    return () => clearTimeout(t);
  }, [draft.name]);

  const doPublish = useCallback(async () => {
    const d = loadDraft() ?? draft;
    const { data } = await supabase.auth.getUser();
    if (!data.user) { setSignInOpen(true); return; }
    setPublishing(true);
    try {
      await enrollAccount({data:{role:"page_owner",name:""}});
      const slug = await publishDraft(d, data.user.id, {profile:profilePhoto,cover:coverPhoto});
      sessionStorage.removeItem(PENDING);
      clearDraft();
      navigate({ to: "/store/$slug", params: { slug }, search: { published: true } });
    } catch (e) {
      console.error(e);
      toast.error("Publishing failed. Your details are saved — please try again.");
    } finally { setPublishing(false); }
  }, [draft, navigate, profilePhoto, coverPhoto]);

  // Returning from sign-in with a pending publish: publish automatically.
  useEffect(() => {
    if (ran.current || sessionStorage.getItem(PENDING) !== "1") return;
    ran.current = true;
    supabase.auth.getUser().then(({ data }) => { if (data.user) doPublish(); });
  }, [doPublish]);

  function onPublish() {
    const p = draftProblems(draft);
    setErrors(p);
    if (p.length) { window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    saveDraft(draft);
    sessionStorage.setItem(PENDING, "1");
    doPublish();
  }

  const set = <K extends keyof StoreDraft>(k: K, v: StoreDraft[K]) => setDraft((d) => ({ ...d, [k]: v }));

  if (!user) return <div className="container-page max-w-md py-10"><h1 className="text-3xl font-bold">Open your advertising store</h1><div className="mt-6"><AccountForm role="page_owner" returnPath="/create-store" onSignedIn={()=>{}} /></div></div>;
  return (
    <div className="container-page max-w-3xl py-10">
      <h1 className="font-display text-3xl font-bold sm:text-4xl">Create your store</h1>
      <p className="mt-2 text-muted-foreground">Set up your store and rate card. Your progress is saved on this device.</p>

      {errors.length > 0 && (
        <div role="alert" className="mt-6 rounded-md border border-destructive/40 bg-destructive/5 p-4 text-sm">
          <p className="font-semibold text-destructive">Almost there:</p>
          <ul className="mt-1 list-disc pl-5">{errors.map((e) => <li key={e}>{e}</li>)}</ul>
        </div>
      )}

      <section className="mt-8 space-y-4">
        <h2 className="font-display text-xl font-semibold">Store details</h2>
        <div><Label htmlFor="name">Store name</Label><Input id="name" value={draft.name} maxLength={80} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Rogic Media" /></div>
        <div className="rounded-md bg-muted p-3 text-sm">
          <span className="text-muted-foreground">Your store link: </span>
          <span className="font-semibold">{typeof window !== "undefined" ? window.location.host : "adspace"}/store/{slugPreview || "your-store-name"}</span>
          <p className="mt-1 text-xs text-muted-foreground">Created from your store name. It stays the same even if you rename the store later.</p>
        </div>
        <div><Label htmlFor="desc">Description</Label><Textarea id="desc" value={draft.description} maxLength={1000} onChange={(e) => set("description", e.target.value)} placeholder="What your pages are about and who follows them" /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><Label htmlFor="cat">Category</Label><select id="cat" className={sel} value={draft.category} onChange={(e) => set("category", e.target.value)}><option value="">Choose…</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div><Label htmlFor="mkt">Main audience location</Label><select id="mkt" className={sel} value={draft.market} onChange={(e) => set("market", e.target.value)}>{MARKETS.map((c) => <option key={c}>{c}</option>)}</select></div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2"><label className="text-sm">Profile image<Input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setProfilePhoto(e.target.files?.[0]??null)} /></label><label className="text-sm">Cover image<Input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setCoverPhoto(e.target.files?.[0]??null)} /></label></div>
        <div><Label>Campaign terms</Label><Textarea value={draft.terms??""} onChange={e=>set("terms",e.target.value)} maxLength={5000}/></div>
        <div><Label>Public contact information (optional)</Label><Input value={draft.public_contact??""} onChange={e=>set("public_contact",e.target.value)} maxLength={300}/></div>
        <div><Label htmlFor="aud">Audience information</Label><Input id="aud" value={draft.audience} maxLength={200} onChange={(e) => set("audience", e.target.value)} placeholder="e.g. 120k followers, adults 18–35, 60% female" /></div>
      </section>

      <section className="mt-10 space-y-3">
        <h2 className="font-display text-xl font-semibold">Your social pages</h2>
        {draft.socials.map((s, i) => (
          <div key={i} className="flex gap-2">
            <select aria-label="Platform" className={`${sel} w-44`} value={s.platform} onChange={(e) => set("socials", draft.socials.map((x, j) => j === i ? { ...x, platform: e.target.value as Platform } : x))}>{PLATFORMS.map((p) => <option key={p}>{p}</option>)}</select>
            <Input aria-label="Page link" value={s.url} placeholder="https://facebook.com/yourpage" onChange={(e) => set("socials", draft.socials.map((x, j) => j === i ? { ...x, url: e.target.value } : x))} />
            {draft.socials.length > 1 && <Button type="button" variant="ghost" size="icon" aria-label="Remove page" onClick={() => set("socials", draft.socials.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></Button>}
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" onClick={() => set("socials", [...draft.socials, { platform: PLATFORMS[0] ?? "Facebook", url: "" }])}><Plus className="h-4 w-4" />Add another page</Button>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-xl font-semibold">Rate card (fixed prices)</h2>
        <p className="text-sm text-muted-foreground">Prices are fixed — advertisers book at the price you set.</p>
        <div className="mt-4 space-y-3">
          {draft.packages.map((p, i) => {
            const upd = (patch: Partial<typeof p>) => set("packages", draft.packages.map((x, j) => j === i ? { ...x, ...patch } : x));
            return (
              <div key={p.format} className={`rounded-lg border border-border p-4 ${p.enabled ? "bg-card" : "bg-muted/50 opacity-70"}`}>
                <label className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={p.enabled} onChange={(e) => upd({ enabled: e.target.checked })} />{p.format}</label>
                {p.enabled && (
                  <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_2fr]">
                    <div><Label>Price (K)</Label><Input inputMode="decimal" value={p.price} onChange={(e) => upd({ price: e.target.value.replace(/[^0-9.]/g, "") })} placeholder="500" /></div>
                    <div><Label>Slots available</Label><Input inputMode="numeric" value={p.slots} onChange={(e) => upd({ slots: e.target.value.replace(/\D/g, "") })} /></div>
                    <div><Label>Description</Label><Input value={p.description} maxLength={200} onChange={(e) => upd({ description: e.target.value })} placeholder="What the advertiser gets" /></div>
                    <div><Label>Duration / deliverables</Label><Input value={p.duration??""} onChange={e=>upd({duration:e.target.value})}/></div><div><Label>Additional conditions</Label><Input value={p.conditions??""} onChange={e=>upd({conditions:e.target.value})}/></div><div className="sm:col-span-3"><Label>Requirements</Label><Input value={p.requirements} maxLength={300} onChange={(e) => upd({ requirements: e.target.value })} placeholder="e.g. 1080×1920 image or video under 60s" /></div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Button size="lg" onClick={onPublish} disabled={publishing}>{publishing ? "Publishing…" : "Publish Store"}</Button>
        <Button size="lg" variant="ghost" onClick={() => { if (confirm("Clear this form?")) { clearDraft(); setDraft(emptyDraft()); } }}>Start over</Button>
      </div>

      <Dialog open={signInOpen} onOpenChange={setSignInOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create your AdSpace account</DialogTitle>
            <DialogDescription>Sign in to publish and manage your advertising store. Your store details are kept.</DialogDescription>
          </DialogHeader>
          <AccountForm role="page_owner" returnPath="/create-store" onSignedIn={() => { setSignInOpen(false); doPublish(); }} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
