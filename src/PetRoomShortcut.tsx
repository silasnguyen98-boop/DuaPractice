import CompanionArt from './CompanionArt'
import type {Companion} from './LearningCompanion'

export default function PetRoomShortcut({pet}: {pet: Companion | null}) {
  return <a
    className="companion-nav-button"
    href="/tiem-tra-dua"
    aria-label="Vào Tiệm Trà Dứa"
    title={pet?.species ? `Tiệm Trà Dứa · Đi cùng ${pet.name}` : 'Tiệm Trà Dứa'}
  >
    <CompanionArt
      species={pet?.species ?? 'cat'}
      outfit={pet?.cardId ? pet.outfits?.[pet.cardId] : undefined}
      mood={pet?.resting ? 'sleepy' : 'idle'}
    />
  </a>
}
