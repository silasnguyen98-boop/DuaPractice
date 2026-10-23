import ArenaAccessGate from './ArenaAccessGate'
import StudyGardenRewards from './StudyGardenRewards'
import SiteFooter from './SiteFooter'
import CourseAccessGate from './CourseAccessGate'
import CourseIntroduction from './CourseIntroduction'
import UnifiedClassroom from './UnifiedClassroom'
import { lazy, Suspense } from 'react'
import HomePage from './HomePage'
import LoadingScreen from './LoadingScreen'
import useLearningRoute from './useLearningRoute'
import './App.css'
import LearningProgressProvider from './LearningProgress'
const KnowledgeWorld = lazy(() => import('./KnowledgeWorld'))
const ShopPage = lazy(() => import('./ShopPage'))
const DuaArena = lazy(() => import('./DuaArena'))
const MemberProfile = lazy(() => import('./MemberProfile'))
const CommunityMissions = lazy(() => import('./CommunityMissions'))
const GiftClaimPage = lazy(() => import('./GiftClaimPage'))
const GardenPage = lazy(() => import('./GardenPage'))
const ElearningPage = lazy(() => import('./ElearningPage'))
const DomainKnowledgeCourse = lazy(() => import('./DomainKnowledgeCourse'))
const ResourcesPage = lazy(() => import('./ResourcesPage'))
const LearningAppRoot = lazy(() => import('./LearningAppRoot'))
export default function App() {
  const route = useLearningRoute()
  return <><StudyGardenRewards route={route}/><AppContent route={route}/></>
}
function AppContent({route}:{route:ReturnType<typeof useLearningRoute>}) {
  if (route.section === 'shop') return <Suspense fallback={<LoadingScreen/>}><ShopPage route={route}/><SiteFooter/></Suspense>
  if (route.section === 'world') return <Suspense fallback={<LoadingScreen message="Đang mở bản đồ…"/>}><KnowledgeWorld route={route}/></Suspense>
  if (route.section === 'arena') return <ArenaAccessGate route={route}><Suspense fallback={<LoadingScreen/>}><DuaArena route={route}/><SiteFooter/></Suspense></ArenaAccessGate>
  if (route.section === 'member') return <Suspense fallback={<LoadingScreen/>}><MemberProfile key={route.memberId} route={route}/><SiteFooter/></Suspense>
  if (route.section === 'missions') return <Suspense fallback={<LoadingScreen/>}><CommunityMissions route={route}/><SiteFooter/></Suspense>
  if (route.section === 'claim') return <Suspense fallback={<LoadingScreen/>}><GiftClaimPage key={route.claimToken} route={route}/><SiteFooter/></Suspense>
  if (route.section === 'garden') return <Suspense fallback={<LoadingScreen/>}><GardenPage route={route}/></Suspense>
  if (route.section === 'elearning') return <Suspense fallback={<LoadingScreen/>}><LearningProgressProvider><ElearningPage key={route.elearningCourse ?? 'catalog'} route={route}/></LearningProgressProvider><SiteFooter/></Suspense>
  if (route.section === 'resources') return <Suspense fallback={<LoadingScreen message="Đang mở tài nguyên…"/>}><ResourcesPage route={route}/><SiteFooter/></Suspense>
  if (route.theoryCourse==='product-analytics' || route.theoryCourse==='operations-analytics' || route.theoryCourse==='ecommerce-analytics' || route.theoryCourse==='banking-analytics' || route.theoryCourse==='financial-analytics' || route.theoryCourse==='domain-knowledge' || route.theoryCourse==='data-driven-marketing') return <Suspense fallback={<LoadingScreen/>}><CourseAccessGate route={route}><LearningProgressProvider><DomainKnowledgeCourse key={route.theoryCourse} route={route}/></LearningProgressProvider></CourseAccessGate><SiteFooter/></Suspense>
  if (route.section === 'home') return <HomePage route={route} />
  return <><Suspense fallback={<LoadingScreen />}><CourseAccessGate route={route}><LearningProgressProvider><CourseIntroduction route={route}><UnifiedClassroom route={route}><LearningAppRoot route={route} /></UnifiedClassroom></CourseIntroduction></LearningProgressProvider></CourseAccessGate></Suspense><SiteFooter/></>
}
