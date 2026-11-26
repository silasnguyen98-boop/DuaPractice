import {lazy,Suspense} from 'react'
import GardenPanel from './GardenPanel'
import type useLearningRoute from './useLearningRoute'
import './RankingPopup.css'
const LeaderboardPage=lazy(()=>import('./LeaderboardPage'))
export default function RankingPopup({route,onClose,initialRanking}:{route:ReturnType<typeof useLearningRoute>;onClose:()=>void;initialRanking?:'level'|'wealth'}){
 return <GardenPanel title="Bảng xếp hạng" className="ranking-popup" onClose={onClose}><Suspense fallback={<p className="ranking-popup-loading" role="status">Đang mở bảng xếp hạng…</p>}><LeaderboardPage embedded initialRanking={initialRanking} language={route.language} onLanguage={route.setLanguage} onSection={route.setSection}/></Suspense></GardenPanel>
}
