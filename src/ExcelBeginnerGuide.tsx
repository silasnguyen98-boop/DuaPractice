export type BeginnerIntro={audience:string;howTo:string[];glossary:{term:string;meaning:string}[];roadmap:string[]}
export type LessonBeginnerGuide={goal:string;example:{formula:string;explanation:string;expected?:unknown}}
export type GuideBlock={kind:'paragraph'|'heading'|'note';text:string}|{kind:'code';text:string;caption?:string}|{kind:'steps';items:string[]}|{kind:'table';headers:string[];rows:string[][];caption?:string}
export type ExerciseBeginnerGuide={article?:GuideBlock[];data:string[];steps:string[];selfCheck:string[];mistakes:string[]}
export function ExcelBeginnerStart({intro,open,onGuide}:{intro:BeginnerIntro;open:boolean;onGuide:()=>void}){
 return <details className="excel-beginner-start" open={open}><summary>Người mới bắt đầu: đọc phần này trước</summary><p>{intro.audience}</p><h3>Cách học và chạy bài đầu tiên</h3><ol>{intro.howTo.map(text=><li key={text}>{text}</li>)}</ol><details><summary>Cách đọc ô, vùng và các tên tiếng Anh</summary><dl>{intro.glossary.map(item=><div key={item.term}><dt><code>{item.term}</code></dt><dd>{item.meaning}</dd></div>)}</dl></details><details><summary>Nên học theo thứ tự nào?</summary><ul>{intro.roadmap.map(text=><li key={text}>{text}</li>)}</ul></details><button type="button" onClick={onGuide}>Xem cách làm bài này</button></details>
}
function ArticleBlock({block}:{block:GuideBlock}){
 switch(block.kind){
  case 'paragraph':return <p>{block.text}</p>
  case 'heading':return <h3>{block.text}</h3>
  case 'note':return <aside className="excel-guide-note">{block.text}</aside>
  case 'code':return <figure className="excel-guide-code"><pre><code>{block.text}</code></pre>{block.caption&&<figcaption>{block.caption}</figcaption>}</figure>
  case 'steps':return <ol>{block.items.map((item,i)=><li key={i}>{item}</li>)}</ol>
  case 'table':return <figure className="excel-guide-table">{block.caption&&<figcaption>{block.caption}</figcaption>}<div tabIndex={0}><table><thead><tr>{block.headers.map((text,i)=><th scope="col" key={i}>{text}</th>)}</tr></thead><tbody>{block.rows.map((row,i)=><tr key={i}>{row.map((text,j)=><td key={j}>{text}</td>)}</tr>)}</tbody></table></div></figure>
 }
}
export default function ExcelBeginnerGuide({explanation,lesson,exercise,title}:{explanation:string;lesson:LessonBeginnerGuide;exercise:ExerciseBeginnerGuide;title:string}){
 if(exercise.article)return <article className="hint-content excel-beginner-guide excel-guide-article" aria-label="Hướng dẫn bài tập">{exercise.article.map((block,i)=><ArticleBlock key={i} block={block}/>)}<details className="excel-guide-reference"><summary>{title}: giải thích thêm</summary>{explanation.split(/\n\s*\n/).map((part,i)=><p key={i}>{part}</p>)}<pre><code>{lesson.example.formula}</code></pre><p>{lesson.example.explanation}</p></details></article>
 return <div className="hint-content excel-beginner-guide"><h3>Học xong bài này, bạn làm được gì?</h3><p>{lesson.goal}</p><h3>Kiến thức cần dùng</h3>{explanation.split(/\n\s*\n/).map((part,i)=><p key={i}>{part}</p>)}<section className="excel-beginner-example"><h3>Ví dụ nhỏ để hiểu trước</h3><pre><code>{lesson.example.formula}</code></pre><p>{lesson.example.explanation}</p></section><h3>1. Tìm đúng dữ liệu</h3><ul>{exercise.data.map(text=><li key={text}>{text}</li>)}</ul><h3>2. Viết công thức từng bước</h3><ol>{exercise.steps.map(text=><li key={text}>{text}</li>)}</ol><h3>3. Tự kiểm tra kết quả</h3><ul>{exercise.selfCheck.map(text=><li key={text}>{text}</li>)}</ul><h3>Nếu chưa đúng, hãy kiểm tra</h3><ul>{exercise.mistakes.map(text=><li key={text}>{text}</li>)}</ul><p className="excel-beginner-reminder">Bạn có thể quay lại tab Đề bài để xem bảng dữ liệu. Bấm Chạy thử trước; sau đó dùng Kiểm tra bài. Nếu vẫn vướng, mở Xem lời giải và so từng phần với các bước trên.</p></div>
}
