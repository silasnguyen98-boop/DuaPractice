import {hasCourseTier} from './courseMembership.mjs'
import type { LearningRoute } from './routeModel'
export type ProtectedAction = 'hackerrank-guide' | 'practice' | 'basic-practice' | 'certificate-guide' | 'ai' | 'run-example' | 'view-answer' | 'view-result'
export function routeAccess(route: LearningRoute): ProtectedAction | null {
  if (route.section === 'certification' && route.guide === 'hackerrank-sql') return 'hackerrank-guide'
  if (route.section === 'certification' && route.guide && route.guide !== 'hackerrank-sql') return 'certificate-guide'
  if(route.section==='practice'&&route.practiceCourse==='excel-functions')return 'basic-practice'
  if (route.section === 'practice') return !route.practiceCourse && ['python', 'sql'].includes(route.language) ? 'basic-practice' : 'practice'
  if (route.section === 'knowledge' && route.language === 'ai') return 'ai'
  return null
}
export const actionLabels: Record<ProtectedAction, string> = {
  'hackerrank-guide': 'xem hướng dẫn chứng chỉ HackerRank',
  'certificate-guide': 'xem hướng dẫn chứng chỉ',
  practice: 'làm bài thực hành', 'basic-practice': 'làm bài thực hành cơ bản', ai: 'học AI cho Data Analyst',
  'run-example': 'chạy thử code', 'view-answer': 'xem kết quả và giải thích', 'view-result': 'xem kết quả mô phỏng',
}

export function canUseAction(user: { role: string; hackerRankAccess?: boolean } | null, action: ProtectedAction) {
  if (!user) return false
  if(action==='view-answer')return ['plus','student','admin'].includes(user.role)
  if (action === 'hackerrank-guide') return user.hackerRankAccess === true
  if (action === 'practice') return hasCourseTier(user.role,'practice/')
  if (action === 'certificate-guide') return hasCourseTier(user.role,'certification/')
  return true
}
