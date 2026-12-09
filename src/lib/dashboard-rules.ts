export function scopedBookings<T extends {owner_id:string;advertiser_id:string|null}>(rows:T[],userId:string,role:'advertiser'|'page_owner'){return rows.filter(b=>role==='page_owner'?b.owner_id===userId:b.advertiser_id===userId);}
export function estimatedShares(grossNgwee:number){const commission=Math.round(grossNgwee*0.15);return {commission,partner:grossNgwee-commission};}
