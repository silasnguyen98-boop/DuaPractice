import {useEffect, useState} from 'react'
import launchDates from './courseLaunchDates.json'
import {isNewCourse, NEW_COURSE_DURATION} from './courseLaunch.mjs'
import './CourseNewBadge.css'

const dates: Record<string, string> = launchDates

export default function CourseNewBadge({course}: {course: string}) {
  const openedAt = dates[course]
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const current = Date.now()
    if (!isNewCourse(openedAt, current)) return
    const timer = window.setTimeout(() => setNow(Date.now()), Date.parse(openedAt) + NEW_COURSE_DURATION - current)
    return () => window.clearTimeout(timer)
  }, [openedAt])
  if (!isNewCourse(openedAt, now)) return null
  return <span className="course-new-badge" title="Lớp mới mở trong 7 ngày qua">Mới</span>
}
