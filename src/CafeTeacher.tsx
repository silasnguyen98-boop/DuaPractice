import {cafeGuestAnswerCount} from './cafeGuestActivity'
import {CAFE_TEACHER_RESULT_MS} from '../shared/pet-cafe.mjs'
import {useEffect, useRef, useState} from 'react'
import {Clock3, Coins, Sparkles, Users, X} from 'lucide-react'
import DataSquadArt from './DataSquadArt'
import {formatDua} from './duaCurrency.mjs'
import './CafeTeacher.css'

const labels = ['A', 'B', 'C', 'D']
const api = '/api/pet-room/teacher'
const resultTiming = CAFE_TEACHER_RESULT_MS
const explanationAndTransition = resultTiming.explanation + resultTiming.transition
const countThroughTransition = resultTiming.count + explanationAndTransition
const winnerThroughTransition = resultTiming.winner + countThroughTransition
const sqlTokens = /('[^']*')|\b(AVG|COALESCE|COUNT|MAX|MIN|NULLIF|SUM)\b|\b(AND|AS|ASC|BETWEEN|BY|CASE|CROSS|DESC|DISTINCT|ELSE|END|EXCEPT|FROM|GROUP|HAVING|IN|INNER|INTERSECT|IS|JOIN|LEFT|LIKE|NOT|ON|OR|ORDER|RIGHT|SELECT|SQL|THEN|UNION|ALL|WHEN|WHERE)\b|\b(NULL|TRUE|FALSE|\d+(?:\.\d+)?)\b|\b([a-z]+(?:_[a-z]+)+|amount|city|email|name|orders|score|status|students|total|customers)\b|([<>]=?|[=+*])/g

function TeacherSql({text}: {text: string}) {
  const parts = []
  let cursor = 0
  for (const match of text.matchAll(sqlTokens)) {
    const start = match.index!
    if (start > cursor) parts.push(text.slice(cursor, start))
    const tone = match[1] ? 'literal' : match[2] ? 'function' : match[3] ? 'keyword' : match[4] ? 'literal' : match[5] ? 'identifier' : 'operator'
    parts.push(<span key={start} className={`teacher-sql-${tone}`}>{match[0]}</span>)
    cursor = start + match[0].length
  }
  parts.push(text.slice(cursor))
  return <>{parts}</>
}

type Wallet = {coins: number; version: number}
type Question = {text: string; choices: string[]}
const difficultyLabels = {easy: 'Dễ', medium: 'Trung bình', hard: 'Khó'}
const levelLabels = {1: 'Beginner', 2: 'Basic', 3: 'Intermediate', 4: 'Advanced', 5: 'Expert'}
type Note = {answer: number; explanation: string}
export type TeacherSnapshot = {
  serverNow: number
  wallet?: Wallet | null
  round: (Question & {
    id: number; closesAt: number; nextAt: number; choice: number | null; reward: number | null
    difficulty?: keyof typeof difficultyLabels
    level?: keyof typeof levelLabels
    result: (Note & {winnerName: string | null; correctCount: number; participantCount?: number}) | null
  }) | null
}
export type TeacherView = TeacherSnapshot & {offset: number; choiceAt?: number}

export function teacherWalletChanged(wallet: Wallet) {
  window.dispatchEvent(new CustomEvent('datalab-garden-changed', {detail: {...wallet, silentSpend: true}}))
}

async function requestTeacher<T>(path: string, body?: object, signal = AbortSignal.timeout(7000)): Promise<T> {
  const response = await fetch(api + path, {
    cache: 'no-store',
    signal,
    ...(body ? {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)} : {}),
  })
  const data = await response.json()
  if (!response.ok) throw Error(data.error ?? 'Chưa kết nối được với Thầy Tuấn Mạnh Data. Bạn thử lại nhé.')
  return data as T
}

export function CafeTeacherReward({amount}: {amount: number}) {
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 4600)
    return () => window.clearTimeout(timer)
  }, [])

  if (!visible) return null
  return <div className="cafe-teacher-reward-popup" role="status">
    <span className="cafe-teacher-reward-coin" aria-hidden="true"><Coins size={23}/></span>
    <span className="cafe-teacher-reward-copy">
      <strong>Trả lời đúng!</strong>
      <span>+{formatDua(amount)} DUA</span>
    </span>
    <Sparkles className="cafe-teacher-reward-sparkles" size={20} aria-hidden="true"/>
  </div>
}

export function CafeTeacherNpc({round, clock, onOpen, disabled}: {
  round: TeacherView | null; clock: number; onOpen: () => void; disabled: boolean
}) {
  const current = round?.round
  const serverTime = round ? Math.max(round.serverNow, clock + round.offset) : 0
  const seconds = current ? Math.max(0, Math.ceil((current.closesAt - serverTime) / 1000)) : 0
  const result = current?.result
  const timeLeft = current ? current.nextAt - serverTime : Infinity
  const showTransition = !!result && timeLeft <= resultTiming.transition
  const showExplanation = !!result && timeLeft <= explanationAndTransition
  const showCount = !!result && timeLeft <= countThroughTransition
  const showWinner = !!result && timeLeft <= winnerThroughTransition && !showCount
  const spot = current ? (current.id - 1 + Number(showTransition)) % 4 : 0
  return <div className="cafe-teacher-position" data-spot={spot} data-stepping={showTransition || undefined}>
    {current && <div className="cafe-teacher-speech">
      <div role="status">
        {showTransition ? <strong>Chúng ta tiếp tục với câu tiếp theo nhé!</strong>
          : showExplanation && result ? <span><TeacherSql text={result.explanation}/></span>
          : showCount && result?.participantCount !== undefined ?
            <strong>Có {result.participantCount + cafeGuestAnswerCount(current.id, current.closesAt)} bạn vừa trả lời câu này!</strong>
          : showCount || showWinner && !result?.winnerName ? <strong>
            {result?.correctCount
              ? `Có ${result.correctCount} bạn đã trả lời đúng câu này của thầy!`
              : 'Chưa có bạn nào trả lời đúng câu này của thầy!'}
          </strong>
          : showWinner && result?.winnerName ? <>
            <strong>Chúc mừng {result.winnerName} trả lời đúng sớm nhất!</strong>
            {!!current.reward && <strong className="cafe-teacher-reward">Bạn nhận +{formatDua(current.reward)} DUA</strong>}
          </>
          : result ? <strong>Đáp án {labels[result.answer]} · <code><TeacherSql text={current.choices[result.answer]}/></code></strong>
          : <strong><TeacherSql text={current.text}/></strong>}
      </div>
    </div>}
    {current && !current.result && <small className="cafe-teacher-countdown" aria-label={seconds ? `Còn ${seconds} giây` : 'Đang chấm đáp án'}>
      <Clock3 size={12} aria-hidden="true"/>{seconds ? `${seconds}s` : 'Đang chấm…'}
    </small>}
    <button type="button" className="cafe-teacher-npc" aria-label="Trò chuyện với Thầy Tuấn Mạnh Data" disabled={disabled} onClick={onOpen}>
      <span className="pet-room-name cafe-teacher-name">Thầy Tuấn Mạnh Data</span>
      <DataSquadArt species="data-teacher" costume="santa" mood={showWinner && result?.winnerName ? 'happy' : 'idle'}/>
    </button>
  </div>
}

export function CafeTeacherAnswerBubble({round, alignment}: {
  round: NonNullable<TeacherSnapshot['round']>; alignment: string
}) {
  if (round.choice === null || round.result) return null
  return <span className={`pet-room-speech cafe-teacher-answer-bubble ${alignment}`} role="status">
    <span className="pet-room-speech-text">
      <strong>{labels[round.choice]}</strong>{' · '}
      <code><TeacherSql text={round.choices[round.choice]}/></code>
    </span>
  </span>
}

function Choices({question, choice, answer, disabled, onChoose}: {
  question: Question; choice: number | null; answer?: number; disabled: boolean; onChoose: (index: number) => void
}) {
  const hasLongOptions = question.choices.some(text => text.length > 28)
  return <div className="cafe-teacher-choices" data-long-options={hasLongOptions || undefined} role="group" aria-label="Bốn đáp án">
    {question.choices.map((text, index) => <button type="button" key={index}
      disabled={disabled} aria-pressed={choice === index}
      data-correct={answer === index || undefined} onClick={() => onChoose(index)}>
      <span>{labels[index]}</span><code><TeacherSql text={text}/></code>
    </button>)}
  </div>
}

export function CafeTeacherRound({view, clock, disabled, onUpdate}: {
  view: TeacherView | null; clock: number; disabled: boolean
  onUpdate: (snapshot: TeacherSnapshot) => void
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const round = view?.round
  if (!round || !view || round.result || round.choice !== null || busy) return null
  const serverTime = Math.max(view.serverNow, clock + view.offset)
  const remaining = Math.max(0, Math.ceil((round.closesAt - serverTime) / 1000))
  async function answer(choice: number) {
    if (!round || busy || round.choice !== null || !remaining) return
    setBusy(true)
    setError('')
    try { onUpdate(await requestTeacher<TeacherSnapshot>('/play', {action: 'answer', roundId: round.id, choice})) }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Chưa gửi được đáp án.') }
    finally { setBusy(false) }
  }
  return <section className="cafe-teacher-round" aria-label="Câu hỏi SQL của Thầy Tuấn Mạnh Data" tabIndex={-1}>
    {round.level ? <small>Level {round.level} · {levelLabels[round.level]}</small> :
      round.difficulty && <small>Độ khó · {difficultyLabels[round.difficulty]}</small>}
    <Choices question={round} choice={null} disabled={disabled || !remaining}
      onChoose={index => void answer(index)}/>
    {error && <p className="cafe-teacher-error" role="alert">{error}</p>}
  </section>
}

export function CafeTeacherDialog({onClose, onPlay}: {
  onClose: () => void; onPlay: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => { dialog.current?.showModal() }, [])

  return <dialog ref={dialog} className="cafe-teacher-dialog" aria-labelledby="cafe-teacher-title" onClose={onClose}>
    <header>
      <DataSquadArt species="data-teacher" costume="santa"/>
      <div><h2 id="cafe-teacher-title">Thầy Tuấn Mạnh Data</h2>
        <p>Đố vui SQL cùng bạn học</p></div>
      <button type="button" className="cafe-teacher-close" aria-label="Đóng" onClick={() => dialog.current?.close()}><X size={20}/></button>
    </header>
    <div className="cafe-teacher-modes">
      <button type="button" onClick={onPlay}><Users size={22}/><strong>Chơi cùng bạn học</strong><span>Câu hỏi tự mở trong khung chat.</span></button>
      <p>Trả lời đúng nhận 10.000 DUA. Bạn trả lời đúng sớm nhất trong lượt chung nhận 25.000 DUA.</p>
    </div>
  </dialog>
}
