import { createWorkflow } from '@lovable.dev/workflows-sdk';
export const deadlineReminders=createWorkflow({id:'deadline-reminders',version:'v1',description:'Notify advertisers and page owners about approaching and missed publication deadlines.'}).handler(async(ctx)=>{
 await ctx.step('check-deadlines',async()=>{const {supabaseAdmin}=await import('@/integrations/supabase/client.server');const {error}=await supabaseAdmin.rpc('launch_deadline_check');if(error)throw new Error('Could not check campaign deadlines.');return {checked:true};},{meta:{title:'Check publication deadlines',description:`Checks accepted and scheduled campaigns in AdSpace.
- Notifies both parties once when publication is due within 24 hours.
- Marks campaigns overdue when their deadline has passed without a screenshot.
- Notifies both parties about overdue campaigns.
- Does not collect payments or issue refunds.`}});
 return {checked:true};
});
