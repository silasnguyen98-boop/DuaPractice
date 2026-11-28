import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft, ArrowRight, Brain, Briefcase, ChartNoAxesCombined, Check, ChevronDown, ChevronRight, Coins,
  Compass, Database, Fingerprint, Gift, Lightbulb, Lock,
  Search, Share2, Sparkles, Table2, Trophy, X,
} from 'lucide-react'
import AppNavigation from './AppNavigation'
import CourseParticipants from './CourseParticipants'
import CompanionArt from './CompanionArt'
import DesktopMenuArt from './DesktopMenuArt'
import { useAuth } from './authState'
import { formatDua } from './duaCurrency.mjs'
import { fitFeedback } from '../shared/quiz-fit-feedback.mjs'
import type { OutfitPieces } from '../shared/data-outfits.mjs'
import type useLearningRoute from './useLearningRoute'
import bankSeries from './blindBoxSeries.json'
import QuizLeaderboard from './QuizLeaderboard'
import './QuizPage.css'

const icons = {
  brain: Brain, briefcase: Briefcase, chart: ChartNoAxesCombined, compass: Compass,
  database: Database, fingerprint: Fingerprint, sparkles: Sparkles, table: Table2,
}
const quizArtwork: Record<string, { hashtag: string; species: string; outfit?: OutfitPieces } | undefined> = {
  personality: { hashtag: '#PhongCachData', species: 'data-starter-lime', outfit: { top: 'outfit-data-field', accessory: 'outfit-data-cap' } },
  'da-fit': { hashtag: '#ChonNgheData', species: 'data-starter-sky', outfit: { top: 'outfit-data-lab', hair: 'outfit-data-hair-chestnut' } },
  'sql-basics': { hashtag: '#SQLCoBan', species: 'data-sql' },
  logic: { hashtag: '#TuDuyLogic', species: 'data-starter-sky', outfit: { top: 'outfit-data-studio', accessory: 'outfit-data-headphones' } },
  excel: { hashtag: '#ExcelData', species: 'data-excel' },
  'data-career': { hashtag: '#HieuNgheData', species: 'data-starter-lime', outfit: { top: 'outfit-data-lab' } },
  charts: { hashtag: '#DocBieuDo', species: 'data-story' },
  'data-detective': { hashtag: '#ThamTuDuLieu', species: 'data-detective' },
}
const topicMascots: Record<keyof typeof icons, string> = {
  brain: 'data-starter-sky', briefcase: 'data-starter-lime', chart: 'data-story', compass: 'data-starter-sky',
  database: 'data-sql', fingerprint: 'data-detective', sparkles: 'data-starter-lime', table: 'data-excel',
}
const artworkFor = (quiz: Quiz) => quizArtwork[quiz.id] ?? {
  species: topicMascots[quiz.icon],
  hashtag: '#' + (quiz.title.match(/[\p{L}\p{N}]+/gu) ?? [quiz.id]).map(word => word[0].toUpperCase() + word.slice(1)).join(''),
}
const levels = ['Tất cả', 'Cơ bản', 'Trung bình', 'Nâng cao'] as const
const stages = ['Khám phá', 'Đang làm', 'Đã làm'] as const
const pageSize = 12
type Level = typeof levels[number]
type Stage = typeof stages[number]
type Mode = 'personality' | 'fit' | 'knowledge'
type Quiz = {
  id: string
  title: string
  category: string
  icon: keyof typeof icons
  description: string
  level: string
  reward?: number
  participantCount: number
  mode: Mode
  questionCount: number
}
type QuestionTable = { title?: string; columns: string[]; rows: (string | number)[][] }
type QuestionContext =
  | { type: 'code'; text: string; tables?: QuestionTable[] }
  | ({ type: 'table' } & QuestionTable)
  | { type: 'chart'; title: string; points: { label: string; value: number }[] }
type QuizQuestion = { prompt: string; options: string[]; context?: QuestionContext }
type PersonalityReflection = { situation: string; tendency: string }
type QuizFeedback = { prompt: string; selected: string; answer: string; explanation: string; correct: boolean; context?: QuestionContext }
type Result = (
  | { mode: 'personality'; profile?: { title: string; description: string; reflection: PersonalityReflection[] }; legacy?: boolean }
  | { mode: 'fit'; percent: number; questionCount?: number }
  | { mode: 'knowledge'; correct: number; total: number; percent: number; passPercent?: number; feedback: QuizFeedback[] }
) & { passed: boolean }
type PersonalityBox = { name: string; artwork: string }
type CoinBox = { opened: false } | { opened: true; amount: number }
type Progress = { id: string; result: Result; bestScore: number | null; earned: number; box: PersonalityBox | null; boxClaimed?: boolean; coinBox: CoinBox | null }
type Enrollment = { id: string; answers: number[]; revision: number; quizVersion?: number }
type QuizData = { catalog: Quiz[]; progress: Progress[]; enrollments: Enrollment[] }
type RewardUpdate = { progress: Progress; awarded: number }
type Submission = RewardUpdate & { enrollment: Enrollment; boxAwarded: boolean }
type Attempt = { quiz: Quiz & { questions: QuizQuestion[] }; enrollment: Enrollment }

const guestQuizKey = 'dua-guest-quiz'
type GuestQuizzes = Pick<QuizData, 'progress' | 'enrollments'>
function readGuestQuizzes(): GuestQuizzes {
  try {
    const saved = JSON.parse(localStorage.getItem(guestQuizKey) ?? 'null')
    if (Array.isArray(saved?.progress) && Array.isArray(saved?.enrollments)) return saved
  } catch { /* The quiz still works in memory. */ }
  return { progress: [], enrollments: [] }
}
function saveGuestQuizzes(edits: (saved: GuestQuizzes) => GuestQuizzes) {
  try { localStorage.setItem(guestQuizKey, JSON.stringify(edits(readGuestQuizzes()))) }
  catch { /* The quiz still works in memory. */ }
}
const replaceQuizEntry = <T extends { id: string }>(entries: T[], entry: T) =>
  [...entries.filter(item => item.id !== entry.id), entry]

const api = '/api/learning/quiz'
async function updateQuiz<T>(body: { id: string } & ({ action: 'enroll' | 'open-box' } | { action: 'claim-personality'; answers?: number[]; version?: number } | { action: 'draft' | 'submit'; answers: number[]; revision: number })): Promise<T> {
  return postQuiz<T>(api, body)
}
async function postQuiz<T>(endpoint: string, body: object): Promise<T> {
  const response = await fetch(endpoint, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  })
  const payload = await response.json().catch(() => null)
  if (!response.ok || !payload) throw new Error(payload?.error ?? 'Chưa lưu được thay đổi. Bạn có thể thử lại.')
  return payload
}
const quizError = (error: unknown, fallback: string) => error instanceof Error && !(error instanceof TypeError) ? error.message : fallback
const fold = (text: string) => text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/đ/g, 'd')
export default function QuizPage({ route }: { route: ReturnType<typeof useLearningRoute> }) {
  const { user, loading } = useAuth()
  return <div className="app-shell general-shell quiz-shell">
    <AppNavigation language={route.language} section="quiz" trail="Quiz nhanh" onLanguage={route.setLanguage} onSection={route.setSection}/>
    <main className="quiz-main">
      <QuizExperience key={user?.id ?? 'anonymous'} signedIn={Boolean(user)} authLoading={loading}/>
    </main>
  </div>
}

function QuizCatalogHeader() {
  return <header className="quiz-header quiz-header-with-nav">
    <div><h1>Quiz nhanh</h1><p>Khám phá bản thân và thử sức với nghề Data.</p></div>
    <QuizLeaderboard/>
  </header>
}

function QuizShareButton({ quiz }: { quiz: Quiz }) {
  const [status, setStatus] = useState<'copied' | 'manual' | null>(null)
  const [busy, setBusy] = useState(false)
  const url = new URL('/quiz', location.origin)
  url.searchParams.set('id', quiz.id)

  async function share() {
    setBusy(true)
    setStatus(null)
    try {
      if (navigator.share) {
        try {
          await navigator.share({ title: quiz.title, url: url.href })
          return
        } catch (error) {
          if (error instanceof DOMException && error.name === 'AbortError') return
        }
      }
      await navigator.clipboard.writeText(url.href)
      setStatus('copied')
    } catch {
      setStatus('manual')
    } finally {
      setBusy(false)
    }
  }

  return <div className="quiz-share">
    <button type="button" className="quiz-share-button" aria-label={`Chia sẻ bài ${quiz.title}`} disabled={busy} onClick={() => void share()}>
      {status === 'copied' ? <Check size={16} aria-hidden="true"/> : <Share2 size={16} aria-hidden="true"/>}
      <span>{status === 'copied' ? 'Đã sao chép' : 'Chia sẻ'}</span>
    </button>
    <span className="quiz-share-status" role="status">{status === 'copied' ? 'Đã sao chép link bài quiz.' : status === 'manual' ? 'Bạn có thể sao chép link bên dưới.' : ''}</span>
    {status === 'manual' && <input autoFocus type="url" readOnly value={url.href} aria-label="Link bài quiz" onFocus={event => event.currentTarget.select()}/>}
  </div>
}

function QuizExperience({ signedIn, authLoading }: { signedIn: boolean; authLoading: boolean }) {
  const sharedQuizId = new URLSearchParams(location.search).get('id')
  const [data, setData] = useState<QuizData | null>(null)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)
  const [stage, setStage] = useState<Stage>(() => new URLSearchParams(location.search).get('stage') === 'doing' ? 'Đang làm' : 'Khám phá')
  const [level, setLevel] = useState<Level>('Tất cả')
  const [category, setCategory] = useState('')
  const [search, setSearch] = useState(() => new URLSearchParams(location.search).get('q') ?? '')
  const [visibleCount, setVisibleCount] = useState(pageSize)
  const [collection, setCollection] = useState(false)
  const [running, setRunning] = useState<Attempt | null>(null)
  const [enrolling, setEnrolling] = useState<string | null>(null)
  const [starting, setStarting] = useState<string | null>(null)
  const [enrollmentMessage, setEnrollmentMessage] = useState<{ text: string; error?: boolean } | null>(null)
  const [result, setResult] = useState<{ quiz: Quiz; progress: Progress; awarded: number; guestClaim?: Enrollment } | null>(null)
  const [closedFrom, setClosedFrom] = useState<string | null>(null)
  const startButtons = useRef<Record<string, HTMLButtonElement | null>>({})

  useEffect(() => {
    const controller = new AbortController()
    fetch(api, { signal: controller.signal, cache: 'no-store' })
      .then(async response => {
        if (!response.ok) throw new Error()
        const payload: QuizData = await response.json()
        if (!Array.isArray(payload.catalog) || !Array.isArray(payload.progress) || !Array.isArray(payload.enrollments)) throw new Error()
        if (controller.signal.aborted) return
        const url = new URL(location.href)
        if (signedIn && url.searchParams.get('claim') === 'personality' && url.searchParams.get('id') === 'personality') {
          const guest = readGuestQuizzes()
          const quiz = payload.catalog.find(entry => entry.id === 'personality')
          const accountResult = payload.progress.find(entry => entry.id === 'personality')
          const guestClaim = guest.enrollments.find(entry => entry.id === 'personality')
          const guestResult = guest.progress.find(entry => entry.id === 'personality')
          if (quiz && accountResult) setResult({ quiz, progress: accountResult, awarded: 0 })
          else if (quiz && guestResult?.box && guestClaim?.answers.length === quiz.questionCount) {
            setResult({ quiz, progress: guestResult, awarded: 0, guestClaim })
          }
          url.searchParams.delete('claim')
          window.history.replaceState(null, '', url)
        }
        setData(signedIn ? payload : { ...payload, ...readGuestQuizzes() })
      })
      .catch(() => {
        if (!controller.signal.aborted) setError('Chưa tải được kho quiz. Bạn có thể thử lại.')
      })
    return () => controller.abort()
  }, [reload, signedIn])

  useEffect(() => {
    if (!running && !result && closedFrom) startButtons.current[closedFrom]?.focus()
  }, [running, result, closedFrom])

  function saveEnrollment(enrollment: Enrollment) {
    if (!signedIn) saveGuestQuizzes(saved => ({ ...saved, enrollments: replaceQuizEntry(saved.enrollments, enrollment) }))
    setData(previous => previous && { ...previous, enrollments: replaceQuizEntry(previous.enrollments, enrollment) })
  }

  async function enrollQuiz(quiz: Quiz) {
    if (!signedIn) return start(quiz)
    if (enrolling) return
    setEnrolling(quiz.id)
    setEnrollmentMessage(null)
    try {
      const { enrollment, participantCount } = await updateQuiz<{ enrollment: Enrollment; participantCount: number }>({ action: 'enroll', id: quiz.id })
      saveEnrollment(enrollment)
      setData(previous => previous && {
        ...previous, catalog: previous.catalog.map(item => item.id === quiz.id ? { ...item, participantCount } : item),
      })
      setStage('Đang làm')
      setLevel('Tất cả')
      setCategory('')
      setSearch('')
      setVisibleCount(pageSize)
      setClosedFrom(quiz.id)
      setEnrollmentMessage({ text: `Đã ghi danh “${quiz.title}”.` })
    } catch (error) {
      setEnrollmentMessage({ text: quizError(error, 'Chưa ghi danh được. Bạn có thể thử lại.'), error: true })
    } finally {
      setEnrolling(null)
    }
  }

  async function start(quiz: Quiz) {
    if (starting) return
    setStarting(quiz.id)
    setEnrollmentMessage(null)
    try {
      const params = new URLSearchParams({ id: quiz.id })
      const guestDraft = !signedIn ? data?.enrollments.find(entry => entry.id === quiz.id) : undefined
      if (!signedIn) {
        params.set('guest', '1')
        if (guestDraft?.quizVersion) params.set('version', String(guestDraft.quizVersion))
      }
      const loadQuestions = () => fetch(`${api}?${params}`, { cache: 'no-store' })
      let response = await loadQuestions()
      if (params.has('version') && [404, 409].includes(response.status)) {
        params.delete('version')
        response = await loadQuestions()
      }
      const payload = await response.json().catch(() => null)
      if (!response.ok || !payload?.quiz?.questions?.length) throw new Error(payload?.error ?? 'Chưa tải được câu hỏi. Bạn có thể thử lại.')
      const attempt: Attempt = payload
      const enrollment = params.has('version') && guestDraft ? guestDraft : attempt.enrollment
      saveEnrollment(enrollment)
      if (!signedIn) setStage('Đang làm')
      setRunning({ quiz: { ...quiz, ...attempt.quiz }, enrollment })
      setClosedFrom(quiz.id)
    } catch (error) {
      setEnrollmentMessage({ text: quizError(error, 'Chưa tải được câu hỏi. Bạn có thể thử lại.'), error: true })
    } finally {
      setStarting(null)
    }
  }

  function recordProgress({ progress, awarded }: RewardUpdate) {
    if (!signedIn) saveGuestQuizzes(saved => ({ ...saved, progress: replaceQuizEntry(saved.progress, progress) }))
    setData(previous => previous && { ...previous, progress: replaceQuizEntry(previous.progress, progress) })
    if (awarded) window.dispatchEvent(new CustomEvent('datalab-garden-changed'))
  }

  function complete(quiz: Quiz, submission: Submission) {
    const { progress, enrollment, awarded } = submission
    saveEnrollment(enrollment)
    recordProgress(submission)
    setStage('Đã làm')
    setVisibleCount(pageSize)
    setRunning(null)
    setResult({ quiz, progress, awarded })
  }

  if (error) return <><QuizCatalogHeader/><div className="quiz-notice"><p role="alert">{error}</p>
    <button type="button" className="quiz-secondary" onClick={() => { setError(''); setReload(value => value + 1) }}>Thử lại</button>
  </div></>
  if (!data) return <><QuizCatalogHeader/><p className="quiz-notice" role="status">Đang tải kho quiz…</p></>
  const backLabel = sharedQuizId !== null ? 'Về bài quiz' : 'Kho thử thách'
  if (running) return <QuizAttempt {...running} guest={!signedIn} backLabel={backLabel} onBack={() => {
    setRunning(null)
    if (signedIn) setReload(value => value + 1)
  }} onSave={saveEnrollment} onComplete={submission => complete(running.quiz, submission)}/>

  const { catalog, progress, enrollments } = data
  const progressById = new Map(progress.map(entry => [entry.id, entry]))
  const enrollmentsById = new Map(enrollments.map(entry => [entry.id, entry]))
  if (result) return <QuizResult {...result} signedIn={signedIn} backLabel={backLabel} onBack={() => setResult(null)} onReward={update => {
    recordProgress(update)
    setResult(previous => previous && { ...previous, progress: update.progress, guestClaim: undefined })
  }}/>
  const earned = progress.reduce((sum, entry) => sum + entry.earned, 0)
  const passed = progress.filter(entry => entry.result.mode === 'knowledge' && entry.result.passed).length
  const personality = catalog.find(quiz => quiz.mode === 'personality')
  const personalityProgress = personality && progressById.get(personality.id)
  const personalityResult = personalityProgress?.result
  const personalityEnrollment = personality && enrollmentsById.get(personality.id)
  const badges = [
    { title: 'Phong cách phân tích', detail: 'Hoàn thành bài khám phá phong cách phân tích', unlocked: personalityResult?.mode === 'personality' },
    { title: 'Nhà thám hiểm Data', detail: 'Hoàn thành 3 bài quiz', unlocked: progress.length >= 3 },
    { title: 'Tay chơi kiến thức', detail: 'Vượt qua 5 bài chấm điểm', unlocked: passed >= 5 },
  ]
  const query = fold(search.trim())
  const categories = [...new Set(catalog.map(quiz => quiz.category))]
  const stageFor = (id: string): Stage => progressById.has(id) ? 'Đã làm' : enrollmentsById.has(id) ? 'Đang làm' : 'Khám phá'
  const filtered = catalog.filter(quiz => stageFor(quiz.id) === stage && (level === 'Tất cả' || quiz.level === level)
    && (!category || quiz.category === category)
    && fold([quiz.title, quiz.category, quiz.description, artworkFor(quiz).hashtag].join(' ')).includes(query))
  function updateSearch(value: string) {
    setSearch(value)
    setVisibleCount(pageSize)
  }
  function renderCard(quiz: Quiz) {
    const Icon = icons[quiz.icon]
    const artwork = artworkFor(quiz)
    const tagSelected = query === fold(artwork.hashtag)
    const saved = progressById.get(quiz.id)
    const enrollment = enrollmentsById.get(quiz.id)
    const inProgressAction = enrollment?.answers.length ? 'Tiếp tục' : 'Bắt đầu'
    const action = saved ? 'Xem kết quả' : enrollment ? inProgressAction : signedIn ? 'Ghi danh' : 'Làm bài'
    function openCard() {
      if (saved) {
        setClosedFrom(quiz.id)
        setResult({ quiz, progress: saved, awarded: 0 })
      } else if (enrollment) void start(quiz)
      else void enrollQuiz(quiz)
    }
    return <article className="quiz-card" key={quiz.id}>
      <div className="quiz-card-cover" data-topic={quiz.icon}>
        <div className="quiz-cover-art" aria-hidden="true">
          <span className="quiz-cover-topic"><Icon size={25}/></span>
          <CompanionArt species={artwork.species} outfit={artwork.outfit} animated={false}/>
        </div>
        <span className="quiz-card-level" data-level={quiz.level}>{quiz.level}</span>
        {sharedQuizId === null
          ? <button type="button" className="quiz-card-hashtag" aria-pressed={tagSelected} onClick={() => updateSearch(tagSelected ? '' : artwork.hashtag)}>{artwork.hashtag}</button>
          : <span className="quiz-card-hashtag quiz-card-hashtag-static">{artwork.hashtag}</span>}
      </div>
      <div className="quiz-card-body">
        <h3>{quiz.title}</h3>
        <p>{quiz.description}</p>
        <QuizShareButton quiz={quiz}/>
        <div className="quiz-card-details">
          <small className="quiz-card-meta">{quiz.questionCount} câu hỏi</small>
          {enrollment && !saved && <small className="quiz-card-meta">{enrollment.answers.length}/{quiz.questionCount} câu đã lưu</small>}
          {quiz.mode === 'personality' && <span className="quiz-reward"><Gift size={16} aria-hidden="true"/>{saved?.boxClaimed ? 'Đã nhận mascot' : 'Mascot theo kết quả'}</span>}
          {saved?.coinBox && !saved.coinBox.opened && <span className="quiz-reward"><Gift size={16} aria-hidden="true"/>Có hộp quà</span>}
          {signedIn && !saved && quiz.mode === 'knowledge' && <span className="quiz-reward"><Gift size={16} aria-hidden="true"/>Hộp quà bí mật</span>}
          {signedIn && !saved && quiz.mode === 'fit' && quiz.reward !== undefined && <span className="quiz-reward"><Coins size={16} aria-hidden="true"/>+{formatDua(quiz.reward)} DUA</span>}
        </div>
        <div className="quiz-card-footer">
          <CourseParticipants policy={quiz} label="người ghi danh" title="Số tài khoản đã ghi danh bài quiz này"/>
          <button type="button" className="quiz-card-action" ref={button => { startButtons.current[quiz.id] = button }} disabled={authLoading || !!enrolling || !!starting} onClick={openCard} aria-label={`${action} ${quiz.title}`}>
            {enrolling === quiz.id ? 'Đang ghi danh…' : starting === quiz.id ? 'Đang tải bài…' : action} <ChevronRight size={16}/>
          </button>
        </div>
      </div>
    </article>
  }

  if (sharedQuizId !== null) {
    const sharedQuiz = catalog.find(quiz => quiz.id === sharedQuizId)
    return <><QuizCatalogHeader/><section className="quiz-shared" aria-label="Bài quiz được chia sẻ">
      <a className="quiz-text-button quiz-back" href="/quiz"><ArrowLeft size={17} aria-hidden="true"/> Kho thử thách</a>
      {enrollmentMessage && <p className={enrollmentMessage.error ? 'quiz-stage-message quiz-error' : 'quiz-stage-message'} role={enrollmentMessage.error ? 'alert' : 'status'}>{enrollmentMessage.text}</p>}
      {sharedQuiz ? renderCard(sharedQuiz) : <p className="quiz-notice" role="status">Bài quiz này không còn khả dụng.</p>}
    </section></>
  }

  return <>
    <QuizCatalogHeader/>
    {personality && stage === 'Khám phá' && !personalityEnrollment && !personalityProgress && <section className="quiz-feature" aria-labelledby="quiz-feature-title">
      <div className="quiz-feature-copy">
        <span className="quiz-feature-label"><Sparkles size={17}/> Khám phá phong cách phân tích</span>
        <h2 id="quiz-feature-title">{personality.title}</h2>
        <p>Qua 48 tình huống, tìm hiểu cách bạn phân tích dữ liệu và gặp mascot của mình.</p>
        <div className="quiz-feature-actions">
          <button className="quiz-feature-action" type="button" aria-label={signedIn ? 'Ghi danh khám phá phong cách phân tích' : 'Làm bài khám phá phong cách phân tích'} disabled={authLoading || !!enrolling || !!starting} onClick={() => void enrollQuiz(personality)}>
            {enrolling === personality.id ? 'Đang ghi danh…' : starting === personality.id ? 'Đang tải bài…' : signedIn ? 'Ghi danh' : 'Làm bài'} <ArrowRight size={17}/>
          </button>
          <QuizShareButton quiz={personality}/>
        </div>
      </div>
      <div className="quiz-feature-art" aria-hidden="true">
        <CompanionArt species="data-starter-lime" animated/>
        <span className="quiz-art-chart"><ChartNoAxesCombined/></span>
        <span className="quiz-art-search"><Search/></span>
        <span className="quiz-art-box"><Gift/></span>
      </div>
    </section>}
    <div className="quiz-stats" aria-label="Tiến độ Quiz nhanh">
      <div className="quiz-stat">
        <span className="quiz-stat-icon" aria-hidden="true"><DesktopMenuArt kind="library"/></span>
        <div className="quiz-stat-content">
          <span>Đã làm</span>
          <strong>{progress.length}<small> / {catalog.length} bài</small></strong>
          <progress aria-label="Số bài đã làm" value={progress.length} max={catalog.length}/>
        </div>
      </div>
      <div className="quiz-stat quiz-stat-coins">
        <span className="quiz-stat-icon" aria-hidden="true"><DesktopMenuArt kind="wallet"/></span>
        <div className="quiz-stat-content">
          <span>DUA đã kiếm</span>
          <strong>{formatDua(earned)} <small>DUA</small></strong>
          <small>Từ các bài quiz</small>
        </div>
      </div>
      <div className="quiz-stat">
        <span className="quiz-stat-icon" aria-hidden="true"><DesktopMenuArt kind="collection"/></span>
        <div className="quiz-stat-content">
          <span>Huy hiệu đã mở</span>
          <strong>{badges.filter(badge => badge.unlocked).length}<small> / {badges.length} huy hiệu</small></strong>
          <button type="button" className="quiz-text-button" aria-expanded={collection} aria-controls="quiz-collection" onClick={() => setCollection(value => !value)}>
            {collection ? 'Ẩn bộ sưu tập' : 'Xem bộ sưu tập'} <ChevronRight size={14}/>
          </button>
        </div>
      </div>
    </div>
    <section id="quiz-collection" className="quiz-collection" aria-label="Bộ sưu tập huy hiệu" hidden={!collection}>
      {badges.map(badge => <div className="quiz-badge" key={badge.title}>
        <span className="quiz-badge-icon">{badge.unlocked ? <Trophy size={20}/> : <Lock size={18}/>}</span>
        <div><strong>{badge.title}</strong><small>{badge.detail}</small></div>
        <span className="quiz-badge-state">{badge.unlocked ? 'Đã mở' : 'Chưa mở'}</span>
      </div>)}
      {personalityProgress?.boxClaimed && personalityProgress.box && <PersonalityBoxCard box={personalityProgress.box}/>}
    </section>
    <section className="quiz-catalog" aria-labelledby="quiz-catalog-title">
      <header className="quiz-catalog-header">
        <div><h2 id="quiz-catalog-title">Kho thử thách</h2><span>{filtered.length} bài quiz</span></div>
        <label className="quiz-search"><Search size={18}/><input type="search" aria-label="Tìm bài quiz" placeholder="Tìm bài quiz hoặc hashtag" value={search} onChange={event => updateSearch(event.target.value)}/></label>
      </header>
      <div className="quiz-stages" role="group" aria-label="Trạng thái quiz">
        {stages.map(item => <button type="button" key={item} aria-pressed={stage === item} onClick={() => {
          setStage(item)
          setVisibleCount(pageSize)
          setEnrollmentMessage(null)
        }}>{item} <span>{catalog.filter(quiz => stageFor(quiz.id) === item).length}</span></button>)}
      </div>
      {enrollmentMessage && <p className={enrollmentMessage.error ? 'quiz-stage-message quiz-error' : 'quiz-stage-message'} role={enrollmentMessage.error ? 'alert' : 'status'}>{enrollmentMessage.text}</p>}
      <div className="quiz-filter-bar">
        <div className="quiz-filters" role="group" aria-label="Độ khó quiz">
          {levels.map(item => <button type="button" key={item} aria-pressed={level === item} onClick={() => {
            setLevel(item)
            setVisibleCount(pageSize)
          }}>{item}</button>)}
        </div>
        <select className="quiz-topic-filter" aria-label="Chủ đề quiz" value={category} onChange={event => {
          setCategory(event.target.value)
          setVisibleCount(pageSize)
        }}>
          <option value="">Tất cả chủ đề</option>
          {categories.map(item => <option key={item}>{item}</option>)}
        </select>
      </div>
      {filtered.length ? <div className="quiz-grid">
        {filtered.slice(0, visibleCount).map(renderCard)}
      </div> : <p className="quiz-notice" role="status">{query || category || level !== 'Tất cả' ? 'Không tìm thấy bài quiz phù hợp.' : {
        'Khám phá': signedIn ? 'Bạn đã ghi danh tất cả bài quiz hiện có.' : 'Bạn đã mở tất cả bài quiz hiện có.',
        'Đang làm': 'Bài đang làm dở sẽ xuất hiện tại đây.',
        'Đã làm': 'Kết quả các bài đã nộp sẽ xuất hiện tại đây.',
      }[stage]}</p>}
      {filtered.length > visibleCount && <div className="quiz-more">
        <button type="button" className="quiz-secondary" onClick={() => setVisibleCount(count => count + pageSize)}>Xem thêm <ChevronDown size={17}/></button>
      </div>}
    </section>
    {!signedIn && !authLoading && <p className="quiz-catalog-note">Kết quả của khách lưu trên trình duyệt này. Đăng nhập trước khi làm bài để nhận thưởng.</p>}
  </>
}

function QuizContextTable({ title, columns, rows }: QuestionTable) {
  return <div className="quiz-context quiz-context-table" tabIndex={0} role="region" aria-label={title ?? 'Bảng dữ liệu câu hỏi'}>
    <table>
      {title && <caption>{title}</caption>}
      <thead><tr>{columns.map((name, index) => <th scope="col" key={index}>{name}</th>)}</tr></thead>
      <tbody>{rows.map((row, index) => <tr key={index}>{row.map((cell, column) =>
        column === 0 ? <th scope="row" key={column}>{cell}</th> : <td key={column}>{cell}</td>,
      )}</tr>)}</tbody>
    </table>
  </div>
}

function QuizContext({ context }: { context: QuestionContext }) {
  if (context.type === 'code') return <>
    <pre className="quiz-context quiz-context-code" tabIndex={0}><code>{context.text}</code></pre>
    {!!context.tables?.length && <div className="quiz-context-tables">
      {context.tables.map((table, index) => <QuizContextTable {...table} key={index}/>)}
    </div>}
  </>
  if (context.type === 'table') return <QuizContextTable {...context}/>
  const max = Math.max(1, ...context.points.map(point => point.value))
  return <figure className="quiz-context quiz-context-chart">
    <figcaption>{context.title}</figcaption>
    <ul>{context.points.map(({ label, value }, index) => <li key={index}>
      <span>{label}</span><span className="quiz-chart-track" aria-hidden="true"><i style={{ width: `${value / max * 100}%` }}/></span>
      <strong>{value.toLocaleString('vi-VN')}</strong>
    </li>)}</ul>
  </figure>
}

function QuizWorkspaceToolbar({ quiz, backLabel, onBack, disabled }: {
  quiz: Quiz; backLabel: string; onBack: () => void; disabled: boolean
}) {
  return <div className="quiz-panel-toolbar">
    <button type="button" className="quiz-text-button quiz-back" onClick={onBack} disabled={disabled}><ArrowLeft size={17} aria-hidden="true"/> {backLabel}</button>
    <QuizShareButton quiz={quiz}/>
  </div>
}

function QuizAttempt({ quiz, enrollment, guest, backLabel, onBack, onSave, onComplete }: Attempt & {
  guest: boolean; backLabel: string; onBack: () => void; onSave: (value: Enrollment) => void; onComplete: (submission: Submission) => void
}) {
  const [draft, setDraft] = useState(enrollment)
  const [index, setIndex] = useState(Math.min(enrollment.answers.length, quiz.questions.length - 1))
  const [busy, setBusy] = useState<'saving' | 'submitting' | null>(null)
  const [error, setError] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const question = quiz.questions[index]
  const total = quiz.questions.length
  const last = index === total - 1
  const isFit = quiz.mode === 'fit'
  const { answers, revision } = draft

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    heading.current?.focus({ preventScroll: true })
  }, [index])

  async function saveAnswer(position: number) {
    if (busy) return
    setError('')
    if (answers[index] === position) {
      if (!last) setIndex(index + 1)
      return
    }
    const nextAnswers = [...answers]
    nextAnswers[index] = position
    if (guest) {
      const updated = { ...draft, answers: nextAnswers }
      setDraft(updated)
      onSave(updated)
      if (!last) setIndex(index + 1)
      return
    }
    setBusy('saving')
    try {
      const { enrollment: updated } = await updateQuiz<{ enrollment: Enrollment }>({ id: quiz.id, action: 'draft', answers: nextAnswers, revision })
      setDraft(updated)
      onSave(updated)
      if (!last) setIndex(index + 1)
    } catch (error) {
      setError(quizError(error, 'Chưa lưu được câu trả lời. Bạn có thể chọn lại.'))
    } finally {
      setBusy(null)
    }
  }

  async function submit() {
    if (!last || busy || answers.length !== total) return
    setError('')
    setBusy('submitting')
    try {
      const submission = guest
        ? await postQuiz<Submission>(`${api}?guest=1`, { id: quiz.id, version: draft.quizVersion, answers })
        : await updateQuiz<Submission>({ id: quiz.id, action: 'submit', answers, revision })
      onComplete(guest && quiz.mode === 'personality' ? { ...submission, enrollment: draft } : submission)
    } catch (error) {
      setError(quizError(error, 'Chưa lưu được bài làm. Bạn có thể thử lại.'))
    } finally {
      setBusy(null)
    }
  }

  return <section className={`quiz-workspace quiz-attempt${question.context ? ' has-context' : ''}`} aria-labelledby="quiz-question-title">
    <QuizWorkspaceToolbar quiz={quiz} backLabel={backLabel} onBack={onBack} disabled={!!busy}/>
    <header className="quiz-run-header">
      <div className="quiz-attempt-meta">
        <span className="quiz-run-icon" aria-hidden="true"><DesktopMenuArt kind="arena"/></span>
        <div><h1>{quiz.title}</h1><p>{answers.length}/{total} câu đã lưu</p></div>
        <span className="quiz-question-counter">Câu {index + 1}/{total}</span>
      </div>
      <progress className="quiz-attempt-progress" aria-label="Số câu đã lưu" value={answers.length} max={total}/>
    </header>

    <div className="quiz-attempt-layout">
      <div className="quiz-question">
        <h2 tabIndex={-1} ref={heading} id="quiz-question-title">{question.prompt}</h2>
        {question.context && <QuizContext context={question.context}/>}
      </div>
      <form className="quiz-answer-pane" onSubmit={event => { event.preventDefault(); void submit() }}>
        <fieldset className={isFit ? 'quiz-options quiz-scale' : 'quiz-options'} aria-labelledby="quiz-question-title" aria-describedby={isFit ? 'quiz-scale-help' : undefined} disabled={!!busy}>
          {isFit && <p className="quiz-scale-help" id="quiz-scale-help">Điều này giống bạn đến mức nào?</p>}
          {question.options.map((option, position) => <button type="button" className="quiz-option" key={position}
            aria-pressed={answers[index] === position}
            onClick={() => void saveAnswer(position)}>
            {isFit ? <span className="quiz-scale-marker" aria-hidden="true"/> : <span className="quiz-option-letter" aria-hidden="true">{String.fromCharCode(65 + position)}</span>}
            <span>{option}</span>
          </button>)}
        </fieldset>
        {error && <p role="alert" className="quiz-error">{error}</p>}
        <p className="quiz-attempt-note" role="status">{busy === 'saving' ? 'Đang lưu đáp án…' : last ? 'Bạn có thể kiểm tra lại trước khi nộp bài.' : 'Chọn đáp án để tự chuyển câu.'}</p>
        <div className="quiz-panel-actions">
          {index > 0 && <button type="button" className="quiz-secondary" disabled={!!busy} onClick={() => { setError(''); setIndex(index - 1) }}><ArrowLeft size={16} aria-hidden="true"/> Câu trước</button>}
          {last ? <button type="submit" className="quiz-primary" disabled={answers.length !== total || !!busy}>
            {busy === 'submitting' ? 'Đang nộp bài…' : 'Nộp bài'} <ArrowRight size={17} aria-hidden="true"/>
          </button> : answers[index] !== undefined && <button type="button" className="quiz-secondary" disabled={!!busy} onClick={() => setIndex(index + 1)}>
            Câu tiếp <ArrowRight size={16} aria-hidden="true"/>
          </button>}
        </div>
      </form>
    </div>
    {guest ? <p className="quiz-reward-note">{quiz.mode === 'personality' ? 'Làm xong rồi đăng nhập để nhận mascot.' : 'Đang làm với tư cách khách. Đăng nhập trước khi làm bài để nhận thưởng.'}</p> : quiz.mode === 'knowledge' && <p className="quiz-reward-note"><Gift size={16} aria-hidden="true"/> Đúng ít nhất 50% để nhận hộp quà bí mật.</p>}
  </section>
}

function PersonalityBoxCard({ box }: { box: PersonalityBox }) {
  return <div className="quiz-personality-box">
    <div className="quiz-personality-art"><CompanionArt species={box.artwork} mood="happy"/></div>
    <div><span><Gift size={16} aria-hidden="true"/> Mascot Quiz nhanh</span><strong>{box.name}</strong></div>
  </div>
}

function PersonalityReflectionTable({ reflection }: { reflection: PersonalityReflection[] }) {
  return <section className="quiz-personality-reflection">
    <h3 id="quiz-personality-reflection-title"><Compass size={19} aria-hidden="true"/> Phong cách của bạn khi làm việc</h3>
    <div className="quiz-reflection-table">
      <table aria-labelledby="quiz-personality-reflection-title">
        <thead><tr><th scope="col">Tình huống</th><th scope="col">Xu hướng của bạn</th></tr></thead>
        <tbody>{reflection.map(({ situation, tendency }) => <tr key={situation}>
          <th scope="row">{situation}</th>
          <td>{tendency}</td>
        </tr>)}</tbody>
      </table>
    </div>
  </section>
}

function QuizAnswerReview({ feedback, jumpTo }: { feedback: QuizFeedback[]; jumpTo?: number }) {
  const [filter, setFilter] = useState<'all' | 'correct' | 'incorrect'>('all')
  const target = useRef<HTMLElement>(null)
  useEffect(() => {
    if (jumpTo === undefined) return
    target.current?.scrollIntoView({ block: 'start' })
    target.current?.focus({ preventScroll: true })
  }, [jumpTo])
  const correctCount = feedback.filter(question => question.correct).length
  const filters = [
    { id: 'all', label: 'Tất cả', count: feedback.length },
    { id: 'incorrect', label: 'Câu sai', count: feedback.length - correctCount },
    { id: 'correct', label: 'Câu đúng', count: correctCount },
  ] as const
  const visible = feedback.map((question, index) => ({ ...question, number: index + 1 }))
    .filter(question => filter === 'all' || question.correct === (filter === 'correct'))
  return <section className="quiz-review" aria-labelledby="quiz-review-title">
    <header className="quiz-review-header">
      <h3 id="quiz-review-title">Xem lại đáp án</h3>
      <div className="quiz-review-filters" role="group" aria-label="Lọc đáp án">
        {filters.map(({ id, label, count }) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>
          {label} <span>{count}</span>
        </button>)}
      </div>
    </header>
    {visible.length > 0 ? <ol className="quiz-review-list" role="list">
      {visible.map(({ correct, prompt, number, selected, answer, explanation, context }) => <li key={number} value={number}>
        <details className="quiz-review-card" open={jumpTo === number || undefined}>
          <summary ref={jumpTo === number ? target : undefined}>
            <span className="quiz-review-index">{number}</span>
            <span className="quiz-review-prompt">{prompt}</span>
            <span className={`quiz-review-badge ${correct ? 'is-correct' : 'is-incorrect'}`}>
              {correct ? <Check size={13} aria-hidden="true"/> : <X size={13} aria-hidden="true"/>}{correct ? 'Đúng' : 'Sai'}
            </span>
            <ChevronDown className="quiz-review-chevron" size={17} aria-hidden="true"/>
          </summary>
          <div className="quiz-review-content">
            {context && <QuizContext context={context}/>}
            <dl className="quiz-review-answers">
              <div className={correct ? 'is-correct' : 'is-incorrect'}><dt>Bạn chọn</dt><dd>{selected}</dd></div>
              {!correct && <div className="is-correct"><dt>Đáp án đúng</dt><dd>{answer}</dd></div>}
            </dl>
            <div className="quiz-review-explanation">
              <strong><Lightbulb size={16} aria-hidden="true"/> Giải thích</strong>
              <p>{explanation}</p>
            </div>
          </div>
        </details>
      </li>)}
    </ol> : <p className="quiz-notice" role="status">{filter === 'incorrect' ? 'Bạn đã trả lời đúng tất cả các câu.' : 'Bài này chưa có câu trả lời đúng.'}</p>}
  </section>
}

function QuizResult({ quiz, progress, awarded, signedIn, guestClaim, backLabel, onBack, onReward }: {
  quiz: Quiz; progress: Progress; awarded: number; signedIn: boolean; guestClaim?: Enrollment; backLabel: string; onBack: () => void; onReward: (update: RewardUpdate) => void
}) {
  const { result, box, coinBox } = progress
  const { requestLogin } = useAuth()
  const [opening, setOpening] = useState(false)
  const [boxError, setBoxError] = useState('')
  const [reviewJump, setReviewJump] = useState<{ number: number; request: number } | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const fitAssessment = result.mode === 'fit' ? fitFeedback(result.percent) : undefined
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    heading.current?.focus({ preventScroll: true })
  }, [])
  async function openDuaBox() {
    if (opening) return
    setOpening(true)
    setBoxError('')
    try {
      onReward(await updateQuiz<RewardUpdate>({ id: quiz.id, action: 'open-box' }))
    } catch (error) {
      setBoxError(quizError(error, 'Chưa mở được hộp quà. Bạn có thể thử lại.'))
    } finally {
      setOpening(false)
    }
  }
  async function claimMascot() {
    if (opening || progress.boxClaimed) return
    if (!signedIn) {
      const url = new URL('/quiz', location.origin)
      url.searchParams.set('id', quiz.id)
      url.searchParams.set('claim', 'personality')
      window.history.replaceState(null, '', url)
      requestLogin()
      return
    }
    setOpening(true)
    setBoxError('')
    try {
      const update = await updateQuiz<RewardUpdate>({ id: quiz.id, action: 'claim-personality', answers: guestClaim?.answers, version: guestClaim?.quizVersion })
      onReward(update)
      window.dispatchEvent(new CustomEvent('datalab-shop-changed'))
    } catch (error) {
      setBoxError(quizError(error, 'Chưa nhận được mascot. Bạn có thể thử lại.'))
    } finally {
      setOpening(false)
    }
  }
  const hasDetails = Boolean(fitAssessment || (result.mode === 'knowledge' && result.feedback.length) || (result.mode === 'personality' && result.profile))
  return <section className={`quiz-workspace quiz-result${hasDetails ? ' has-details' : ''}`} aria-labelledby="quiz-result-title">
    <QuizWorkspaceToolbar quiz={quiz} backLabel={backLabel} onBack={onBack} disabled={opening}/>
    <div className="quiz-result-layout">
      <div className="quiz-result-summary">
        <header className="quiz-result-hero">
          <span>{quiz.title}</span>
          <h1 id="quiz-result-title" tabIndex={-1} ref={heading}>
            {result.mode === 'personality' ? result.profile?.title ?? 'Phong cách phân tích' : result.mode === 'fit' ? `${result.percent}% phù hợp` : `${result.correct} / ${result.total} câu đúng`}
          </h1>
          {result.mode === 'knowledge' && <>
            <progress className="quiz-result-progress" aria-label="Tỷ lệ câu đúng" value={result.percent} max={100}/>
            <p>{result.percent}% · {result.passed ? 'Đã đạt' : 'Chưa đạt'}{!result.passed && result.passPercent && ` · Mốc đạt ${result.passPercent}%`}</p>
          </>}
          {fitAssessment && <p className="quiz-fit-score-note">Điểm phản ánh mức hứng thú bạn tự đánh giá ở thời điểm này.</p>}
          {result.mode === 'fit' && (result.questionCount ?? 8) < quiz.questionCount && <p>Kết quả từ bộ câu hỏi trước.</p>}
          {result.mode === 'personality' && (result.legacy || !result.profile) && <p className="quiz-fit-score-note">Kết quả từ bộ câu hỏi trước.</p>}
          {awarded > 0 && <span className="quiz-result-reward"><Coins size={17} aria-hidden="true"/> Đã cộng {formatDua(awarded)} DUA vào ví</span>}
        </header>
        {result.mode === 'knowledge' && result.feedback.length > 0 && <section className="quiz-review-map" aria-labelledby="quiz-review-map-title">
          <h2 id="quiz-review-map-title">Đến câu</h2>
          <div className="quiz-review-map-grid">
            {result.feedback.map(({ correct }, index) => <button key={index} type="button" data-correct={correct}
              aria-label={`Xem câu ${index + 1}, ${correct ? 'đúng' : 'sai'}`}
              onClick={() => setReviewJump(previous => ({ number: index + 1, request: (previous?.request ?? 0) + 1 }))}>
              {index + 1}
            </button>)}
          </div>
        </section>}
        {box && <section className="quiz-box-result" aria-label="Mascot của bạn">
          <PersonalityBoxCard box={box}/>
          <dl className="quiz-mascot-stats">
            <div><dt>Cấp</dt><dd>C</dd></div>
            <div><dt>Gửi tối đa</dt><dd>{formatDua(bankSeries.personality.common.capacity)} DUA</dd></div>
            <div><dt>Lãi mỗi giờ</dt><dd>{new Intl.NumberFormat('vi-VN', { style: 'percent', maximumFractionDigits: 1 }).format(bankSeries.personality.rateNumerator / 400)}</dd></div>
          </dl>
          {progress.boxClaimed
            ? <a className="quiz-secondary" href="/shop?tab=pet#pet-bank-title"><Check size={16} aria-hidden="true"/> Xem trong Hũ Dứa</a>
            : <button type="button" className="quiz-feature-action" disabled={opening} onClick={() => void claimMascot()}>
                <Gift size={18} aria-hidden="true"/> {opening ? 'Đang nhận…' : 'Nhận vật phẩm'}
              </button>}
          {!signedIn && <p>Đăng nhập để thêm mascot vào Hũ Dứa của bạn.</p>}
          {boxError && <p className="quiz-error" role="alert">{boxError}</p>}
        </section>}
        {coinBox && <section className="quiz-coin-box" aria-label="Hộp quà">
          <span className="quiz-coin-box-icon" aria-hidden="true">{coinBox.opened ? <Coins size={25}/> : <Gift size={25}/>}</span>
          {coinBox.opened ? <div role="status"><h3>+{formatDua(coinBox.amount)} DUA</h3><p>Đã cộng vào ví của bạn.</p></div> : <div>
            <h3>Bạn nhận được một hộp quà!</h3>
            <button className="quiz-feature-action" type="button" disabled={opening} onClick={() => void openDuaBox()}>{opening ? 'Đang mở…' : 'Mở hộp quà'}</button>
            {boxError && <p className="quiz-error" role="alert">{boxError}</p>}
          </div>}
        </section>}
      </div>
      {hasDetails && <div className="quiz-result-details">
        {fitAssessment && <div className="quiz-fit-assessment">
          <p>{fitAssessment}</p>
        </div>}
        {result.mode === 'personality' && result.profile && <>
          <p className="quiz-personality-description">{result.profile.description}</p>
          {Boolean(result.profile.reflection?.length) && <PersonalityReflectionTable reflection={result.profile.reflection}/>}
        </>}
        {result.mode === 'knowledge' && <QuizAnswerReview key={reviewJump?.request ?? 0} feedback={result.feedback} jumpTo={reviewJump?.number}/>}
      </div>}
    </div>
  </section>
}
