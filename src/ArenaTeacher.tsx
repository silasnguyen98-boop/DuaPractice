import type { ArenaState } from './arenaModel'

export const teacherImage = '/images/arena/co-giao-dua-v1.png'

type Props = { state: ArenaState; seconds: number; connected: boolean }
function teacherLine(state: ArenaState, seconds: number, connected: boolean) {
  if (!connected) return 'Cô đang kết nối lại với lớp. Các bạn chờ cô một chút nhé!'
  if(state.phase==='waiting'&&state.manualStart)return (state.room.activeCount??0)<2?'Mình cần thêm một bạn nữa! Chia sẻ phòng để rủ bạn vào chơi nhé.':state.room.isOwner?'Các bạn đã đến rồi! Chủ phòng bấm bắt đầu khi sẵn sàng nhé.':'Đủ bạn rồi nè! Mình chờ chủ phòng bắt đầu nhé.'
  if (state.phase === 'waiting') return seconds <= 10
    ? 'Sắp bắt đầu rồi! Các bạn sẵn sàng cùng cô chưa?'
    : state.room.count > 1 ? 'Các bạn đến rồi nè! Mình chờ thêm bạn rồi cùng bắt đầu nhé.' : 'Chào bạn! Rủ thêm bạn bè vào chơi cùng cô nhé.'
  if (state.phase === 'results') return state.me?.score === state.room.questionCount
    ? 'Xuất sắc, bạn trả lời đúng hết rồi! Cô tặng bạn một tràng pháo tay!'
    : 'Cảm ơn các bạn đã chơi cùng cô! Mỗi câu hỏi là một điều mới mình học được nhé.'
  if (state.phase === 'reveal') {
    if (state.roundHighlights?.fastestCorrect) return `Có bạn trả lời đúng rồi nè! Chúc mừng ${state.roundHighlights.fastestCorrect.name} trả lời đúng nhanh nhất câu vừa rồi nhé!`
    if (state.roundHighlights && state.roundHighlights.correctCount === 0) return 'Câu này hơi khó nhỉ! Mình cùng xem giải thích, câu sau cố gắng tiếp nhé.'
    return 'Mình cùng xem đáp án và học thêm một chút nhé!'
  }
  if (seconds <= 3) return 'Ôi, còn 3 giây cuối thôi! Các bạn chốt đáp án nhé!'
  if (state.choice !== null) return 'Cô nhận được đáp án của bạn rồi! Mình chờ các bạn còn lại nhé.'
  if ((state.answeredCount ?? 0) > 0) return 'Có bạn chốt đáp án rồi nè! Các bạn cứ bình tĩnh suy nghĩ nhé.'
  if (state.index === state.room.questionCount - 1) return 'Câu cuối rồi! Cố lên, cô cổ vũ các bạn!'
  if (state.index === Math.floor(state.room.questionCount / 2)) return 'Đi được nửa đường rồi! Cùng cố gắng tiếp nhé.'
  return ['Đọc kỹ câu hỏi nhé. Cô tin các bạn làm được!', 'Câu tiếp theo nào! Bình tĩnh suy nghĩ rồi chọn đáp án nhé.', 'Bình tĩnh suy nghĩ, cô chờ đáp án của các bạn nhé.', 'Các bạn làm tốt lắm! Mình thử câu này nhé.'][state.index] ?? 'Cùng cô khám phá câu hỏi này nhé!'
}

export default function ArenaTeacher({ state, seconds, connected }: Props) {
  const text = teacherLine(state, seconds, connected)
  return <div className={`arena-teacher${state.phase === 'question' && seconds <= 3 ? ' is-urgent' : ''}`}>
    <img src={teacherImage} alt="Cô giáo Dứa"/>
    <div className="arena-teacher-bubble"><div className="arena-teacher-heading"><strong>Cô giáo Dứa</strong></div><p role="status" aria-live="polite" aria-atomic="true">{text}</p></div>
  </div>
}
