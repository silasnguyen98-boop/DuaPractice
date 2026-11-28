import { duaChestRanges } from '../shared/dua-chest-ranges.mjs'
import { duaScale, formatDua } from './duaCurrency.mjs'

const specialRewards = {
  14: 'Học bổng 5%',
  21: 'Plus 1 ngày',
  28: 'Học bổng 10%',
}
const goldDays = new Set([3, 5, 17])
const diamondDays = new Set([7, 10, 24])

export function monthlyAttendanceChest(day) {
  if (specialRewards[day]) return null
  if (diamondDays.has(day)) return 'diamond'
  if (goldDays.has(day)) return 'gold'
  return 'wood'
}

export function monthlyAttendanceReward(day, amount) {
  if (specialRewards[day]) return specialRewards[day]
  const { min, max } = duaChestRanges[monthlyAttendanceChest(day)]
  const coins = amount === undefined
    ? `${formatDua(min * duaScale)} đến ${formatDua(max * duaScale)} DUA`
    : `${formatDua(amount)} DUA`
  return day === 7 ? `Khung Mầm xanh + ${coins}` : coins
}
