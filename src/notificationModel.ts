export type NotificationAudience = 'all' | 'free' | 'vip' | 'pro' | 'admin'
export const notificationAudiences: Record<NotificationAudience,string> = {all:'Tất cả',free:'Free',vip:'VIP',pro:'Pro',admin:'Admin'}
export type NotificationDraft = {ctaLabel?:string; audience?:NotificationAudience; title:string; body:string; link:string}
export type RankingReward = {id:string;board:'level'|'wealth';productId:string;claimedAt:number|null;expiresAt:number|null;periodStart:number;periodEnd:number;points:number}
export type NotificationItem = NotificationDraft & {id:string; reward?:RankingReward; readCount?:number; publishedAt:number|null; createdAt:number; updatedAt:number; read:boolean}
export type NotificationFeed = {items:NotificationItem[]; total:number; page:number; pageSize:number; unreadCount:number; latestPublishedAt:number}
