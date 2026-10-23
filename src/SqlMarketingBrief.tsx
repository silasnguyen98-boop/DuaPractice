export default function SqlMarketingBrief({instruction}:{instruction:string}){
 const [scenario,...rest]=instruction.split(/\n\s*\n/)
 const result=rest.join('\n').match(/Kết quả cần có các cột:\s*([^.]+)\.\s*([\s\S]*)/)
 const rules=result?.[2].split(/\.\s+(?=[A-ZÀ-Ỹ])|;\s+/).filter(Boolean)??rest
 return <div className="sql-marketing-brief"><section><h3>Tình huống</h3><p>{scenario}</p></section>{result&&<section><h3>Kết quả cần trả về</h3><div className="sql-marketing-columns" aria-label="Các cột kết quả">{result[1].split(',').map(column=><code key={column}>{column.trim()}</code>)}</div></section>}{rules.length>0&&<section><h3>Quy tắc xử lý</h3><ul>{rules.map((rule,index)=><li key={index}>{rule}</li>)}</ul></section>}</div>
}
