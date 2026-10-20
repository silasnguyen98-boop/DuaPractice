import { Crown, Info, Medal, Swords, Target, Trophy, Zap } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import AppNavigation from './AppNavigation'
import { useAuth } from './authState'
import type { LearningRoute } from './routeModel'
type Entry = { rank: number; name: string; image?: string | null; points: number; completed: number; sqlCompleted: number; pythonCompleted: number; isCurrentUser: boolean }
type Board = { entries: Entry[]; currentUser: Entry | null; total: number; pointsPerLesson: number; periodStart?: number; periodEnd?: number }
function PodiumAvatar({ entry }: { entry?: Entry }) {
  const [failed, setFailed] = useState<string | null>(null)
  const image = entry?.image
  return <div className="podium-avatar" aria-hidden="true">{image && image.startsWith('https://') && failed !== image ? <img src={image} alt="" referrerPolicy="no-referrer" onError={() => setFailed(image)}/> : entry ? entry.name.trim().charAt(0).toLocaleUpperCase('vi') : '—'}</div>
}
export default function LeaderboardPage({ language, onLanguage, onSection }: { language: LearningRoute['language']; onLanguage: (language: LearningRoute['language']) => void; onSection: (section: LearningRoute['section']) => void }) {
  const { user, loading: authLoading, requestLogin } = useAuth()
  const rulesDialog = useRef<HTMLDialogElement>(null)
  const rulesTitleId = useId()
  const [period, setPeriod] = useState<'all' | 'week' | 'month' | 'year'>('all')
  const [previous,setPrevious] = useState(false)
  const selectedPeriod = previous && (period==='week' || period==='month') ? `previous-${period}` : period
  const [refresh, setRefresh] = useState(0)
  const userId = user?.id
  const requestKey = `${userId ?? ''}:${selectedPeriod}:${refresh}`
  const [result, setResult] = useState<{ key: string; board: Board | null; error: string }>({ key: '', board: null, error: '' })
  const board = result.key === requestKey ? result.board : null
  const error = result.key === requestKey ? result.error : ''
  const loading = Boolean(userId && result.key !== requestKey)
  useEffect(() => {
    if (!userId) return
    const controller = new AbortController()
    fetch(`/api/learning/leaderboard?subject=all&period=${selectedPeriod}`, { credentials: 'same-origin', signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error(response.status === 401 ? 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.' : 'Chưa tải được bảng xếp hạng. Vui lòng thử lại.')
        return response.json() as Promise<Board>
      })
      .then(value => { if (!controller.signal.aborted) setResult({ key: requestKey, board: value, error: '' }) })
      .catch(reason => { if (!controller.signal.aborted) setResult({ key: requestKey, board: null, error: reason.message }) })
    return () => controller.abort()
  }, [userId, selectedPeriod, requestKey])
  useEffect(() => {
    if (previous || !['week','month'].includes(period) || !board?.periodEnd) return
    const end = board.periodEnd
    let timer:number
    const schedule = () => {
      timer = window.setTimeout(() => {
        if (Date.now() >= end) setRefresh(value => value + 1)
        else schedule()
      }, Math.min(2147483647, Math.max(0, end - Date.now()) + 100))
    }
    schedule()
    return () => window.clearTimeout(timer)
  }, [period, previous, board?.periodEnd])
  const formatDate = (time:number) => new Date(time).toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})
  const current = board?.currentUser
  return <div className="app-shell general-shell leaderboard-game-shell"><AppNavigation section="leaderboard" language={language} onLanguage={onLanguage} onSection={onSection} trail="Bảng xếp hạng"/><main className="leaderboard-main">
    <header className="leaderboard-heading"><div><p className="eyebrow"><Swords size={16} aria-hidden="true"/>ĐẤU TRƯỜNG HỌC TẬP</p><h1>Bảng xếp hạng</h1><p>Học mỗi ngày. Tích lũy XP. Chinh phục bảng xếp hạng.</p></div><button className="leaderboard-rules-button" onClick={() => rulesDialog.current?.showModal()}><Info size={15} aria-hidden="true"/>Quy tắc xếp hạng</button></header>
    {authLoading ? <p role="status">Đang kiểm tra đăng nhập…</p> : !user ? <section className="leaderboard-empty"><h2>Học cùng mọi người</h2><p>Đăng nhập để xem bảng xếp hạng và điểm của bạn.</p><button className="check-button" onClick={() => requestLogin()}>Đăng nhập</button></section> : <>
      <div className="leaderboard-controls"><div className="leaderboard-toolbar"><nav className="leaderboard-periods" aria-label="Kỳ xếp hạng">{([{ id: 'all', title: 'Tổng' }, { id: 'week', title: 'Tuần' }, { id: 'month', title: 'Tháng' }, { id: 'year', title: 'Năm' }] as const).map(item => <button key={item.id} aria-pressed={period === item.id} onClick={() => {setPeriod(item.id);setPrevious(false)}}>{item.title}</button>)}</nav>{board && <p className="leaderboard-participants">{board.total.toLocaleString('vi-VN')} người tham gia</p>}</div>
      {(period==='week' || period==='month') && <div className="leaderboard-period-detail"><div className="leaderboard-period-summary"><strong>{previous ? (period==='week'?'Top 10 tuần trước':'Top 10 tháng trước') : (period==='week'?'BXH tuần này':'BXH tháng này')}</strong><span>{board?.periodStart && board?.periodEnd ? `${formatDate(board.periodStart)} – ${formatDate(board.periodEnd-1)}`:'Đang tải kỳ xếp hạng…'}</span></div><button className="leaderboard-history-button" aria-pressed={previous} onClick={()=>setPrevious(value=>!value)}>{previous ? (period==='week'?'← Tuần này':'← Tháng này') : (period==='week'?'Top 10 tuần trước →':'Top 10 tháng trước →')}</button></div>}
      {(period==='week' || period==='month') && <p className="leaderboard-week-note">{period==='week'?'Chốt 23:59:59 Chủ nhật':'Chốt 23:59:59 ngày cuối tháng'} · Giờ Việt Nam</p>}
      </div>
      {loading && <div className="leaderboard-skeleton" role="status" aria-label="Đang tải bảng xếp hạng"><div/><div/><div/><span>Đang tải bảng xếp hạng…</span></div>}
      {error && <div role="alert" className="leaderboard-empty"><p>{error}</p><button className="check-button" onClick={() => setRefresh(value => value + 1)}>Thử lại</button></div>}
      {board && <>
        <section className="leaderboard-top-group" aria-label="Bảng xếp hạng">
          <section className="leaderboard-podium-section" aria-label="Top 3"><ol className="leaderboard-podium">{Array.from({ length: 3 }, (_, index) => {
            const entry = board.entries[index]
            return <li key={index} className={`leaderboard-podium-card podium-${index + 1}${entry?.isCurrentUser ? ' leaderboard-current' : ''}${!entry ? ' leaderboard-vacant' : ''}`}><div className="podium-emblem" aria-hidden="true">{index === 0 ? <Crown size={30}/> : <Medal size={28}/>}</div><PodiumAvatar entry={entry}/><h3><span className="podium-name">{entry?.name ?? 'Chưa có người xếp hạng'}</span>{entry?.isCurrentUser && <span className="leaderboard-you">Bạn</span>}</h3><p className="podium-xp"><Zap size={14} aria-hidden="true"/><strong>{entry?.points ?? '—'}</strong> XP</p></li>
          })}</ol></section>
          <section className="leaderboard-top-ten" aria-label="Các vị trí tiếp theo"><h2><Trophy size={19} aria-hidden="true"/>Các vị trí tiếp theo</h2><div className="leaderboard-table-wrap"><table className="leaderboard-table"><thead><tr><th scope="col">Hạng</th><th scope="col">Tên</th><th scope="col">Điểm XP</th></tr></thead><tbody>{Array.from({ length: 7 }, (_, index) => {
            const entry = board.entries[index + 3]
            return <tr key={index} className={entry?.isCurrentUser ? 'leaderboard-current' : !entry ? 'leaderboard-vacant' : ''}><td><span className="leaderboard-rank-badge">{entry?.rank ?? index + 4}</span></td><th scope="row">{entry?.name ?? 'Chưa có người xếp hạng'}{entry?.isCurrentUser && <span className="leaderboard-you">Bạn</span>}</th><td><strong>{entry?.points ?? '—'}</strong></td></tr>
          })}</tbody></table></div></section>
        </section>
        {!board.entries.length && <p className="leaderboard-count">{previous?`${period==='week'?'Tuần':'Tháng'} trước chưa có người dùng tích lũy XP.`:'Chưa có điểm học tập. Hoàn thành bài học hoặc bài thực hành để bắt đầu tích lũy XP.'}</p>}
        <section className="leaderboard-position" aria-label="Vị trí của bạn"><h2><Target size={20} aria-hidden="true"/>Vị trí của bạn</h2><p className="leaderboard-motivation"><Zap size={15} aria-hidden="true"/>Mỗi bài hoàn thành thêm {board.pointsPerLesson} XP. Tiếp tục học để vươn lên!</p><div className="leaderboard-table-wrap"><table className="leaderboard-table"><thead><tr><th scope="col">Hạng</th><th scope="col">Tên</th><th scope="col">Điểm XP</th></tr></thead><tbody><tr className="leaderboard-current"><td>{current ? `#${current.rank}` : 'Chưa xếp hạng'}</td><th scope="row">{current?.name ?? user.name}</th><td><strong>{current?.points ?? 0}</strong></td></tr></tbody></table></div></section>
      </>}
    </>}
  </main><dialog ref={rulesDialog} className="domain-dialog leaderboard-rules-dialog" aria-labelledby={rulesTitleId} onClick={event => { if (event.target === event.currentTarget) rulesDialog.current?.close() }}><button className="domain-dialog-close" aria-label="Đóng quy tắc" onClick={() => rulesDialog.current?.close()}>×</button><h2 id={rulesTitleId}>Quy tắc xếp hạng</h2><ul><li>Tổng XP gồm bài Học tập, bài thực hành SQL/Python và bài hướng dẫn chứng chỉ đã hoàn thành được lưu trên hệ thống.</li><li>Mỗi bài hoàn thành được 10 XP và chỉ tính một lần trong từng khóa. Học hoặc làm lại bài không cộng thêm XP.</li><li>Bài Học tập và hướng dẫn chứng chỉ được ghi nhận khi bấm “Đã học xong”. Bài thực hành được ghi nhận khi vượt qua kiểm tra bài.</li><li>Tuần chốt lúc 23:59:59 Chủ nhật và bắt đầu lại lúc 00:00 thứ Hai, theo giờ Việt Nam. Tháng chốt lúc 23:59:59 ngày cuối tháng và bắt đầu lại lúc 00:00 ngày 1. Top 10 tuần/tháng trước chỉ gồm người có XP trong kỳ đó. Tháng và năm tính theo lịch hiện tại. XP theo kỳ tính theo lần đầu hoàn thành; làm lại bài không chuyển điểm sang kỳ mới. Với bài cũ, dùng thời điểm lưu tiến độ hoàn thành gần nhất trước khi tính năng theo kỳ được thêm.</li><li>Điểm cao hơn xếp trước. Cùng điểm được xếp cùng hạng; thứ tự hiển thị theo tên. Ba vị trí dẫn đầu được trình bày riêng; các vị trí tiếp theo nằm trong bảng bên dưới.</li><li>Mọi tài khoản trên hệ thống đều tham gia bảng xếp hạng, kể cả tài khoản chưa có điểm. Vị trí của bạn vẫn hiển thị khi nằm ngoài nhóm dẫn đầu.</li></ul><button className="check-button" onClick={() => rulesDialog.current?.close()}>Đã hiểu</button></dialog></div>
}
