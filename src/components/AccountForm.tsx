import { useState,type FormEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SignInButtons } from './SignInButtons';
import { enrollAccount } from '@/lib/account.functions';
export function AccountForm({role='advertiser',returnPath='/auth',onSignedIn}:{role?:'advertiser'|'page_owner';returnPath?:string;onSignedIn:()=>void}) {
 const [mode,setMode]=useState<'login'|'signup'|'recovery'>('signup'),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[error,setError]=useState('');
 async function finish(name=''){await enrollAccount({data:{role,name}});onSignedIn();}
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError('');setNotice('');const f=new FormData(e.currentTarget),email=String(f.get('email')),password=String(f.get('password')??''),name=String(f.get('name')??'');try{
 if(mode==='recovery'){const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:`${window.location.origin}/reset-password`});if(error)throw error;setNotice('Check your email for a password reset link.');return;}
 const result=mode==='signup'?await supabase.auth.signUp({email,password,options:{data:{full_name:name},emailRedirectTo:new URL(returnPath,window.location.origin).toString()}}):await supabase.auth.signInWithPassword({email,password});if(result.error)throw result.error;if(!result.data.session){setNotice('Check your email to confirm your account. Your campaign is saved on this device; return here after confirming.');return;}await finish(name);
 }catch(e){setError(e instanceof Error?e.message:'Sign-in failed.');}finally{setBusy(false);}}
 return <div className="space-y-4"><div className="flex gap-2"><Button variant={mode==='signup'?'default':'outline'} onClick={()=>setMode('signup')}>Create account</Button><Button variant={mode==='login'?'default':'outline'} onClick={()=>setMode('login')}>Log in</Button></div><form onSubmit={submit} className="space-y-4">{mode==='signup'&&<div><Label htmlFor="account-name">Your name</Label><Input id="account-name" name="name" required minLength={2} maxLength={100}/></div>}<div><Label htmlFor="account-email">Email address</Label><Input id="account-email" name="email" type="email" autoComplete="email" required/></div>{mode!=='recovery'&&<div><Label htmlFor="account-password">Password</Label><Input id="account-password" name="password" type="password" minLength={8} autoComplete={mode==='signup'?'new-password':'current-password'} required/></div>}<Button className="w-full" disabled={busy}>{busy?'Please wait…':mode==='signup'?'Create account':mode==='login'?'Log in':'Send reset link'}</Button></form><Button variant="link" size="sm" onClick={()=>setMode('recovery')}>Forgot password?</Button>{mode!=='recovery'&&<SignInButtons returnPath={returnPath} onSignedIn={()=>{finish().catch(()=>setError('Could not finish account setup.'));}}/>}{notice&&<p role="status" className="text-sm text-primary">{notice}</p>}{error&&<p role="alert" className="text-sm text-destructive">{error}</p>}</div>;
}
