import type {SqlBrief} from './sqlLessons'
export default function SqlMarketingBrief({instruction,brief,mode='all'}:{instruction:string;brief?:SqlBrief;mode?:'all'|'task'|'output'}){
 const [scenario,...rest]=instruction.split(/\n\s*\n/)
 const result=rest.join('\n').match(/Kết quả cần có các cột:\s*([^.]+)\.\s*([\s\S]*)/)
 const rules=result?.[2].split(/\.\s+(?=[A-ZÀ-Ỹ])|;\s+/).filter(Boolean)??rest
 if(brief)return <div className="sql-marketing-brief sql-case-brief">
  {mode!=='output'&&<><section><h3>Bối cảnh</h3><p>{brief.scenario}</p></section>
  <section className="sql-case-task"><h3>Việc cần làm</h3><p>{brief.task}</p><p className="sql-case-sources"><strong>Bảng cần dùng:</strong> {brief.sources.map((name,i)=><span key={name}>{i>0?', ':''}<code>{name}</code></span>)}</p></section></>}
  {mode!=='task'&&<section><h3>Kết quả cần trả về</h3><dl className="sql-case-outputs">{brief.outputs.map(column=><div key={column.name}><dt><code>{column.name}</code></dt><dd>{column.description}</dd></div>)}</dl></section>}
  {mode!=='output'&&<section><h3>Cách tính và phạm vi dữ liệu</h3><ul>{brief.rules.map((rule,index)=><li key={index}>{rule}</li>)}</ul></section>}
  {mode!=='output'&&brief.example&&<section className="sql-case-example"><h3>Ví dụ cách tính</h3><p>{brief.example}</p></section>}
 </div>
 return <div className="sql-marketing-brief">{mode!=='output'&&<section><h3>Tình huống</h3><p>{scenario}</p></section>}{mode!=='task'&&result&&<section><h3>Kết quả cần trả về</h3><div className="sql-marketing-columns" aria-label="Các cột kết quả">{result[1].split(',').map(column=><code key={column}>{column.trim()}</code>)}</div></section>}{mode!=='output'&&rules.length>0&&<section><h3>Quy tắc xử lý</h3><ul>{rules.map((rule,index)=><li key={index}>{rule}</li>)}</ul></section>}</div>
}
