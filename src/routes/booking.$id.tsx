import { ClientOnly,createFileRoute } from '@tanstack/react-router';
import { queryOptions,useSuspenseQuery } from '@tanstack/react-query';
import { Suspense,useEffect,useState } from 'react';
import { BookingDetails,BookingHistory } from '@/components/BookingDetails';
import { getGuestBooking } from '@/lib/bookings.functions';
import { pageHead } from '@/lib/metadata';
export const Route=createFileRoute('/booking/$id')({head:()=>pageHead('Legacy private booking','Read-only tracking for an existing private AdSpace booking.'),component:()=> <ClientOnly><LegacyBooking/></ClientOnly>});
function LegacyBooking(){const {id}=Route.useParams(),[token,setToken]=useState<string|null>(null);useEffect(()=>{setToken(window.location.hash.slice(1));},[]);if(token===null)return <p className="container-page py-10">Loading…</p>;if(!/^[a-f0-9]{64}$/.test(token))return <p className="container-page py-10">Open your original private booking link.</p>;return <Suspense fallback={<p className="container-page py-10">Loading booking…</p>}><Tracking id={id} token={token}/></Suspense>;}
function Tracking({id,token}:{id:string;token:string}){const {data:b}=useSuspenseQuery(queryOptions({queryKey:['legacy-booking',id,token],queryFn:()=>getGuestBooking({data:{id,token}})}));return <div className="container-page max-w-3xl py-10"><BookingDetails booking={b}/><BookingHistory booking={b}/></div>;}
