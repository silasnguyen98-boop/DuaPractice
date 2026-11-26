import type {ReactNode} from 'react'
import RankingSnapshotNote,{type SnapshotTiming} from './RankingSnapshotNote'

export default function RankingBoardToolbar({board,children}:{
  board?: (SnapshotTiming&{total:number})|null
  children: ReactNode
}) {
  return <div className="study-board-toolbar">
    {children}
    <div className="study-board-meta">
      {board&&<>
      <p>{board.total.toLocaleString('vi-VN')} người tham gia</p>
      <RankingSnapshotNote board={board} compact/>
      </>}
    </div>
  </div>
}
