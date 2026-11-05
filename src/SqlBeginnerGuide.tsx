import {useEffect,useState} from 'react'
import type {SqlLesson} from './sqlLessons'
import type {SqlResult} from './sqlRuntime'
import {sqlBeginnerSteps,sqlColumnHelp} from './sqlBeginnerHelp'
export default function SqlBeginnerGuide({lesson}:{lesson:SqlLesson}){
 const [preview,setPreview]=useState<{id:string;result?:SqlResult;error?:string}|null>(null)
 const [expanded,setExpanded]=useState(false)
 useEffect(()=>{let current=true;void import('./sqlRuntime').then(({executeSql})=>executeSql(lesson.answer,lesson,false)).then(response=>{if(current)setPreview({id:lesson.id,result:response.result})}).catch(()=>{if(current)setPreview({id:lesson.id,error:'Chưa tải được kết quả mẫu. Bạn vẫn có thể viết và chạy SQL.'})});return()=>{current=false}},[lesson])
 const result=preview?.id===lesson.id?preview.result:undefined
 return <div className="sql-beginner-guide">
  <details className="sql-expected" open><summary><strong>2. Kết quả mong muốn</strong><span>Trên dữ liệu mẫu bên dưới</span></summary>
   {result?<><p>Trả về <strong>{result.columns.length} cột</strong> theo thứ tự: {result.columns.map((column,index)=><span key={index}><code>{column}</code>{index<result.columns.length-1?', ':'.'}</span>)} {lesson.ordered?'Các dòng phải được sắp xếp đúng như đề yêu cầu.':'Không bắt buộc thứ tự các dòng.'}</p><div className="dataset-scroll"><table><thead><tr>{result.columns.map((column,index)=><th scope="col" key={index}>{column}{sqlColumnHelp[column] && <small>{sqlColumnHelp[column]}</small>}</th>)}</tr></thead><tbody>{result.values.slice(0,expanded?undefined:3).map((row,index)=><tr key={index}>{row.map((cell,col)=><td key={col}>{cell===null?<em>NULL</em>:String(cell)}</td>)}</tr>)}</tbody></table></div><p className="sql-preview-count">Có {result.values.length} dòng trong kết quả mẫu.{result.values.length>3 && !expanded?' Đang xem 3 dòng đầu.':''} {result.values.length>3 && <button type="button" onClick={()=>setExpanded(value=>!value)}>{expanded?'Thu gọn':`Xem đủ ${result.values.length} dòng`}</button>}</p><small>Khi chấm, hệ thống còn thử với dữ liệu khác để kiểm tra cách làm. Số dòng có thể thay đổi; hãy viết truy vấn thay vì chép các giá trị mẫu.</small></>:<p role="status">{preview?.id===lesson.id && preview.error?preview.error:'Đang tải kết quả mẫu…'}</p>}
  </details>
 </div>
}

export function SqlBeginnerHints({lesson}:{lesson:SqlLesson}){
 return <div className="sql-beginner-guide">
  {lesson.explanation&&<section className="sql-before-practice"><p>{lesson.explanation}</p>{lesson.example&&<details open={lesson.track==='intro'}><summary>Ví dụ</summary><pre><code>{lesson.example}</code></pre><small>Ví dụ để hiểu cách viết. Hãy dùng bảng và cột được yêu cầu trong bài của bạn.</small></details>}</section>}
  <section className="sql-step-guide"><h3>Cách bắt đầu</h3><ol>{sqlBeginnerSteps(lesson).map(step=><li key={step}>{step}</li>)}</ol><p className="sql-first-note">Ô SQL có một bước khởi đầu để bạn sửa hoặc viết tiếp. Chạy được chưa có nghĩa là đã đúng đề; hãy đối chiếu các cột và bấm “Kiểm tra bài”.</p></section>
 </div>
}
