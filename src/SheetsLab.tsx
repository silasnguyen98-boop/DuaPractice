import AnswerReveal from './AnswerReveal'
import useEditableLessons from './useEditableLessons'
import {useLearningProgress,initialLesson,TheoryProgress} from './LearningProgress'
import {useState} from 'react'
import {ArrowLeft,ArrowRight,Download} from 'lucide-react'
import AppNavigation from './AppNavigation'
import SheetsWalkthrough from './SheetsWalkthrough'
import KnowledgeTopicNav from './KnowledgeTopicNav'
import type {LearningRoute} from './routeModel'
import {sheetsLessons,sheetsColumns,sheetsRows,sheetsProducts,sheetsSetup,sheetsMonth,sheetsTitle,type SheetsLesson} from './sheetsLessons'
import './SheetsBeginner.css'
function downloadTable(name:string,rows:string[][]){
 const csv='\uFEFF'+rows.map(row=>row.map(value=>'"'+value.replaceAll('"','""')+'"').join(',')).join('\r\n')
 const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),link=document.createElement('a')
 link.href=url;link.download=`${name}.csv`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
function Formula({value}:{value:string}){
 const [copied,setCopied]=useState(false),[error,setError]=useState(false)
 async function copy(){try{await navigator.clipboard.writeText(value);setCopied(true);setError(false)}catch{setError(true)}}
 return <div className="sheets-formula"><pre><code>{value}</code></pre><button onClick={()=>void copy()}>{copied?'Đã sao chép':'Sao chép'}</button>{error&&<p role="status">Hãy chọn công thức để sao chép thủ công.</p>}</div>
}
function LessonSection({section}:{section:SheetsLesson['sections'][number]}){
 return <><p>{section.text}</p>{section.steps&&<ol className="sheets-small-steps">{section.steps.map(step=><li key={step}>{step}</li>)}</ol>}{section.formula&&<Formula value={section.formula}/>} {section.result&&<aside className="sheets-check-result"><strong>Kết quả cần thấy</strong><p>{section.result}</p></aside>}</>
}
function Starter({first}:{first:boolean}){
 return <details className="sheets-starter" open={first} id="sheets-data"><summary>Chuẩn bị file học lần đầu · làm một lần cho cả khóa</summary><div>
 <p>Bài 1 bắt đầu bằng ba số tự nhập. Từ bài 2, dùng chung 6 đơn mẫu bên dưới. Mỗi đơn có một sản phẩm; đơn vị tiền là <strong>nghìn đồng</strong>.</p>
 <div className="sheets-downloads"><button onClick={()=>downloadTable('Orders',[sheetsColumns.slice(0,8),...sheetsRows])}><Download size={16}/>Tải Orders.csv · Đơn hàng</button><button onClick={()=>downloadTable('Products',[['product_id','product_name','category'],...sheetsProducts])}><Download size={16}/>Tải Products.csv · Sản phẩm</button></div>
 <ol className="sheets-small-steps"><li>Tạo một file Google Sheets trống. Vào File → Settings, chọn Locale: United States và giữ tên hàm tiếng Anh để dùng dấu phẩy như công thức mẫu. Thiết lập vùng áp dụng cho cả file.</li><li>Vào File → Import → Upload, chọn Orders.csv. Trong Import location, chọn Insert new sheet(s) để nhập vào một trang tính mới từ A1. Đổi tên tab thành <strong>Orders</strong> (đúng cách viết trong công thức).</li><li>Lặp lại thao tác Import với Products.csv và chọn Insert new sheet(s) và đổi tên tab thành <strong>Products</strong>. Khi nhập CSV, bật tùy chọn chuyển văn bản thành số/ngày.</li><li>Kiểm tra Orders có hàng tiêu đề và 6 dòng dữ liệu, Products có hàng tiêu đề và 3 sản phẩm. Trong Orders, =ISNUMBER(B2), =ISNUMBER(F2), =ISNUMBER(G2) cần trả TRUE.</li><li>Từ bài 2, thêm I1 = revenue và J1 = month, rồi nhập từng công thức ở I2, J2 bên dưới. Kéo từng ô xuống hàng 7. Nếu chưa đến bài 2, bạn có thể bỏ qua bước này.</li></ol>
 <p><strong>Orders!I2 · Doanh thu đã thanh toán:</strong></p><Formula value={sheetsSetup}/><p><strong>Orders!J2 · Ngày đầu tháng:</strong></p><Formula value={sheetsMonth}/>
 <p>Chọn J2:J7, định dạng hiển thị yyyy-mm. Đối chiếu: I2:I7 là 200, 300, 0, 300, 600, 900; tổng 2300. Mỗi công thức từ bài sau sẽ nói rõ cần nhập ở đâu.</p>
 <details className="sheets-data-details"><summary>Xem 6 đơn hàng và nghĩa tên cột</summary><p>order_id: mã đơn; order_date: ngày; customer_id: mã khách; product_id: mã sản phẩm; region: khu vực; quantity: số lượng; unit_price: đơn giá; status: trạng thái. Paid = đã thanh toán; Cancelled = đã hủy.</p><div className="ai-case-table"><table><caption>Orders · 6 đơn mẫu</caption><thead><tr>{sheetsColumns.slice(0,8).map(column=><th key={column} scope="col">{column}</th>)}</tr></thead><tbody>{sheetsRows.map(row=><tr key={row[0]}>{row.map((cell,i)=><td key={i}>{cell}</td>)}</tr>)}</tbody></table></div></details>
 <details className="sheets-data-details"><summary>Xem 3 sản phẩm trong Products</summary><div className="ai-case-table"><table><caption>Products · Danh mục</caption><thead><tr>{['product_id','product_name','category'].map(column=><th key={column} scope="col">{column}</th>)}</tr></thead><tbody>{sheetsProducts.map(row=><tr key={row[0]}>{row.map((cell,i)=><td key={i}>{cell}</td>)}</tr>)}</tbody></table></div></details>
 <p>Giữ nguyên tên cột để công thức khớp ví dụ. Mẫu chỉ dùng hàng 2–7; nếu thêm dòng, hãy mở rộng các vùng tính tương ứng. Lỗi dấu phân cách thường do thiết lập vùng: một số file dùng dấu chấm phẩy thay dấu phẩy.</p>
 </div></details>
}
export default function SheetsLab({onLanguage,onSection}:{onLanguage:(language:LearningRoute['language'])=>void;onSection:(section:LearningRoute['section'])=>void}){
 const lessons=useEditableLessons('theory/google-sheets',sheetsLessons),{entries}=useLearningProgress()
 const [activeId,setActiveId]=useState(()=>initialLesson('theory/google-sheets',lessons,entries))
 const index=lessons.findIndex(item=>item.id===activeId),lesson=lessons[index],groups=[...new Set(lessons.map(item=>item.category))]
 function select(id:string){setActiveId(id);window.scrollTo({top:0,behavior:'instant'})}
 return <div className="app-shell ai-shell ai-docs-shell ai-sharing-shell sheets-shell">
 <aside className="sidebar ai-sidebar"><div className="sidebar-heading"><span>{sheetsTitle}</span><span>{index+1}/{lessons.length}</span></div><KnowledgeTopicNav topics={lessons} selected={lesson} onSelect={select}/></aside>
 <main className="main-area"><AppNavigation language="google-sheets" section="knowledge" onLanguage={onLanguage} onSection={onSection} trail={lesson.category}/>
 <div className="ai-mobile-lesson-picker"><label htmlFor="sheets-lesson">Google Sheet · Chọn bài</label><select id="sheets-lesson" value={activeId} onChange={e=>select(e.target.value)}>{groups.map(group=><optgroup key={group} label={group}>{lessons.filter(item=>item.category===group).map(item=><option key={item.id} value={item.id}>{item.id.slice(-2)} · {item.title}</option>)}</optgroup>)}</select></div>
 <div className="ai-docs-layout"><article className="ai-doc-article" key={activeId}>
 <header className="ai-doc-header"><p className="ai-doc-breadcrumb">{sheetsTitle} <span>/</span>{lesson.category}</p><p className="ai-doc-kicker">BÀI {String(index+1).padStart(2,'0')} · {lessons.length} BÀI CƠ BẢN</p><h1>{lesson.title}</h1><p className="ai-doc-lead">{lesson.intro}</p></header>
 <aside className="sheets-learning-goal"><strong>Sau bài này, bạn làm được gì?</strong><p>{lesson.goal}</p><span><b>Cần chuẩn bị:</b> {lesson.needs}</span></aside>
 <Starter first={index===1}/>
 {lesson.sections.map((section,i)=>section.optional?<details className="sheets-optional" key={section.title}><summary>Đọc thêm · Không bắt buộc: {section.title.replace('Đọc thêm: ','')}</summary><LessonSection section={section}/></details>:<section className="ai-doc-section" id={`sheets-section-${i}`} key={section.title}><h2>{section.title}</h2><LessonSection section={section}/></section>)}
 <section className="ai-doc-section" id="sheets-walkthrough"><h2>Xem từng bước trên bảng tính minh họa</h2><SheetsWalkthrough key={activeId} index={index}/><p>Đây là hình minh họa tương tác, không phải file Google Sheets của bạn. Bấm Chọn vùng → Thực hiện → Đối chiếu, rồi làm lại trong file đã chuẩn bị.</p></section>
 <section className="ai-doc-section" id="sheets-exercise"><h2>Đến lượt bạn thử</h2><p>{lesson.exercise}</p><AnswerReveal<{answer:string}> course="theory/google-sheets" lesson={lesson.id} label="Xem gợi ý và kết quả">{content=><p>{content.answer}</p>}</AnswerReveal><aside className="ai-doc-note"><strong>Chỉ cần nhớ</strong><ul>{lesson.notes.map(note=><li key={note}>{note}</li>)}</ul></aside></section>
 <nav className="ai-doc-pagination" aria-label="Điều hướng bài"><button disabled={index===0} onClick={()=>select(lessons[index-1].id)}><ArrowLeft size={16}/><span><small>Bài trước</small>{lessons[index-1]?.title??'Bắt đầu khóa học'}</span></button><button disabled={index===lessons.length-1} onClick={()=>select(lessons[index+1].id)}><span><small>Bài tiếp</small>{lessons[index+1]?.title??'Hoàn thành khóa cơ bản'}</span><ArrowRight size={16}/></button></nav>
 <TheoryProgress course="theory/google-sheets" lesson={activeId} onComplete={()=>{if(lessons[index+1])select(lessons[index+1].id)}}/>
 </article></div></main></div>
}
