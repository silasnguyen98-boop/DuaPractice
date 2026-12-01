export const outfitSlots = ['top', 'bottom', 'accessory', 'hair']

export function wornPieces(outfit) {
  return typeof outfit === 'string' ? {top: outfit} : {...outfit}
}

export const isDuaCharacter = species => species === 'sprout' || /^(data|noel|dream|fallen|choice|zodiac|quiz)-/.test(species ?? '')
export const isDuaStarterStyle = species => species === 'data-starter-lime' || species === 'data-starter-sky'
