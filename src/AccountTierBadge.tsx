export type AccountTier = 'free' | 'plus' | 'pro' | 'admin'
const labels: Record<AccountTier, string> = {free: 'Free', plus: 'Plus', pro: 'Pro', admin: 'Admin'}

export default function AccountTierBadge({role, tier}: {role?: string; tier?: AccountTier}) {
  const current = tier ?? (role === 'admin' ? 'admin' : role === 'student' ? 'pro' : role === 'plus' ? 'plus' : 'free')
  return <small className={`account-tier account-tier-${current}`} aria-label={`Hạng tài khoản: ${labels[current]}`}>{labels[current]}</small>
}
