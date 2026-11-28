import { randomInt } from 'node:crypto'
import { duaChestRanges } from '../shared/dua-chest-ranges.mjs'
import { duaScale } from '../src/duaCurrency.mjs'

export function rollDuaChest(tier) {
  const { min, max } = duaChestRanges[tier]
  return randomInt(min, max + 1) * duaScale
}
