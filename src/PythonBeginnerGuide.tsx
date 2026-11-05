import {useState} from 'react'
import type {Lesson} from './lessons'
import {explainBasicPythonError} from './pythonBeginnerHelp'
import './PythonBeginnerGuide.css'
export default function PythonBeginnerGuide({lesson}:{lesson:Lesson}){
 return <section className="python-beginner-guide" aria-label="Hướng dẫn Python cho người mới"><span className="python-beginner-kicker">{lesson.track==='intro'?'LÀM QUEN TỪ SỐ 0':'HIỂU TRƯỚC KHI VIẾT'}</span><h2>{lesson.track==='intro'?'Bước nhỏ hôm nay':'Kiến thức dùng trong bài'}</h2><p>{lesson.explanation??lesson.concept}</p>{lesson.example&&<details open={lesson.track==='intro'}><summary>Ví dụ để đọc và chạy thử</summary><pre><code>{lesson.example}</code></pre><small>Ví dụ minh họa cách viết. Bài của bạn cần dùng đúng dữ liệu và yêu cầu ở phần Đề bài.</small></details>}

 <p className="python-beginner-check-note">{lesson.fixtures?.length?'Khi kiểm tra, các biến đầu vào hoặc dữ liệu nhập có thể thay đổi. Hãy viết cách xử lý từ dữ liệu, không nhập sẵn kết quả mẫu.':'Chạy thử để xem điều được in ra; Kiểm tra bài để đối chiếu đúng yêu cầu.'}</p></section>
}
export function PythonBeginnerHints({lesson}:{lesson:Lesson}){
 const [count,setCount]=useState(0),steps=lesson.walkthrough??[lesson.hint]
 return <section className="python-beginner-hints" aria-label="Gợi ý từng bước">{count>0&&<ol>{steps.slice(0,count).map((step,i)=><li key={i}>{step}</li>)}</ol>}<div>{count<steps.length&&<button className="hint-button" onClick={()=>setCount(n=>n+1)}>{count?'Gợi ý tiếp theo':'Xem gợi ý từng bước'}</button>}{count>0&&<button className="python-hide-hints" onClick={()=>setCount(0)}>Ẩn gợi ý</button>}</div></section>
}
export function PythonBeginnerError({message}:{message:string}){
 return <div className="python-beginner-error" role="alert"><strong>Chương trình đang vướng ở đâu?</strong><p>{explainBasicPythonError(message)}</p><details><summary>Xem lỗi Python gốc</summary><pre>{message}</pre></details></div>
}
