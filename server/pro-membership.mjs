export const proDurations = [1, 3, 6, 12]
// Calendar months in Vietnam, clamped to the last valid day of the target month.
export function proExpiry(grantedAt, months) {
  if (!proDurations.includes(months)) throw new Error('INVALID_PRO_DURATION')
  const offset=7*60*60*1000, local=new Date(grantedAt+offset), day=local.getUTCDate()
  local.setUTCDate(1)
  local.setUTCMonth(local.getUTCMonth()+months)
  const last=new Date(Date.UTC(local.getUTCFullYear(),local.getUTCMonth()+1,0)).getUTCDate()
  local.setUTCDate(Math.min(day,last))
  return local.getTime()-offset
}
