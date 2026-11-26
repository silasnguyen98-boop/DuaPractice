export const RANKING_INTERVAL_MS=6*60*60*1000
const VIETNAM_OFFSET_MS=7*60*60*1000
export const rankingSlot=(now=Date.now())=>Math.floor((now+VIETNAM_OFFSET_MS)/RANKING_INTERVAL_MS)*RANKING_INTERVAL_MS-VIETNAM_OFFSET_MS
export const nextRankingUpdate=(now=Date.now())=>rankingSlot(now)+RANKING_INTERVAL_MS
