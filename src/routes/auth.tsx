import { createFileRoute,useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { AccountForm } from '@/components/AccountForm';
import { pageHead } from '@/lib/metadata';
export const Route=createFileRoute('/auth')({validateSearch:(s:Record<string,unknown>):{role?:"page_owner"|"advertiser";next?:string}=>({role:s['role']==='page_owner'?'page_owner' as const:'advertiser' as const,next:typeof s['next']==='string'&&s['next'].startsWith('/')&&!s['next'].startsWith('//')?s['next']:'/dashboard'}),head:()=>pageHead('Your account','Log in or create your AdSpace account to submit bookings and manage advertising stores.'),component:AuthPage});
function AuthPage(){const {role="advertiser",next="/dashboard"}=Route.useSearch();const navigate=useNavigate();function finish(){window.location.assign(next);}useEffect(()=>{supabase.auth.getUser().then(({data})=>{if(data.user)finish();});},[next]);return <div className="container-page max-w-md py-12"><h1 className="font-display text-3xl font-bold">Your AdSpace account</h1><div className="mt-6"><AccountForm role={role} returnPath={`/auth?role=${role}&next=${encodeURIComponent(next)}`} onSignedIn={finish}/></div></div>;}
