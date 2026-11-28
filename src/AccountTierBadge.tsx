import {Crown, ShieldCheck, Sparkles, Sprout} from 'lucide-react'

export type AccountTier = 'free' | 'plus' | 'pro' | 'admin'
const labels: Record<AccountTier, string> = {free: 'Free', plus: 'Plus', pro: 'Pro', admin: 'Admin'}
const icons = {free: Sprout, plus: Sparkles, pro: Crown, admin: ShieldCheck}

export function accountTierForUser(user?: {role?:string;plusExpiresAt?:number|null;proExpiresAt?:number|null}|null):AccountTier {
  const now = Date.now()
  if (user?.role === 'admin') return 'admin'
  if (user?.role === 'student' && (user.proExpiresAt == null || user.proExpiresAt > now)) return 'pro'
  if (user?.role === 'plus' && (user.plusExpiresAt == null || user.plusExpiresAt > now)) return 'plus'
  return 'free'
}

export function AccountTierIcon({tier,size=18}:{tier:AccountTier;size?:number}) {
  const Icon = icons[tier]
  return <Icon size={size} aria-hidden="true"/>
}

export default function AccountTierBadge({role, tier, showIcon=false}: {role?: string; tier?: AccountTier; showIcon?:boolean}) {
  const current = tier ?? accountTierForUser({role})
  return <small className={`account-tier account-tier-${current}`} aria-label={`Hạng tài khoản: ${labels[current]}`}>{showIcon&&<AccountTierIcon tier={current} size={14}/>} {labels[current]}</small>
}
