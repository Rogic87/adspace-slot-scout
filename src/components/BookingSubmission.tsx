import { useEffect,useRef,useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { submitBooking } from '@/lib/bookings.functions';
import { saveBookingDraft,loadBookingDraft,clearBookingDraft } from '@/lib/booking-draft';
import { AccountForm } from './AccountForm';
import { BookingMaterialsForm } from './BookingMaterialsForm';
import { Dialog,DialogContent,DialogHeader,DialogTitle,DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
export function BookingSubmission({packageId}:{packageId:string}){const [busy,setBusy]=useState(false),[open,setOpen]=useState(false),[saved,setSaved]=useState(false),[error,setError]=useState('');const running=useRef(false);const navigate=useNavigate();const key=`booking:${packageId}`;
 async function finish(){if(running.current)return;running.current=true;setBusy(true);setError('');try{const form=await loadBookingDraft(key);if(!form)return;const {data}=await supabase.auth.getUser();if(!data.user){setOpen(true);return;}const result=await submitBooking({data:form});await clearBookingDraft(key);await navigate({to:'/bookings/$id',params:{id:result.id}});}catch(e){setError(e instanceof Error?e.message:'Could not submit. Your campaign is saved.');}finally{running.current=false;setBusy(false);}}
 useEffect(()=>{let active=true;loadBookingDraft(key).then(async form=>{if(!active||!form)return;setSaved(true);const {data}=await supabase.auth.getUser();if(data.user&&active)finish();}).catch(()=>{});return()=>{active=false;};},[key]);
 async function submit(form:FormData){form.set('package_id',packageId);form.set('submission_key',crypto.randomUUID());await saveBookingDraft(key,form);setSaved(true);await finish();}
 return <>{saved&&<div className="mt-4 border-l-2 border-primary pl-3"><p className="text-sm">Your prepared campaign is saved on this device.</p><Button variant="link" onClick={finish} disabled={busy}>Resume submission</Button></div>}<BookingMaterialsForm busy={busy} onSubmit={submit}/>{error&&<p role="alert" className="mt-4 text-destructive">{error}</p>}<Dialog open={open} onOpenChange={setOpen}><DialogContent><DialogHeader><DialogTitle>Submit your first booking</DialogTitle><DialogDescription>Your campaign and attachments are saved. Create an account or log in to send the request.</DialogDescription></DialogHeader><AccountForm role="advertiser" returnPath={typeof window==='undefined'?'/auth':window.location.pathname+window.location.search} onSignedIn={()=>{setOpen(false);finish();}}/></DialogContent></Dialog></>;
}
