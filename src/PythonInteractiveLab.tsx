import { useEffect, useState } from 'react'
import { Play, Pause, RotateCcw } from 'lucide-react'

type Frame = { code: string; values: string[]; message: string; output?: string }
const headings: Record<string, string> = {
  '01': 'Biến lời bạn viết thành lời máy nói', '02': 'Theo dõi biến đổi giá trị',
  '03': 'Chia kẹo vào từng túi', '04': 'Chạm vào từng ký tự',
  '05': 'Đổi tuổi để thấy chương trình rẽ nhánh', '06': 'Xem vòng lặp cộng từng số',
  '07': 'Thêm và lấy phần tử khỏi danh sách', '08': 'Đưa dữ liệu qua một hàm',
}

export default function PythonInteractiveLab({ chapter }: { chapter: string }) {
  const [number, setNumber] = useState(chapter === '05' ? 16 : chapter === '03' ? 7 : chapter === '08' ? 3 : 18)
  const [text, setText] = useState(chapter === '04' ? 'Python' : 'Xin chào!')
  const [position, setPosition] = useState(0)
  const [items, setItems] = useState(['Python', 'SQL'])
  const [item, setItem] = useState('Excel')
  const [frame, setFrame] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1400)
  const [guess, setGuess] = useState<string | null>(null)
  const [checked, setChecked] = useState(false)
  const chars = Array.from(text)
  const selected = Math.min(position, Math.max(0, chars.length - 1))
  const frames: Frame[] = chapter === '01' ? [
    { code: `print(${JSON.stringify(text)})`, values: ['Câu lệnh đã sẵn sàng'], message: 'Bạn đặt văn bản bên trong dấu nháy, rồi đưa vào print.' },
    { code: `print(${JSON.stringify(text)})`, values: [JSON.stringify(text)], message: 'Python đọc nội dung văn bản. Dấu nháy chỉ đánh dấu văn bản, không được in ra.' },
    { code: `print(${JSON.stringify(text)})`, values: [text || '(chuỗi rỗng)'], message: 'print hiển thị văn bản ra màn hình.', output: text },
  ] : chapter === '02' ? [
    { code: `age = ${number}`, values: [`age → ${number}`], message: 'Gán giá trị ban đầu cho tên age.' },
    { code: 'age = age + 1', values: [`Giá trị cũ: ${number}`, `Phép tính: ${number} + 1`], message: 'Tính vế phải trước, dùng giá trị age hiện tại.' },
    { code: 'print(age)', values: [`age → ${number + 1}`], message: 'Gán kết quả mới cho age rồi in ra.', output: String(number + 1) },
  ] : chapter === '03' ? Array.from({ length: Math.floor(number / 2) + 2 }, (_, i) => {
    const bags = Math.min(i, Math.floor(number / 2))
    return { code: i === Math.floor(number / 2) + 1 ? `print(${number} // 2, ${number} % 2)` : `# Đã chia ${bags} túi, mỗi túi 2 chiếc`, values: [...Array.from({ length: bags }, (_, j) => `Túi ${j + 1}: ● ●`), `Còn ${number - bags * 2} chiếc`], message: i === Math.floor(number / 2) + 1 ? 'Không đủ 2 chiếc để thêm một túi. // cho số túi đầy; % cho số kẹo dư.' : 'Mỗi bước lấy 2 chiếc kẹo để làm một túi đầy.', ...(i === Math.floor(number / 2) + 1 ? { output: `${bags} ${number % 2}` } : {}) }
  }) : chapter === '04' ? [
    { code: `text = ${JSON.stringify(text)}`, values: chars.map((c, i) => `[${i}] ${c === ' ' ? '␣' : c}`), message: 'Mỗi ký tự có một vị trí. Vị trí đầu tiên là 0.' },
    { code: `text[${selected}]`, values: chars.map((c, i) => i === selected ? `→ [${i}] ${c}` : `[${i}] ${c}`), message: `Python tìm ô mang chỉ số ${selected}.` },
    { code: `print(text[${selected}])`, values: [`Ký tự được chọn: ${chars[selected]}`], message: 'Đọc giá trị trong ô được chọn, không thay đổi chuỗi gốc.', output: chars[selected] },
  ] : chapter === '05' ? [
    { code: `age = ${number}`, values: [`age → ${number}`], message: 'Bắt đầu với tuổi bạn chọn.' },
    { code: 'if age >= 18:', values: [`${number} >= 18`, number >= 18 ? 'True' : 'False'], message: 'So sánh tuổi với 18. Chỉ có một trong hai nhánh được chạy.' },
    { code: number >= 18 ? '    print("Đủ tuổi")' : 'else:\n    print("Chưa đủ tuổi")', values: [number >= 18 ? '✓ Nhánh if' : '✓ Nhánh else'], message: number >= 18 ? 'Điều kiện đúng: chạy if và bỏ qua else.' : 'Điều kiện sai: bỏ qua if và chạy else.', output: number >= 18 ? 'Đủ tuổi' : 'Chưa đủ tuổi' },
  ] : chapter === '06' ? [
    { code: 'total = 0', values: ['total → 0'], message: 'Chuẩn bị tổng ban đầu bên ngoài vòng lặp.' },
    ...[2, 4, 6].map((n, i) => ({ code: `for number in [2, 4, 6]:\n    total += number  # number = ${n}`, values: [`number → ${n}`, `total: ${[0, 2, 6][i]} + ${n} → ${[2, 6, 12][i]}`], message: `Lượt ${i + 1}: lấy số ${n} và cộng vào tổng đang có.` })),
    { code: 'print(total)', values: ['total → 12'], message: 'Đã duyệt hết danh sách. Ra khỏi vòng lặp và in tổng.', output: '12' },
  ] : chapter === '07' ? [
    { code: `items = ${JSON.stringify(items)}`, values: items.map((v, i) => `[${i}] ${v}`), message: 'Danh sách hiện tại giữ các phần tử theo thứ tự.' },
    { code: `items.append(${JSON.stringify(item)})`, values: [...items, item].map((v, i) => `[${i}] ${v}`), message: 'append thêm một phần tử mới vào cuối. Các phần tử cũ vẫn giữ vị trí.' },
    { code: 'print(items.pop())', values: items.map((v, i) => `[${i}] ${v}`), message: 'pop lấy phần tử cuối vừa thêm ra khỏi danh sách và trả về giá trị đó.', output: item },
  ] : [
    { code: `result = area(${number}, 4)`, values: [`width → ${number}`, 'height → 4'], message: 'Đưa hai đối số vào hai tham số của hàm.' },
    { code: 'def area(width, height):\n    return width * height', values: [`${number} × 4 = ${number * 4}`], message: 'Trong hàm, nhân chiều rộng với chiều cao.' },
    { code: 'print(result)', values: [`result → ${number * 4}`], message: 'return đưa kết quả về nơi gọi; result nhận kết quả để dùng tiếp.', output: String(number * 4) },
  ]
  const currentIndex = Math.min(frame, frames.length - 1)
  const current = frames[currentIndex]
  const answer = frames[frames.length - 1].output ?? ''
  const finished = currentIndex === frames.length - 1
  const alternative = chapter === '05' ? (answer === 'Đủ tuổi' ? 'Chưa đủ tuổi' : 'Đủ tuổi')
    : chapter === '01' || chapter === '07' ? JSON.stringify(answer)
    : chapter === '04' ? String(selected)
    : chapter === '03' ? `${Math.floor(number / 2) + 1} ${number % 2}`
    : String(Number(answer) + 1)
  const options = Array.from(new Set([answer, alternative, 'Không có kết quả']))
  const reset = () => { setFrame(0); setPlaying(false); setGuess(null); setChecked(false) }
  useEffect(() => {
    if (!playing || finished) return
    const timer = window.setTimeout(() => {
      setFrame(frame + 1)
      if (frame + 1 === frames.length - 1) setPlaying(false)
    }, speed)
    return () => window.clearTimeout(timer)
  }, [playing, finished, frame, speed, frames.length])

  return <section className="python-live-lab" aria-label="Phòng thử tương tác Python">
    <div className="python-lab-heading"><span>THỬ VÀ QUAN SÁT</span><h3>{headings[chapter]}</h3><p>Đây là ví dụ bổ sung của chương. Thay dữ liệu, đoán kết quả rồi bấm chạy để xem máy xử lý.</p></div>
    <div className="python-lab-inputs">
      {['02', '03', '05', '08'].includes(chapter) && <label>{chapter === '03' ? 'Số kẹo' : chapter === '08' ? 'Chiều rộng (chiều cao = 4)' : 'Tuổi'}: <strong>{number}</strong><input aria-label={chapter === '03' ? 'Số kẹo' : chapter === '08' ? 'Chiều rộng' : 'Tuổi'} type="range" min={chapter === '03' ? 1 : 0} max={chapter === '03' ? 15 : chapter === '08' ? 10 : 30} value={number} onChange={event => { reset(); setNumber(Number(event.target.value)) }}/></label>}
      {['01', '04'].includes(chapter) && <label>{chapter === '04' ? 'Chuỗi ký tự' : 'Lời muốn in'}<input value={text} maxLength={chapter === '04' ? 12 : 40} onChange={event => { const value = event.target.value; reset(); setText(chapter === '04' && !value ? ' ' : value); setPosition(0) }}/></label>}
      {chapter === '04' && <div className="python-character-picker" aria-label="Chọn vị trí ký tự">{chars.map((c, i) => <button key={i} aria-pressed={selected === i} onClick={() => { reset(); setPosition(i) }}><small>{i}</small>{c === ' ' ? '␣' : c}</button>)}</div>}
      {chapter === '07' && <><label>Phần tử muốn thêm<input maxLength={20} value={item} onChange={event => { reset(); setItem(event.target.value) }}/></label><button disabled={items.length >= 5 || !item.trim()} onClick={() => { reset(); setItems([...items, item]) }}>Thêm vào danh sách gốc</button><button disabled={items.length === 0} onClick={() => { reset(); setItems(items.slice(0, -1)) }}>Bỏ phần tử cuối danh sách gốc</button></>}
      {chapter === '06' && <p>Danh sách đang duyệt: <code>[2, 4, 6]</code>. Theo dõi biến <code>total</code> qua từng lượt.</p>}
    </div>
    <fieldset className="python-lab-prediction"><legend>Cuối cùng, print sẽ in gì?</legend><div>{options.map(option => <label key={option}><input type="radio" name={`prediction-${chapter}`} value={option} checked={guess === option} onChange={() => { setGuess(option); setChecked(false) }}/>{option === '' ? '(một dòng trống)' : option}</label>)}</div><button disabled={guess === null} onClick={() => setChecked(true)}>Kiểm tra dự đoán</button>{checked && <p role="status">{guess === answer ? '✓ Đúng rồi! Hãy chạy từng bước để xem vì sao.' : 'Chưa đúng. Hãy chạy mô phỏng, theo dõi giá trị rồi chọn lại.'}</p>}</fieldset>
    <div className="python-lab-stage">
      <div className="python-lab-code"><span>Câu lệnh đang thực hiện</span><pre key={`code-${currentIndex}`}><code>{current.code}</code></pre></div>
      <div className="python-lab-memory"><span>Giá trị đang có</span><div key={`memory-${currentIndex}-${number}-${text}-${selected}-${items.join(',')}-${item}`} className="python-memory-cells">{current.values.length ? current.values.map((value, i) => <div style={{ animationDelay: `${i * 65}ms` }} key={`${i}-${value}`}>{value}</div>) : <div>Danh sách rỗng []</div>}</div></div>
      <div className="python-lab-console"><span>Màn hình kết quả</span><pre>{current.output !== undefined ? current.output || '(một dòng trống)' : 'Chưa chạy đến lệnh print…'}</pre></div>
    </div>
    <div className="python-lab-progress" role="progressbar" aria-label="Tiến trình mô phỏng" aria-valuemin={1} aria-valuemax={frames.length} aria-valuenow={currentIndex + 1}><span style={{ width: `${(currentIndex + 1) / frames.length * 100}%` }}/></div>
    <p className="python-lab-narration" aria-live="polite">Bước {currentIndex + 1}/{frames.length}: {current.message}</p>
    <div className="python-visual-controls"><button onClick={() => { if (finished) setFrame(0); setPlaying(!playing) }}>{playing ? <Pause size={16}/> : <Play size={16}/>} {playing ? 'Tạm dừng' : finished ? 'Phát lại' : 'Chạy mô phỏng'}</button><button disabled={currentIndex === 0} onClick={() => { setPlaying(false); setFrame(currentIndex - 1) }}>Bước trước</button><button disabled={finished} onClick={() => { setPlaying(false); setFrame(currentIndex + 1) }}>Bước tiếp</button><button onClick={reset}><RotateCcw size={15}/> Về đầu</button><label className="python-lab-speed">Tốc độ<select value={speed} onChange={event => setSpeed(Number(event.target.value))}><option value={2200}>Chậm</option><option value={1400}>Vừa</option><option value={700}>Nhanh</option></select></label></div>
  </section>
}
