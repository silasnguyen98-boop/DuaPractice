export type OutfitSlot = 'top' | 'bottom' | 'accessory' | 'hair'
export type OutfitPieces = Partial<Record<OutfitSlot, string>>
export type CompanionOutfit = string | OutfitPieces
export const outfitSlots: OutfitSlot[]
export function wornPieces(outfit: CompanionOutfit | null | undefined): OutfitPieces
export function isDuaCharacter(species?: string | null): boolean
export function isDuaStarterStyle(species?: string | null): boolean
