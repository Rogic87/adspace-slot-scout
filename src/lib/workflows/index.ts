import { registerWorkflows,defineSchedule,hourly } from '@lovable.dev/workflows-sdk';
import { deadlineReminders } from './deadline-reminders';
export default registerWorkflows({workflows:[deadlineReminders],triggers:[defineSchedule({id:'publication-deadlines',workflow:deadlineReminders,cadence:hourly(),timeZone:'Africa/Lusaka',input:{},overlapPolicy:'skip',enabled:true})]});
