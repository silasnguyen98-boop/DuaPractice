import {ArrowLeft} from 'lucide-react'
import {lazy,Suspense} from 'react'
import LoadingScreen from './LoadingScreen'
const TheoryLibrary=lazy(()=>import('./TheoryLibrary'))
import type {LearningRoute} from './routeModel'
const Pl300Guide=lazy(()=>import('./Pl300Guide'))
const HackerRankSqlGuide=lazy(()=>import('./HackerRankSqlGuide'))
export default function CertificationPage({language,guide,onLanguage,onSection}:{guide?:string;onGuide:(guide?:string)=>void;language:LearningRoute['language'];onLanguage:(language:LearningRoute['language'])=>void;onSection:(section:LearningRoute['section'])=>void}) {
 const backLink=<a className="hr-guide-back" href="/theory?group=certification"><ArrowLeft size={16}/>Quay lại luyện thi chứng chỉ</a>
 if(guide==='power-bi')return <Suspense fallback={<LoadingScreen message="Đang mở hướng dẫn PL-300…"/>}><Pl300Guide backLink={backLink} onLanguage={onLanguage} onSection={onSection}/></Suspense>
 if(guide?.startsWith('hackerrank-sql'))return <Suspense fallback={<LoadingScreen message="Đang mở hướng dẫn SQL…"/>}><HackerRankSqlGuide backLink={backLink} onLanguage={onLanguage} onSection={onSection}/></Suspense>
 return <Suspense fallback={<LoadingScreen/>}><TheoryLibrary language={language} onLanguage={onLanguage} onSection={onSection} initialGroup="certification"/></Suspense>
}
