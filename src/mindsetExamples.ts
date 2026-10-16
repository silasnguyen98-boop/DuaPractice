export const mindsetRevenue = [
  { channel: 'Web', beforeOrders: 500, afterOrders: 300, sessions: 10000, aov: 200000 },
  { channel: 'App', beforeOrders: 500, afterOrders: 500, sessions: 20000, aov: 200000 },
]
export const simpsonExample = [
  { group: 'Khách mới', before: { buyers: 10, customers: 100 }, after: { buyers: 60, customers: 500 } },
  { group: 'Khách cũ', before: { buyers: 80, customers: 100 }, after: { buyers: 45, customers: 50 } },
]
export function simpsonRates(standardized: boolean) {
  return (['before', 'after'] as const).map(period => standardized
    ? simpsonExample.reduce((sum, row) => sum + .5 * row[period].buyers / row[period].customers, 0)
    : simpsonExample.reduce((sum, row) => sum + row[period].buyers, 0) / simpsonExample.reduce((sum, row) => sum + row[period].customers, 0))
}
export function pilotValue(probability: number) {
  const value = probability * 30 - 10
  const perfectInformation = probability * 20
  return { value, bestNow: Math.max(0, value), informationValue: perfectInformation - Math.max(0, value) }
}
export const paretoLosses = [48, 24, 12, 10, 6]
