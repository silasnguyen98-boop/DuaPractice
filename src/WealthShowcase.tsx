import {ArrowRight, Coins, Sparkles, type LucideIcon} from 'lucide-react'
import {useEffect, useState, type ReactNode} from 'react'
import type {CompanionOutfit} from '../shared/data-outfits.mjs'
import CompanionArt from './CompanionArt'
import DesktopMenuArt from './DesktopMenuArt'
import RankChange, {type RankMovement} from './RankChange'
import UserAvatar from './UserAvatar'
import {formatDua} from './duaCurrency.mjs'
import './WealthShowcase.css'

export type ShowcaseEntry = RankMovement & {
  memberId?: string
  name: string
  rank: number
  points: number
  image?: string | null
  avatarFrame?: string | null
  isCurrentUser: boolean
  dua?: {species: string; outfit?: CompanionOutfit}
}

function Name({entry}: {entry: ShowcaseEntry}) {
  return entry.memberId
    ? <a href={`/members/${encodeURIComponent(entry.memberId)}`}>{entry.name}</a>
    : <>{entry.name}</>
}

function Portrait({entry, animated = false}: {entry: ShowcaseEntry; animated?: boolean}) {
  return entry.dua
    ? <CompanionArt species={entry.dua.species} outfit={entry.dua.outfit} animated={animated}/>
    : <UserAvatar image={entry.image} name={entry.name} frame={entry.avatarFrame}/>
}

type WealthBalance = {coins: number; totals: {principal: number; interest: number}}

function WealthSidebar({entries, current, ownerId, showPosition}: {
  entries: ShowcaseEntry[]
  current: ShowcaseEntry | null
  ownerId: string
  showPosition: boolean
}) {
  const [result, setResult] = useState<{ownerId: string; balance?: WealthBalance} | null>(null)
  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/shop/pet-bank', {cache: 'no-store', signal: controller.signal})
      .then(response => {
        if (!response.ok) throw new Error()
        return response.json()
      })
      .then((balance: WealthBalance) => {
        if (![balance?.coins, balance?.totals?.principal, balance?.totals?.interest].every(Number.isFinite)) throw new Error()
        if (!controller.signal.aborted) setResult({ownerId, balance})
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({ownerId})
      })
    return () => controller.abort()
  }, [ownerId])

  const balance = result?.ownerId === ownerId ? result.balance : undefined
  const assets = balance ? balance.coins + balance.totals.principal : undefined
  const topTen = entries[9]
  const target = current && current.rank <= 10
    ? entries.find(entry => entry.rank === current.rank - 1)
    : topTen
  const shortfall = target && assets !== undefined ? Math.max(0, target.points - assets) : undefined
  const money = (amount?: number) => amount === undefined ? '—' : formatDua(amount)
  return <aside className="wealth-sidebar" aria-label="Tài sản và mục tiêu của bạn" aria-busy={result?.ownerId !== ownerId}>
    <section>
      <h3><DesktopMenuArt kind="purse"/>Tài sản của bạn</h3>
      <p>Tổng tài sản hiện tại</p>
      <div className="wealth-sidebar-total"><DesktopMenuArt kind="wallet"/><strong>{money(assets)}</strong><small>DUA</small></div>
      {showPosition&&<div className="wealth-sidebar-rank">
        <span>Vị trí của bạn</span>
        <strong>{current ? `#${current.rank}` : 'Chưa xếp hạng'}</strong>
        {current && (current.rankChange || current.isNew) ? <RankChange entry={current}/> : null}
      </div>}
      {result?.ownerId === ownerId && !balance && <p role="status">Chưa tải được số dư.</p>}
    </section>
    <section className="wealth-wallet-card">
      <h3>Ví DUA</h3>
      <p>Số dư khả dụng</p>
      <strong>{money(balance?.coins)} <small>DUA</small></strong>
      <span className="wealth-sidebar-art" aria-hidden="true"><DesktopMenuArt kind="purse"/></span>
    </section>
    <section className="wealth-jar-card">
      <div className="wealth-wallet-card">
        <h3>Hũ DUA</h3>
        <p>Tiền gốc đang gửi</p>
        <strong>{money(balance?.totals.principal)} <small>DUA</small></strong>
        <span className="wealth-sidebar-art" aria-hidden="true"><DesktopMenuArt kind="jar"/></span>
      </div>
      <div className="wealth-interest">
        <div><p>Lãi có thể nhận</p><strong>{balance ? `+${money(balance.totals.interest)}` : '—'} DUA</strong></div>
        <DesktopMenuArt kind="missions"/>
      </div>
      <a className="wealth-interest-link" href="/shop?tab=pet#pet-bank-title">{balance?.totals.interest ? 'Nhận lãi ngay' : 'Xem Hũ DUA'} <ArrowRight size={16}/></a>
    </section>
    <section>
      <h3><DesktopMenuArt kind="leaderboard"/>Mục tiêu tiếp theo</h3>
      {target && shortfall !== undefined && assets !== undefined ? <>
        <p>{shortfall > 0 ? `Còn ${money(shortfall)} DUA để chạm mốc hạng ${target.rank}` : `Đã chạm mốc tài sản hạng ${target.rank}`}</p>
        <progress aria-label={`Tiến độ đến mốc hạng ${target.rank}`} max={Math.max(1, target.points)} value={assets}/>
        <div className="wealth-goal-amounts"><span>{money(assets)}</span><span>{money(target.points)} DUA</span></div>
      </> : <p>{current?.rank === 1 ? 'Bạn đang dẫn đầu bảng xếp hạng.' : 'Chưa có mốc tài sản để so sánh.'}</p>}
      <div className="wealth-goal-links">
        <a href="/garden">Vào nông trại <ArrowRight size={14} aria-hidden="true"/></a>
        <a href="/shop?tab=pet#pet-bank-title">Vào ngân hàng <ArrowRight size={14} aria-hidden="true"/></a>
      </div>
    </section>
  </aside>
}

export default function RankingShowcase<Entry extends ShowcaseEntry>({entries, current, showPosition, title = 'Tài phiệt', wealthOwnerId, sidebar, icon: Icon = Coins, unit = 'DUA', format = formatDua, detail}: {
  entries: Entry[]
  current: Entry | null
  showPosition: boolean
  title?: string
  wealthOwnerId?: string
  sidebar?: ReactNode
  icon?: LucideIcon
  unit?: string
  format?: (value: number) => string
  detail?: (entry: Entry) => string
}) {
  function amount(entry: Entry | null) {
    return <span className="ranking-showcase-amount">
      <Icon size={16} aria-hidden="true"/><strong>{format(entry?.points??0)}</strong><small>{unit}</small>
      {entry&&detail&&<small className="ranking-showcase-amount-detail">{detail(entry)}</small>}
    </span>
  }
  return <div className={`wealth-showcase study-showcase${(showPosition||sidebar||wealthOwnerId)?' has-sidebar':''}`}>
    <div className="study-showcase-main">
    {!!entries.length&&<ol className="ranking-showcase-podium" aria-label={`Top 3 ${title}`}>
      {entries.slice(0,3).map((entry,index)=><li key={entry.memberId??index} className={`ranking-showcase-card ranking-showcase-place-${index+1}`}>
          <div className={`ranking-showcase-portrait${entry.dua?' has-dua':''}`}><Portrait entry={entry} animated/></div>
          <div className="ranking-showcase-plinth">
            <span className="ranking-showcase-rank-label"><span>Hạng</span><strong>{entry.rank}</strong></span>
            <h3><Name entry={entry}/></h3>
            {amount(entry)}
            <RankChange entry={entry}/>
          </div>
        </li>)}
    </ol>}
    {entries.length>3&&<ol className="wealth-showcase-list" start={4} aria-label="Các vị trí còn lại">
      {entries.slice(3).map((entry,index)=><li key={entry.memberId??index} className={entry.isCurrentUser?'is-current':''}>
        <span className="ranking-showcase-rank">{entry.rank}</span>
        <span className="wealth-showcase-member"><Name entry={entry}/><RankChange entry={entry}/></span>
            {amount(entry)}
      </li>)}
    </ol>}
    {!entries.length&&<p>Chưa có người xếp hạng.</p>}
    </div>
    {sidebar ?? (wealthOwnerId ? <WealthSidebar key={wealthOwnerId} ownerId={wealthOwnerId} entries={entries} current={current} showPosition={showPosition}/> : showPosition&&<section className="wealth-showcase-personal" aria-label={`Vị trí ${title} của bạn`}>
      <h3><Sparkles size={16} aria-hidden="true"/>Vị trí của bạn</h3>
      <div className="wealth-showcase-personal-row">
        {current&&<div className="wealth-showcase-thumb"><Portrait entry={current}/></div>}
        <div><strong>{current?<Name entry={current}/>:'Chưa xếp hạng'}</strong>
          {current&&<small>Hạng {current.rank}</small>}
        </div>
      </div>
      <div className="wealth-showcase-personal-score">{amount(current)}
      </div>
    </section>)}
  </div>
}
