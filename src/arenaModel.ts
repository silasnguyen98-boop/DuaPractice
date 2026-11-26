export type ArenaReview={matchId:string;questions:{questionIndex:number;choice:number;answer:number;text:string;options:string[];explanation:string}[]}
export type ArenaChatMessage={id:string;name:string;text:string;at:number;isYou:boolean}
export type ArenaRoomId = 'math' | 'sql' | 'python' | 'logic' | 'powerbi' | 'excel' | 'technology' | 'strategy'
export type ArenaRoom = ArenaClock & { id: string; topicId?: ArenaRoomId; questionSetTitle?:string;hosted?:boolean;isOwner?:boolean;ownerName?:string;canStart?:boolean;selectedSource?:string;private?: boolean; custom?:boolean; title: string; description: string; color: string; activeCount?: number; count: number; questionCount: number; bankSize: number }
export type ArenaClock = { manualStart?:boolean; matchId: string; startsAt: number; endsAt: number; nextStartsAt: number; serverTime: number; phase: 'waiting' | 'question' | 'reveal' | 'results'; index: number }
export type ArenaBoardEntry = {rankChange?:number|null;isNew?:boolean;name: string; score: number; matches: number; rank: number; key: number; isYou: boolean}
export type ArenaLobby = { participants: {count: number; previews: {name: string; image: string | null}[]}; serverTime: number; rooms: ArenaRoom[]; communityRooms?:ArenaRoom[]; leaderboard: {snapshotAt?:number;nextUpdateAt?:number;comparisonAt?:number|null;entries: ArenaBoardEntry[]; currentUser: ArenaBoardEntry | null; total: number} }
export type ArenaState = ArenaClock & {
  chat?: ArenaChatMessage[]
  previousReview?: ArenaReview|null
  reward: {perCorrect: number; earned: number; roundEarned: number}
  roundHighlights?: { correctCount: number; fastestCorrect: { name: string; elapsedMs: number } | null }
  everyoneAnswered?: boolean; answeredCount?: number; totalPlayers?: number; room: ArenaRoom; joined: boolean; eligible: boolean; choice: number | null
  question: { text: string; options: string[]; answer?: number; explanation?: string } | null
  leaderboard: { name: string; score: number; rank: number; isYou: boolean; key: number }[]
  me: { score: number; rank: number } | null
}
export type ArenaQuestionSet={id:string;title:string;questions:{text:string;options:string[];answer:number;explanation:string}[]}
