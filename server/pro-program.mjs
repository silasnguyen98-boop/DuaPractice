export function proParticipantMilestone(count) {
  if (!Number.isSafeInteger(count) || count < 10) return 0
  const base = 10 ** Math.floor(Math.log10(count))
  return count >= 5 * base ? 5 * base : count >= 2 * base ? 2 * base : base
}
