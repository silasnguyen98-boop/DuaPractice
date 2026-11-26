import {useEffect, useId, useState} from 'react'
import {BookOpen, Swords} from 'lucide-react'
import RankingPodium from './RankingPodium'

type Entry = {
  memberId: string; name: string; rank: number; points: number; tiebreak: number
  image: string | null; avatarFrame: string | null; isCurrentUser: boolean
}
type Board = {entries: Entry[]; currentUser: Entry | null}
type CafeBoards = {study: Board; rps: Board}

const boards = [
  {id: 'study', title: 'Top học giỏi', icon: BookOpen, points: 'Câu đúng', tiebreak: 'Câu đúng sớm nhất',
    description: 'Xếp theo số câu SQL trả lời đúng cùng Thầy Tuấn Mạnh Data. Nếu bằng nhau, ai trả lời đúng sớm nhất nhiều lần hơn sẽ xếp trên.'},
  {id: 'rps', title: 'Oẳn tù tì', icon: Swords, points: 'Trận thắng', tiebreak: 'Trận hòa',
    description: 'Xếp theo số trận thắng. Nếu bằng nhau, ai có nhiều trận hòa hơn sẽ xếp trên.'},
] as const
const count = (value: number) => value.toLocaleString('vi-VN')

export default function CafeLeaderboard({showPosition}: {showPosition: boolean}) {
  const tabsId = useId()
  const [activeBoard, setActiveBoard] = useState<keyof CafeBoards>('study')
  const [data, setData] = useState<CafeBoards | null>(null)
  const [error, setError] = useState(false)
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/learning/cafe-leaderboard', {cache: 'no-store', signal: controller.signal})
      .then(response => {
        if (!response.ok) throw new Error('Chưa tải được BXH Tiệm Trà Dứa.')
        return response.json() as Promise<CafeBoards>
      })
      .then(value => { if (!controller.signal.aborted) setData(value) })
      .catch(() => { if (!controller.signal.aborted) setError(true) })
    return () => controller.abort()
  }, [retry])

  return <>
    <div className="leaderboard-tabs" role="tablist" aria-label="Bảng xếp hạng Tiệm Trà Dứa">
      {boards.map(({id, title, icon: Icon}) => <button key={id} type="button" role="tab"
        id={`${tabsId}-${id}-tab`} aria-controls={`${tabsId}-${id}-panel`}
        aria-selected={activeBoard === id} tabIndex={activeBoard === id ? 0 : -1}
        onClick={() => setActiveBoard(id)} onKeyDown={event => {
          if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
          event.preventDefault()
          const next = event.key === 'Home' ? 'study' : event.key === 'End' ? 'rps' : id === 'study' ? 'rps' : 'study'
          setActiveBoard(next)
          document.getElementById(`${tabsId}-${next}-tab`)?.focus()
        }}><Icon size={18}/>{title}</button>)}
    </div>
    {boards.map(({id, title, icon: Icon, points, tiebreak, description}) => {
      const panel = {id: `${tabsId}-${id}-panel`, 'aria-labelledby': `${tabsId}-${id}-tab`, hidden: activeBoard !== id}
      if (error) return <div key={id} role="tabpanel" tabIndex={0} {...panel}><div className="leaderboard-empty" role="alert"><p>Chưa tải được BXH Tiệm Trà Dứa.</p><button className="check-button" onClick={() => {setError(false);setRetry(value => value + 1)}}>Thử lại</button></div></div>
      if (!data) return <div key={id} role="tabpanel" tabIndex={0} {...panel}><p role="status">Đang tải BXH Tiệm Trà Dứa…</p></div>
      const {entries, currentUser} = data[id]
      return <section key={id} className="leaderboard-top-ten" role="tabpanel" tabIndex={0} {...panel}>
        <div className="leaderboard-period-toolbar">
          <div><h2><Icon size={19}/>{title}</h2><p>{description}</p></div>
          <a className="leaderboard-cafe-cta" href="/tiem-tra-dua">Vào Quán trà Dứa</a>
        </div>
        {entries.length ? <>
          <RankingPodium entries={entries} renderStats={entry => entry && <div className="wealth-earnings">
            <p className="podium-coins"><strong>{count(entry.points)}</strong> {points.toLocaleLowerCase('vi-VN')}</p>
            <p className="podium-xp">{count(entry.tiebreak)} {tiebreak.toLocaleLowerCase('vi-VN')}</p>
          </div>}/>
          {entries.length > 3 && <div className="leaderboard-table-wrap"><table className="leaderboard-table" aria-label={`Các vị trí tiếp theo · ${title}`}>
            <thead><tr><th scope="col">Hạng</th><th scope="col">Tên</th><th scope="col">{points}</th><th scope="col">{tiebreak}</th></tr></thead>
            <tbody>{entries.slice(3).map(entry => <tr key={entry.memberId} className={entry.isCurrentUser ? 'leaderboard-current' : ''}>
              <td>{entry.rank}</td><th scope="row"><a className="leaderboard-member-link" href={`/members/${encodeURIComponent(entry.memberId)}`}>{entry.name}</a></th>
              <td>{count(entry.points)}</td><td>{count(entry.tiebreak)}</td>
            </tr>)}</tbody>
          </table></div>}
        </> : <p>Chưa có người xếp hạng.</p>}
        {showPosition && <p className="leaderboard-participants">{currentUser
          ? `Hạng của bạn: #${currentUser.rank} · ${count(currentUser.points)} ${points.toLocaleLowerCase('vi-VN')} · ${count(currentUser.tiebreak)} ${tiebreak.toLocaleLowerCase('vi-VN')}`
          : 'Bạn chưa có thứ hạng.'}</p>}
      </section>
    })}
  </>
}
