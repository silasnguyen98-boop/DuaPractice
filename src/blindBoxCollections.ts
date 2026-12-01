export const blindBoxCollections = {
  friends: { name: 'Dứa & Friend', volume: '01', mascot: 'rabbit' },
  data: { name: 'Biệt Đội Data', volume: '02', mascot: 'data-python' },
  noel: { name: 'Dứa Đêm Noel', volume: '03', mascot: 'noel-rudolph' },
  dreamers: { name: 'Những kẻ mộng mơ', volume: '04', mascot: 'dream-moon' },
  fallen: { name: 'Những kẻ phản diện', volume: '05', mascot: 'fallen-king' },
  choice: { name: 'Sự lựa chọn', volume: '06', mascot: 'choice-door' },
} as const

export type BlindBoxSeries = keyof typeof blindBoxCollections

export const releasedBlindBoxSeries = (Object.keys(blindBoxCollections) as BlindBoxSeries[])
  .sort((a, b) => Number(blindBoxCollections[b].volume) - Number(blindBoxCollections[a].volume))

export function blindBoxCollectionLink(series: BlindBoxSeries) {
  return `/shop?tab=pet&series=${series}`
}
