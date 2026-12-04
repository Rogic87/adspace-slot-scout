import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { todayZambia, validateFiles } from "@/lib/booking-contract";

type Materials = { caption: string; links: string[]; instructions: string; notes: string };
export function BookingMaterialsForm({ initial, onSubmit, busy, revision = false }: { initial?: Materials; onSubmit: (form: FormData) => Promise<void>; busy: boolean; revision?: boolean }) {
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); const data = new FormData(event.currentTarget);
    try { validateFiles(data.getAll("files").filter((v): v is File => typeof v !== "string" && v.size > 0)); await onSubmit(data); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not save. Please try again."); }
  }
  return <form onSubmit={submit} className="mt-6 space-y-5">
    {!revision && <><div className="space-y-2"><Label htmlFor="campaign_name">Campaign or business name</Label><Input id="campaign_name" name="campaign_name" required minLength={2} maxLength={160} /></div><div className="space-y-2"><Label htmlFor="publishing_date">Preferred publishing date</Label><Input id="publishing_date" name="publishing_date" type="date" required min={todayZambia()} /></div></>}
    <div className="space-y-2"><Label htmlFor="caption">Advertising post / caption</Label><Textarea id="caption" name="caption" rows={5} maxLength={10000} defaultValue={initial?.caption} /></div>
    <div className="space-y-2"><Label htmlFor="files">Images, graphics or video</Label><Input id="files" name="files" type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime" className="h-auto min-h-10 py-2" /><p className="text-xs text-muted-foreground">Up to 10 files · 8 MB per file · 20 MB total</p></div>
    <div className="space-y-2"><Label htmlFor="links">External material URLs</Label><Textarea id="links" name="links" rows={3} placeholder="https://…" defaultValue={initial?.links.join("\n")} /></div>
    <div className="space-y-2"><Label htmlFor="instructions">Campaign and publishing instructions</Label><Textarea id="instructions" name="instructions" rows={3} maxLength={5000} defaultValue={initial?.instructions} /></div>
    <div className="space-y-2"><Label htmlFor="notes">Additional notes</Label><Textarea id="notes" name="notes" rows={3} maxLength={5000} defaultValue={initial?.notes} /></div>
    {!revision && <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="materials_later" className="mt-1 accent-primary" />I have more materials to submit before payment.</label>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <Button size="lg" className="w-full" disabled={busy}>{busy ? "Saving…" : revision ? "Resubmit materials" : "Submit Booking"}</Button>
  </form>;
}