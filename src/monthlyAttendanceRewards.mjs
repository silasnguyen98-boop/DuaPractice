import {formatDua} from './duaCurrency.mjs'

export const monthlyAttendanceDuaAmount = day => (day + 4) * 100_000

export function monthlyAttendanceReward(day) {
 const milestone = {
  7: 'Khung Mầm xanh',
  14: 'Học bổng 5%',
  21: 'Plus 1 ngày',
  28: 'Học bổng 10%',
 }[day]
 return milestone ?? `${formatDua(monthlyAttendanceDuaAmount(day))} DUA`
}
