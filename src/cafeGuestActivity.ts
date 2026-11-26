export const cafeGuestPoolSize = 17

// The groups follow the order of the character list in CafeGuests.
const speciesGroups = [
  [0, 2, 8, 12, 14, 16],
  [1, 5, 9, 11],
  [3, 7],
  [4, 13],
  [6, 15],
  [10],
]

function mix(value: number) {
  value = Math.imul(value ^ (value >>> 16), 0x45d9f3b)
  value = Math.imul(value ^ (value >>> 16), 0x45d9f3b)
  return (value ^ (value >>> 16)) >>> 0
}

export function cafeGuestPresent(index: number, time: number) {
  const minute = Math.floor(time / 60000)
  const group = speciesGroups.findIndex(members => members.includes(index))
  if (group < 0) return false
  const firstGroup = mix(Math.floor(minute / 7)) % speciesGroups.length
  const visitors = 2 + mix(Math.floor(minute / 3)) % 4
  const position = (group - firstGroup + speciesGroups.length) % speciesGroups.length
  if (position >= visitors) return false
  const members = speciesGroups[group]
  const visit = Math.floor((minute + group * 3) / (8 + group))
  return members[mix(visit + group * 193) % members.length] === index
}

export function cafeGuestAnswerCount(roundId: number, closedAt: number) {
  const participation = 38 + mix(roundId) % 47
  let count = 0
  for (let index = 0; index < cafeGuestPoolSize; index++) {
    if (cafeGuestPresent(index, closedAt) && mix(roundId * 37 + index * 389) % 100 < participation) count++
  }
  return count
}
