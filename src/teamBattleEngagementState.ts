import {createContext,useContext} from 'react'
import type {Battle,BattleTeam} from './teamBattleModel'
export type Engagement={battle:Battle|null;prompt:'selection'|'result'|null;serverTime:number}
export const TeamBattleEngagementContext=createContext<{ready:boolean;suppressAttendance:boolean;data:Engagement|null}>({ready:true,suppressAttendance:false,data:null})
export const useTeamBattleEngagement=()=>useContext(TeamBattleEngagementContext)
export const ownTeam=(battle:Battle)=>battle.teams.find((team:BattleTeam)=>team.key===battle.me?.team)
