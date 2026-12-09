import { useState,type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { validateFiles } from '@/lib/booking-contract';
type Materials={caption:string;links:string[];instructions:string;notes:string};
export function BookingMaterialsForm({initial,onSubmit,busy,revision=false}:{initial?:Materials;onSubmit:(form:FormData)=>Promise<void>;busy:boolean;revision?:boolean}){
 const [error,setError]=useState('');
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();setError('');const data=new FormData(e.currentTarget);try{validateFiles(data.getAll('files').filter((v):v is File=>typeof v!=='string'&&v.size>0));await onSubmit(data);}catch(e){setError(e instanceof Error?e.message:'Could not save.');}}
 return <form onSubmit={submit} className="mt-6 space-y-5">{!revision&&<div><Label htmlFor="campaign_name">Campaign name</Label><Input id="campaign_name" name="campaign_name" required minLength={2} maxLength={160}/></div>}
 <div><Label htmlFor="caption">Ad caption</Label><Textarea id="caption" name="caption" rows={5} maxLength={10000} defaultValue={initial?.caption}/></div>
 <div><Label htmlFor="files">Images or video</Label><Input id="files" name="files" type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime" className="h-auto py-2"/><p className="mt-1 text-xs text-muted-foreground">10 files maximum · 8 MB each · 20 MB total</p></div>
 <div><Label htmlFor="links">Material links</Label><Textarea id="links" name="links" rows={2} defaultValue={initial?.links.join('\n')}/></div>
 <div><Label htmlFor="instructions">Publishing instructions</Label><Textarea id="instructions" name="instructions" rows={2} maxLength={5000} defaultValue={initial?.instructions}/></div>
 <input type="hidden" name="notes" value={initial?.notes??''}/>
 {error&&<p role="alert" className="text-sm text-destructive">{error}</p>}<Button size="lg" className="w-full" disabled={busy}>{busy?'Saving…':revision?'Resubmit materials':'Book'}</Button></form>;
}
