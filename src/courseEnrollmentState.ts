import type {GraphicKind} from './CourseCoverGraphic'
export type TheoryCourseInfo = {section?:'theory'|'practice';group?:'data-literacy'|'domain'|'mindset'|'tools'|'cases'|'interview'|'advanced';graphic?:GraphicKind|null;id:string;course:string;title:string;description:string;tag:string;level:string;visible:boolean;sortOrder:number}
import { createContext, useContext } from 'react'
export type EnrollmentStatus = 'pending' | 'approved' | 'rejected'
export type CoursePolicy = { originalPriceVnd?: number; earlyPriceVnd?: number; discountBefore?: string; offerActive?: boolean; participantCount?: number; isPopular?: boolean; participantAvatars?: string[]; id: string; title: string; kind: string; path: string; mode: 'open' | 'approval'; pricing?: 'free' | 'members' | 'paid' | null; priceVnd?: number | null }
export type ClassCohort = CoursePolicy & { startDate: string; scheduleLabel: string; timeLabel: string; visible: boolean }
export function isClassCohort(course: CoursePolicy): course is ClassCohort {
  return course.id.startsWith('classes/') && 'startDate' in course
}
export type Enrollment = { giftAccess?: boolean; expiresAt?:number; needsZaloPhone?: boolean; course: string; enrolledAt: number; status: EnrollmentStatus; reviewedAt?: number | null }
export type EnrollmentState = { theoryCards?: TheoryCourseInfo[]; practiceCards?: TheoryCourseInfo[]; courses: CoursePolicy[]; enrollments: Enrollment[]; loading: boolean; error: string; reload: () => void; enroll: (course: string, zaloPhone?: string, availability?: string) => Promise<void> }
export const CourseEnrollmentContext = createContext<EnrollmentState | null>(null)
export function useCourseEnrollment() {
  const value = useContext(CourseEnrollmentContext)
  if (!value) throw new Error('CourseEnrollmentProvider is required')
  return value
}
