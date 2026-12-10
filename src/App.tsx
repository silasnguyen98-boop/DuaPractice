import DuaSpendingFeedback from './DuaSpendingFeedback'
import TeamBattleEngagement from './TeamBattleEngagement'
import MonthlyAttendance from './MonthlyAttendance'
import ArenaAccessGate from './ArenaAccessGate'
import StudyGardenRewards from './StudyGardenRewards'
import SiteFooter from './SiteFooter'
import CourseAccessGate from './CourseAccessGate'
const CourseIntroduction=lazy(()=>import('./CourseIntroduction'))
import UnifiedClassroom from './UnifiedClassroom'
import { lazy, Suspense } from 'react'
import HomePage from './HomePage'
import LoadingScreen from './LoadingScreen'
import useLearningRoute from './useLearningRoute'
import './App.css'
import LearningProgressProvider from './LearningProgress'
const TeamBattle=lazy(()=>import('./TeamBattle'))
const KnowledgeWorld = lazy(() => import('./KnowledgeWorld'))
const PetRoom=lazy(()=>import('./PetRoom'))
const ShopPage = lazy(() => import('./ShopPage'))
const DuaArena = lazy(() => import('./DuaArena'))
const MemberProfile = lazy(() => import('./MemberProfile'))
const EventsPage = lazy(() => import('./EventsPage'))
const DataChallenges = lazy(() => import('./DataChallenges'))
const QuizPage = lazy(() => import('./QuizPage'))
const MissionsPage = lazy(() => import('./MissionsPage'))
const FeedbackEvent=lazy(()=>import('./FeedbackEvent'))
const GiftClaimPage = lazy(() => import('./GiftClaimPage'))
const GardenPage = lazy(() => import('./GardenPage'))
const ElearningPage = lazy(() => import('./ElearningPage'))
const DomainKnowledgeCourse = lazy(() => import('./DomainKnowledgeCourse'))
const ResourcesPage = lazy(() => import('./ResourcesPage'))
const LearningAppRoot = lazy(() => import('./LearningAppRoot'))
const TheoryLibrary=lazy(()=>import('./TheoryLibrary'))
const ProfilePage=lazy(()=>import('./ProfilePage'))
const LeaderboardPage=lazy(()=>import('./LeaderboardPage'))
const GeneralPage=lazy(()=>import('./GeneralPage'))
export default function App() {
  const route = useLearningRoute()
  return <TeamBattleEngagement><DuaSpendingFeedback/><MonthlyAttendance/><StudyGardenRewards route={route}/><AppContent route={route}/></TeamBattleEngagement>
}
function AppContent({route}:{route:ReturnType<typeof useLearningRoute>}) {
  if (route.section === 'team-battle') return <Suspense fallback={<LoadingScreen/>}><TeamBattle route={route}/><SiteFooter/></Suspense>
  if (route.section === 'pet-room') return <Suspense fallback={<LoadingScreen message="Đang mở Tiệm Trà Dứa…"/>}><PetRoom route={route}/></Suspense>
  if (route.section === 'shop') return <Suspense fallback={<LoadingScreen/>}><ShopPage route={route}/><SiteFooter/></Suspense>
  if (route.section === 'world') return <Suspense fallback={<LoadingScreen message="Đang mở bản đồ…"/>}><KnowledgeWorld route={route}/></Suspense>
  if (route.section === 'arena') return <ArenaAccessGate route={route}><Suspense fallback={<LoadingScreen/>}><DuaArena route={route}/><SiteFooter/></Suspense></ArenaAccessGate>
  if (route.section === 'member') return <Suspense fallback={<LoadingScreen/>}><MemberProfile key={route.memberId} route={route}/><SiteFooter/></Suspense>
  if (route.section === 'events') return <Suspense fallback={<LoadingScreen message="Đang mở sự kiện…"/>}><EventsPage route={route}/><SiteFooter/></Suspense>
  if (route.section === 'data-challenges') return <Suspense fallback={<LoadingScreen/>}><DataChallenges route={route}/><SiteFooter/></Suspense>
  if (route.section === 'feedback') return <Suspense fallback={<LoadingScreen/>}><FeedbackEvent route={route}/><SiteFooter/></Suspense>
  if (route.section === 'quiz') return <Suspense fallback={<LoadingScreen/>}><QuizPage route={route}/><SiteFooter/></Suspense>
  if (route.section === 'missions') return <Suspense fallback={<LoadingScreen/>}><MissionsPage route={route}/><SiteFooter/></Suspense>
  if (route.section === 'claim') return <Suspense fallback={<LoadingScreen/>}><GiftClaimPage key={route.claimToken} route={route}/><SiteFooter/></Suspense>
  if (route.section === 'garden') return <Suspense fallback={<LoadingScreen/>}><GardenPage route={route}/></Suspense>
  if (route.section === 'elearning') return <Suspense fallback={<LoadingScreen/>}><LearningProgressProvider><UnifiedClassroom route={route}><ElearningPage key={route.elearningCourse ?? 'catalog'} route={route}/></UnifiedClassroom></LearningProgressProvider><SiteFooter/></Suspense>
  if (route.section === 'resources') return <Suspense fallback={<LoadingScreen message="Đang mở tài nguyên…"/>}><ResourcesPage route={route}/><SiteFooter/></Suspense>
  if (route.theoryCourse==='product-analytics' || route.theoryCourse==='operations-analytics' || route.theoryCourse==='ecommerce-analytics' || route.theoryCourse==='banking-analytics' || route.theoryCourse==='financial-analytics' || route.theoryCourse==='domain-knowledge' || route.theoryCourse==='data-driven-marketing') return <Suspense fallback={<LoadingScreen/>}><CourseAccessGate route={route}><LearningProgressProvider><UnifiedClassroom route={route}><DomainKnowledgeCourse key={route.theoryCourse} route={route}/></UnifiedClassroom></LearningProgressProvider></CourseAccessGate><SiteFooter/></Suspense>
  if (route.section === 'home') return <HomePage route={route} />
  const common={language:route.language,onLanguage:route.setLanguage,onSection:route.setSection}
  const overview=route.section==='library'?<TheoryLibrary key="theory-library" {...common}/>:
    route.section==='practice-library'?<TheoryLibrary key="practice-library" practice {...common}/>:
    route.section==='my-learning'?<ProfilePage {...common}/>:
    route.section==='profile'?<ProfilePage {...common}/>:
    route.section==='leaderboard'?<LeaderboardPage {...common}/>:
    ['gifts','upgrade','roadmap','community','courses'].includes(route.section)?<GeneralPage section={route.section as 'gifts'|'upgrade'|'roadmap'|'community'|'courses'} {...common}/>:null
  if(overview)return <Suspense fallback={<LoadingScreen/>}><CourseAccessGate route={route}><LearningProgressProvider>{overview}</LearningProgressProvider></CourseAccessGate><SiteFooter/></Suspense>

  return <><Suspense fallback={<LoadingScreen />}><CourseAccessGate route={route}><LearningProgressProvider><LessonPage route={route}/></LearningProgressProvider></CourseAccessGate></Suspense><SiteFooter/></>
}

function LessonPage({route}:{route:ReturnType<typeof useLearningRoute>}){
 const content=<UnifiedClassroom route={route}><LearningAppRoot route={route}/></UnifiedClassroom>
 return new URLSearchParams(window.location.search).get('intro')==='1'?<CourseIntroduction route={route}>{content}</CourseIntroduction>:content
}
