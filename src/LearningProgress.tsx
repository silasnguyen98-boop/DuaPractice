/* oxlint-disable react/only-export-components */
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { useAuth } from './authState'
import { CheckCircle2 } from 'lucide-react'
import LoadingScreen from './LoadingScreen'
import LessonFeedback from './LessonFeedback'
import lessonOrder from '../server/ranking-catalog.json'
import lessonDuaRewards from './lessonDuaRewards.json'
import {formatDua} from './duaCurrency.mjs'
export type ProgressEntry = { course: string; lesson: string; code?: string | null; completed: boolean; completedAt?: number | null; updatedAt: number }
type ProgressState = { entries: ProgressEntry[]; update: (entry: Omit<ProgressEntry, 'updatedAt'>) => void; status: string; retry: () => void }
const Context = createContext<ProgressState | null>(null)
const keyOf = (entry: Pick<ProgressEntry, 'course' | 'lesson'>) => `${entry.course}:${entry.lesson}`
function stored<T>(key: string, fallback: T): T { try { return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback } catch { return fallback } }
export default function LearningProgressProvider({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  return loading ? <LoadingScreen message="Đang mở việc học của bạn..." /> : <ProgressSession key={user?.id ?? 'guest'} userId={user?.id} student={user?.role === 'plus' || user?.role === 'student' || user?.role === 'admin'}>{children}</ProgressSession>
}
function ProgressSession({ userId, student, children }: { userId?: string; student: boolean; children: ReactNode }) {
  const [entries, setEntries] = useState<ProgressEntry[]>([])
  const [ready, setReady] = useState(!userId)
  const [status, setStatus] = useState('')
  const [attempt, setAttempt] = useState(0)
  const pending = useRef(new Map<string, ProgressEntry>())
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const saving = useRef(false)
  const alive = useRef(true)
  const backupKey = `datalab-pending-progress-v1:${userId}`
  const backup = useCallback(() => { try { localStorage.setItem(backupKey, JSON.stringify([...pending.current.values()])) } catch { /* Server sync still works if storage is unavailable. */ } }, [backupKey])
  const flush = useCallback(async () => {
    if (!userId || saving.current || !alive.current) return
    saving.current = true
    setStatus('Đang đồng bộ...')
    const failed = new Set<string>()
    let reason = ''
    try {
      while ([...pending.current.keys()].some(key => !failed.has(key))) {
        for (const [key, value] of pending.current) {
          if (!alive.current) return
          if (failed.has(key)) continue
          try {
            const response = await fetch('/api/learning/progress', { method: 'PUT', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...value, code: value.code ?? undefined }) })
            if (!response.ok) {
              reason = response.status === 401 ? 'Phiên đăng nhập đã hết hạn.' : response.status === 403 ? 'Có bản nháp thuộc lớp chưa được cấp quyền học.' : response.status === 400 ? 'Có bản nháp chưa được hệ thống chấp nhận.' : 'Kết nối hoặc dịch vụ đang gián đoạn.'
              failed.add(key)
              continue
            }
            if (pending.current.get(key) === value) pending.current.delete(key)
            backup()
            window.dispatchEvent(new Event('datalab-progress-saved'))
            window.dispatchEvent(new Event('datalab-garden-changed'))
          } catch {failed.add(key); reason = 'Không kết nối được máy chủ.'}
        }
      }
      if (alive.current) setStatus(pending.current.size ? `Chưa đồng bộ được một số bản nháp. ${reason} Bản nháp vẫn được giữ trên thiết bị này.` : 'Đã đồng bộ theo tài khoản')
    } catch { if (alive.current) setStatus('Chưa đồng bộ được. Bản nháp được giữ trên thiết bị này.') }
    finally { saving.current = false }
  }, [userId, backup])
  const update = useCallback((value: Omit<ProgressEntry, 'updatedAt'>) => {
    if (!userId) return
    const entry = { ...value, updatedAt: Date.now() }
    setEntries(current => {
      const old = current.find(item => keyOf(item) === keyOf(entry))
      return [{ ...old, ...entry, completed: Boolean(old?.completed || entry.completed), completedAt: old?.completedAt ?? (entry.completed ? entry.updatedAt : null) }, ...current.filter(item => keyOf(item) !== keyOf(entry))]
    })
    const previous = pending.current.get(keyOf(entry))
    pending.current.set(keyOf(entry), { ...previous, ...entry, code: entry.code ?? previous?.code, completed: Boolean(previous?.completed || entry.completed) })
    backup()
    clearTimeout(timer.current)
    timer.current = setTimeout(() => void flush(), 700)
  }, [userId, backup, flush])
  useEffect(() => {
    alive.current = true
    let cancelled = false
    if (!userId) return
    async function load() {
      try {
        const response = await fetch('/api/learning/progress', { credentials: 'same-origin' })
        if (!response.ok) throw new Error('load')
        const data = await response.json() as { progress: ProgressEntry[] }
        if (cancelled) return
        const merged = new Map(data.progress.map(entry => [keyOf(entry), entry]))
        const drafts = stored<ProgressEntry[]>(backupKey, [])
        if (Array.isArray(drafts)) for (const draft of drafts) {
          if (!draft || typeof draft.course !== 'string' || typeof draft.lesson !== 'string') continue
          const remote = merged.get(keyOf(draft))
          const entry = { ...draft, completed: Boolean(remote?.completed || draft.completed), completedAt: remote?.completedAt ?? draft.completedAt ?? null }
          merged.set(keyOf(entry), entry); pending.current.set(keyOf(entry), entry)
        }
        if (student) for (const language of ['python', 'sql']) {
          const prefix = language === 'sql' ? 'datalab-sql' : 'data-analyst-lab'
          const done = stored<string[]>(`${prefix}-completed-v1:${userId}`, [])
          const solutions = stored<Record<string, string>>(`${prefix}-solutions-v1:${userId}`, {})
          if (!Array.isArray(done) || !solutions || typeof solutions !== 'object' || Array.isArray(solutions)) continue
          for (const lesson of new Set([...done, ...Object.keys(solutions)])) {
            if (typeof lesson !== 'string') continue
            const entry = { course: `practice/${language}`, lesson, code: typeof solutions[lesson] === 'string' ? solutions[lesson] : undefined, completed: done.includes(lesson), updatedAt: 0 }
            if (merged.has(keyOf(entry))) continue
            merged.set(keyOf(entry), entry); pending.current.set(keyOf(entry), entry)
          }
        }
        setEntries([...merged.values()]); setReady(true); backup()
        if (pending.current.size) void flush(); else setStatus('Đã đồng bộ theo tài khoản')
      } catch { if (!cancelled) setStatus('Không tải được tiến độ. Hãy thử lại để tiếp tục học.') }
    }
    void load()
    const reconnect = () => void flush()
    window.addEventListener('online', reconnect)
    window.addEventListener('focus', reconnect)
    return () => { cancelled = true; alive.current = false; clearTimeout(timer.current); window.removeEventListener('online', reconnect); window.removeEventListener('focus', reconnect) }
  }, [userId, attempt, student, backupKey, backup, flush])
  function retry() { if (!ready) setAttempt(value => value + 1); else void flush() }
  if (!ready) return status ? <div className="progress-load-error" role="alert"><p>{status}</p><button onClick={retry}>Thử lại</button></div> : <LoadingScreen message="Đang tải tiến độ học..." />
  return <Context.Provider value={{ entries, update, status, retry }}>{children}</Context.Provider>
}
export function useLearningProgress() { const value = useContext(Context); if (!value) throw new Error('LearningProgressProvider is required'); return value }
export function initialLesson(course: string, lessons: { id: string }[], entries: ProgressEntry[]) {
  const requested = new URLSearchParams(window.location.search).get('lesson')
  if (lessons.some(item => item.id === requested)) return requested!
  const latest = entries.filter(entry => entry.course === course && lessons.some(item => item.id === entry.lesson)).sort((a, b) => b.updatedAt - a.updatedAt)[0]
  return latest?.lesson ?? lessons[0].id
}
export function TheoryProgress({ course, lesson, compact = false, onComplete }: { course: string; lesson: string; compact?: boolean; onComplete?: () => void }) {
  const { user, requestLogin } = useAuth()
  const { entries, update, status, retry } = useLearningProgress()
  const userId = user?.id
  const completed = entries.some(entry => entry.course === course && entry.lesson === lesson && entry.completed)
  const order=(lessonOrder as Record<string,string[]>)[course]??[]
  const index=order.indexOf(lesson),hasNext=Boolean(onComplete&&index>=0&&order[index+1])
  const reward=index>=0&&user?.role!=='admin'?(course.startsWith('theory/')?lessonDuaRewards.theory:course.startsWith('practice/')?lessonDuaRewards.practice:0):0
  const allowFeedback=course.startsWith('theory/')
  const continueLesson=hasNext?onComplete:undefined
  useEffect(() => {
    const url = new URL(window.location.href); url.searchParams.set('lesson', lesson); window.history.replaceState(null, '', url.pathname + url.search + url.hash)
    if (userId) update({ course, lesson, completed })
  }, [course, lesson, userId, completed, update])
  return <><div className={`lesson-progress-panel ${completed ? 'lesson-progress-complete' : ''}`}>{!compact && <div className="lesson-progress-copy"><strong>{completed ? 'Bạn đã hoàn thành bài học này' : 'Đã học xong bài này?'}</strong><span>{completed ? 'Tiến độ của bạn đã được ghi nhận.' : reward?'Thưởng một lần cho mỗi bài mới.':hasNext?'Hoàn thành bài, đánh giá hoặc bỏ qua để học tiếp.':'Bấm xác nhận để lưu tiến độ học của bạn.'}</span></div>}<button className="lesson-complete-button" disabled={completed} onClick={() => { if (!user) { requestLogin(); return } update({ course, lesson, completed: true }); if(!allowFeedback)onComplete?.() }}><CheckCircle2 size={20} aria-hidden="true" />{completed ? 'Đã học xong' : reward?`Hoàn thành · Nhận ${formatDua(reward)} DUA`:hasNext&&!allowFeedback?'Học xong · sang bài tiếp':'Đánh dấu đã học xong'}</button>{user && (!compact || status.startsWith('Chưa') || status.startsWith('Không')) && <small role="status">{status}{status.startsWith('Chưa') && <button onClick={retry}>Thử đồng bộ lại</button>}</small>}</div>{allowFeedback&&completed&&user&&<LessonFeedback key={`${user.id}:${course}:${lesson}`} course={course} lesson={lesson} userId={user.id} onContinue={continueLesson}/>}</>
}
