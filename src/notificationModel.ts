export type NotificationAudience = 'all' | 'free' | 'vip' | 'pro' | 'admin'
export const notificationAudiences: Record<NotificationAudience,string> = {all:'Tất cả',free:'Free',vip:'VIP',pro:'Pro',admin:'Admin'}
export type NotificationDraft = {ctaLabel?:string; audience?:NotificationAudience; title:string; body:string; link:string}
export type NotificationItem = NotificationDraft & {id:string; readCount?:number; publishedAt:number|null; createdAt:number; updatedAt:number; read:boolean}
export type NotificationFeed = {items:NotificationItem[]; total:number; page:number; pageSize:number; unreadCount:number; latestPublishedAt:number}
