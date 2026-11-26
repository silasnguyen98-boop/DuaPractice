export type BattleRound={id:string;title:string;teamA:string;teamB:string;startsAt:number;endsAt:number;capacity:number;minXp:number;prizePool:number;settledAt:number|null;winner:'a'|'b'|'tie'|null}
export type BattleTeam={key:'a'|'b';name:string;canJoin:boolean;xp?:number;averageXp?:number;activeMembers?:number;roster?:{rank:number|null;rankChange?:number|null;isNew?:boolean;name:string;xp:number;isMe:boolean;reward:number;eligible:boolean;tier:string|null}[];contributors?:{rank:number;rankChange?:number|null;isNew?:boolean;name:string;xp:number;isMe:boolean;reward:number;eligible:boolean;tier:string|null}[];leaders?:{rank:number;name:string;xp:number;isMe:boolean;reward:number}[]}
export type Battle=BattleRound&{status:'registration'|'live'|'finished';teams:BattleTeam[];me:{team:'a'|'b';xp?:number;eligible:boolean;reward:number}|null;distributed:number}
export type BattleData={rounds:BattleRound[];battle:Battle|null;serverTime:number}
export const battleNumber=(n:number)=>n.toLocaleString('vi-VN')
export const battleDate=(n:number)=>new Date(n).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})
export const battleMascot=(team:'a'|'b')=>`/images/team-battle/${team==='a'?'dua-angel':'dua-devil'}.svg?v=3`

export const battleQuote=(team:'a'|'b')=>team==='a'?'Về đây, tui gánh!':'Bài khó? Bổ luôn!'

export const battleAverage=(value:number)=>value.toLocaleString('vi-VN',{minimumFractionDigits:0,maximumFractionDigits:2})
