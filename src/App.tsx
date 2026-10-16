import CourseAccessGate from './CourseAccessGate'
import { lazy, Suspense } from 'react'
import HomePage from './HomePage'
import LoadingScreen from './LoadingScreen'
import useLearningRoute from './useLearningRoute'
import './App.css'
import LearningProgressProvider from './LearningProgress'
const LearningAppRoot = lazy(() => import('./LearningAppRoot'))
export default function App() {
  const route = useLearningRoute()
  if (route.section === 'home') return <HomePage route={route} />
  return <Suspense fallback={<LoadingScreen />}><CourseAccessGate route={route}><LearningProgressProvider><LearningAppRoot route={route} /></LearningProgressProvider></CourseAccessGate></Suspense>
}
