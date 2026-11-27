// Ranks belong to the collection and stay stable if the shop changes its price.
export function blindBoxRank(series?: string) {
  if (series === 'personality') return 'C'
  if (series === 'dreamers') return 'D'
  if (series === undefined || series === 'friends' || series === 'data') return 'E'
}
