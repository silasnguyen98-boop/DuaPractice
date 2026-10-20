import LoadingScreen from './LoadingScreen'
import { lazy, Suspense } from 'react'
const UpgradePage = lazy(() => import('./UpgradePage'))
const ClassLearningPage = lazy(() => import('./ClassLearningPage'))
const RoadmapPage = lazy(() => import('./RoadmapPage'))
const CommunityPage = lazy(() => import('./CommunityPage'))
import type { LearningRoute } from './routeModel'

export default function GeneralPage({ section, language, onLanguage, onSection }: { section: 'upgrade' | 'roadmap' | 'community' | 'courses'; language: LearningRoute['language']; onLanguage: (language: LearningRoute['language']) => void; onSection: (section: LearningRoute['section']) => void }) {
  if (section === 'upgrade') return <Suspense fallback={<LoadingScreen message="Đang mở nâng cấp…"/>}><UpgradePage language={language} onLanguage={onLanguage} onSection={onSection}/></Suspense>
  if (section === 'roadmap') return <Suspense fallback={<LoadingScreen message="Đang mở lộ trình..."/>}><RoadmapPage language={language} onLanguage={onLanguage} onSection={onSection}/></Suspense>
  if (section === 'community') return <Suspense fallback={<LoadingScreen message="Đang mở cộng đồng…"/>}><CommunityPage language={language} onLanguage={onLanguage} onSection={onSection}/></Suspense>
  return <Suspense fallback={<LoadingScreen message="Đang mở lớp học…"/>}><ClassLearningPage language={language} onLanguage={onLanguage} onSection={onSection}/></Suspense>
}
