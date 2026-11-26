// Training formula interpreter: AST evaluation, no eval/Function or host-code execution.
const flat=v=>Array.isArray(v)?v.flat(Infinity):[v]
const matrix=v=>Array.isArray(v)?(Array.isArray(v[0])?v:v.map(x=>[x])):[[v]]
const scalar=v=>flat(v)[0]
const error=code=>{throw new Error(code)}
const number=v=>{const x=scalar(v);if(x===null||x==='')return 0;const n=Number(x);if(!Number.isFinite(n))error('#VALUE!');return n}
const truth=v=>Boolean(scalar(v))
const map=(v,f)=>Array.isArray(v)?v.map(x=>map(x,f)):f(v)
const zip=(a,b,f)=>Array.isArray(a)?a.map((v,i)=>zip(v,Array.isArray(b)?b[i]:b,f)):Array.isArray(b)?b.map(v=>zip(a,v,f)):f(a,b)
const eq=(a,b)=>typeof a==='string'&&typeof b==='string'?a.toLowerCase()===b.toLowerCase():a===b
function criteria(v,c){if(typeof c!=='string')return eq(v,c);const m=/^(<=|>=|<>|=|<|>)(.*)$/.exec(c);if(m){const x=m[2]!==''&&!isNaN(Number(m[2]))?Number(m[2]):m[2];return compare(v,x,m[1])}if(/[?*]/.test(c))return new RegExp('^'+c.replace(/[.+^${}()|[\]\\]/g,'\\$&').replace(/\*/g,'.*').replace(/\?/g,'.')+'$','i').test(String(v));return eq(v,c)}
function compare(a,b,op){return op==='='?eq(a,b):op==='<>'?!eq(a,b):op==='>'?a>b:op==='<'?a<b:op==='>='?a>=b:a<=b}
const colIndex=s=>[...s.toUpperCase()].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0)-1
function date(v){const d=typeof v==='number'?new Date(Date.UTC(1899,11,30)+v*86400000):new Date(String(v));if(isNaN(+d))error('#VALUE!');return d}
const serial=d=>(+d-Date.UTC(1899,11,30))/86400000
function tokenize(code){
 let rest=code.trim().replace(/^=/,''),tokens=[]
 if(rest.length>20000)error('Công thức quá dài.')
 const rx=/^(\s+|"(?:[^"]|"")*"|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?|(?:'[^']+'|[A-Za-z_]\w*)!\$?[A-Za-z]{1,3}\$?\d+(?::\$?[A-Za-z]{1,3}\$?\d+)?|\$?[A-Za-z]{1,3}\$?\d+(?::\$?[A-Za-z]{1,3}\$?\d+)?|[A-Za-z_]\w*\[[^\]]+\]|[A-Za-z_][\w.]*|<>|<=|>=|[()+\-*/^&=<>%,;])/
 while(rest){const m=rx.exec(rest);if(!m)error('Ký tự hoặc tham chiếu chưa hỗ trợ: '+rest.slice(0,30));rest=rest.slice(m[0].length);if(!/^\s+$/.test(m[0]))tokens.push(m[0])}
 return tokens
}
export function evaluateFormula(code,workbook,defaultSheet='Sales'){
 if(typeof code!=='string'||!code.trim().startsWith('='))error('Công thức cần bắt đầu bằng dấu =.')
 const t=tokenize(code);let pos=0,depth=0
 const precedence={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5}
 function parse(min=0){if(++depth>150)error('Công thức lồng quá sâu.');let n;const token=t[pos++]
  if(!token)error('Thiếu biểu thức.')
  if(token==='+'||token==='-')n={unary:token,value:parse(5)}
  else if(token==='('){n=parse();if(t[pos++]!==')')error('Thiếu dấu đóng ngoặc.')}
  else if(token.startsWith('"'))n={literal:token.slice(1,-1).replaceAll('""','"')}
  else if(/^\d|^\.\d/.test(token))n={literal:Number(token)}
  else if(t[pos]==='('){pos++;const args=[];if(t[pos]!==')'){do{args.push(parse());if(![',',';'].includes(t[pos]))break;pos++}while(true)}if(t[pos++]!==')')error('Thiếu dấu đóng ngoặc hàm.');n={call:token.toUpperCase(),args}}
  else n={name:token}
  while(t[pos]==='%'){pos++;n={unary:'%',value:n}}
  while(precedence[t[pos]]!==undefined&&precedence[t[pos]]>=min){const op=t[pos++];n={op,left:n,right:parse(precedence[op]+(op==='^'?0:1))}}
  depth--;return n
 }
 const ast=parse();if(pos!==t.length)error('Thừa biểu thức: '+t[pos])
 function reference(name,env){
  const key=name.toUpperCase();if(Object.hasOwn(env,key))return env[key];if(key==='TRUE')return true;if(key==='FALSE')return false
  const named=Object.entries(workbook.names??{}).find(([k])=>k.toUpperCase()===key);if(named)return named[1]
  const table=/^(\w+)\[([^\]]+)\]$/.exec(name)
  if(table){const sheet=workbook.sheets.find(s=>s.name.toUpperCase()===table[1].toUpperCase());if(!sheet)error('#REF!');if(table[2]==='#All')return sheet.rows;const c=sheet.rows[0].findIndex(x=>String(x).toUpperCase()===table[2].toUpperCase());if(c<0)error('#REF!');return sheet.rows.slice(1).map(r=>[r[c]??null])}
  const match=/^(?:(?:'([^']+)'|([\w]+))!)?\$?([A-Za-z]+)\$?(\d+)(?::\$?([A-Za-z]+)\$?(\d+))?$/.exec(name)
  if(!match)error('#NAME? '+name)
  const sheet=workbook.sheets.find(s=>s.name.toLowerCase()===(match[1]??match[2]??defaultSheet).toLowerCase());if(!sheet)error('#REF!')
  const c1=colIndex(match[3]),r1=Number(match[4])-1,c2=match[5]?colIndex(match[5]):c1,r2=match[6]?Number(match[6])-1:r1
  if(r1<0||r2<r1||c2<c1||(r2-r1+1)*(c2-c1+1)>20000)error('#REF!')
  if(!match[5])return sheet.rows[r1]?.[c1]??null
  return Array.from({length:r2-r1+1},(_,r)=>Array.from({length:c2-c1+1},(_,c)=>sheet.rows[r1+r]?.[c1+c]??null))
 }
 function run(n,env={}){
  if(Object.hasOwn(n,'literal'))return n.literal
  if(n.name)return reference(n.name,env)
  if(n.unary)return map(run(n.value,env),v=>n.unary==='-'?-number(v):n.unary==='%'?number(v)/100:number(v))
  if(n.op)return zip(run(n.left,env),run(n.right,env),(a,b)=>{switch(n.op){case '+':return number(a)+number(b);case '-':return number(a)-number(b);case '*':return number(a)*number(b);case '/':if(number(b)===0)error('#DIV/0!');return number(a)/number(b);case '^':return number(a)**number(b);case '&':return String(a??'')+String(b??'');default:return compare(a,b,n.op)}})
  const fn=n.call,a=n.args
  if(fn==='IFERROR'){try{return run(a[0],env)}catch{return run(a[1],env)}}
  if(fn==='IF'){const condition=run(a[0],env);if(!Array.isArray(condition))return run(truth(condition)?a[1]:(a[2]??{literal:false}),env);return zip(condition,zip(run(a[1],env),run(a[2]??{literal:false},env),(yes,no)=>({yes,no})),(c,v)=>c?v.yes:v.no)}
  if(fn==='IFS'){for(let i=0;i<a.length;i+=2)if(truth(run(a[i],env)))return run(a[i+1],env);error('#N/A')}
  if(fn==='LET'){if(a.length<3||a.length%2!==1)error('#VALUE!');const next={...env};for(let i=0;i<a.length-1;i+=2){if(!a[i].name)error('#NAME?');next[a[i].name.toUpperCase()]=run(a[i+1],next)}return run(a.at(-1),next)}
  const v=a.map(x=>run(x,env)),f=flat(v),nums=flat(v).filter(x=>typeof x==='number'),s=i=>scalar(v[i]),num=i=>number(v[i])
  const unary=fun=>map(v[0],fun)
  if(fn==='SUM')return nums.reduce((a,b)=>a+b,0)
  if(fn==='AVERAGE')return nums.length?nums.reduce((a,b)=>a+b,0)/nums.length:error('#DIV/0!')
  if(fn==='COUNT')return nums.length
  if(fn==='COUNTA')return f.filter(x=>x!==null&&x!=='').length
  if(fn==='ROWS')return matrix(v[0]).length
  if(fn==='COLUMNS')return matrix(v[0])[0].length
  if(fn==='ISNUMBER')return unary(x=>typeof x==='number')
  if(fn==='ISTEXT')return unary(x=>typeof x==='string')
  if(fn==='TRIM')return unary(x=>String(x??'').trim().replace(/ +/g,' '))
  if(fn==='CLEAN')return unary(x=>String(x??'').replace(/[\x00-\x1f]/g,''))
  if(fn==='UPPER'||fn==='LOWER')return unary(x=>fn==='UPPER'?String(x).toUpperCase():String(x).toLowerCase())
  if(fn==='SUBSTITUTE')return unary(x=>{let count=0;return String(x).split(String(s(1))).reduce((acc,part,i)=>i===0?part:acc+((v[3]===undefined||++count===num(3))?String(s(2)):String(s(1)))+part,'')})
  if(fn==='LEFT'||fn==='RIGHT')return unary(x=>{const k=v[1]===undefined?1:num(1);if(k<0)error('#VALUE!');return fn==='LEFT'?String(x).slice(0,k):k===0?'':String(x).slice(-k)})
  if(fn==='MID')return unary(x=>{if(num(1)<1||num(2)<0)error('#VALUE!');return String(x).slice(num(1)-1,num(1)-1+num(2))})
  if(fn==='LEN')return unary(x=>String(x??'').length)
  if(fn==='VALUE')return unary(x=>number(String(x).replaceAll(',','')))
  if(fn==='TEXT')return unary(x=>{const fmt=String(s(1));if(/yy|dd/.test(fmt)){const d=date(x);return fmt.replace('yyyy',String(d.getUTCFullYear())).replace('mm',String(d.getUTCMonth()+1).padStart(2,'0')).replace('dd',String(d.getUTCDate()).padStart(2,'0'))}const decimals=(fmt.split('.')[1]??'').replace('%','').length;return (number(x)*(fmt.includes('%')?100:1)).toLocaleString('en-US',{minimumFractionDigits:decimals,maximumFractionDigits:decimals,useGrouping:fmt.includes(',')})+(fmt.includes('%')?'%':'')})
  if(fn==='AND')return f.every(truth)
  if(fn==='OR')return f.some(truth)
  if(fn==='NOT')return unary(x=>!truth(x))
  if(fn==='SWITCH'){for(let i=1;i<v.length-1;i+=2)if(eq(s(0),s(i)))return v[i+1];return v.length%2===0?v.at(-1):error('#N/A')}
  if(fn==='XLOOKUP'){const index=flat(v[1]).findIndex(x=>eq(x,s(0)));if(index<0)return v[3]??error('#N/A');const rows=matrix(v[2]);return rows[index]?.length===1?rows[index][0]:rows[index]}
  if(fn==='VLOOKUP'){const rows=matrix(v[1]);if(v[3]!==false)error('Bài thực hành dùng VLOOKUP khớp chính xác với FALSE.');const r=rows.find(row=>eq(row[0],s(0)));if(!r)error('#N/A');return r[num(2)-1]??error('#REF!')}
  if(fn==='INDEX')return matrix(v[0])[num(1)-1]?.[(v[2]===undefined?1:num(2))-1]??error('#REF!')
  if(fn==='MATCH'||fn==='XMATCH'){if(v[2]!==undefined&&num(2)!==0)error('Bài thực hành dùng chế độ khớp chính xác 0.');const i=flat(v[1]).findIndex(x=>eq(x,s(0)));return i<0?error('#N/A'):i+1}
  if(['SUMIFS','COUNTIFS','AVERAGEIFS','MAXIFS','MINIFS'].includes(fn)){
   const start=fn==='COUNTIFS'?0:1,ranges=[];for(let i=start;i<v.length;i+=2)ranges.push([flat(v[i]),s(i+1)])
   const values=fn==='COUNTIFS'?ranges[0][0]:flat(v[0]);if(ranges.some(([r])=>r.length!==values.length))error('#VALUE!')
   const matches=values.filter((_,i)=>ranges.every(([r,c])=>criteria(r[i],c)))
   if(fn==='COUNTIFS')return matches.length
   const ns=matches.filter(x=>typeof x==='number');return fn==='SUMIFS'?ns.reduce((a,b)=>a+b,0):fn==='AVERAGEIFS'?(ns.length?ns.reduce((a,b)=>a+b,0)/ns.length:error('#DIV/0!')):fn==='MAXIFS'?(ns.length?Math.max(...ns):0):(ns.length?Math.min(...ns):0)
  }
  if(fn==='MIN')return Math.min(...nums)
  if(fn==='MAX')return Math.max(...nums)
  if(fn==='MEDIAN'){const n=[...nums].sort((a,b)=>a-b),i=Math.floor(n.length/2);return n.length%2?n[i]:(n[i-1]+n[i])/2}
  if(fn==='STDEV.S'){if(nums.length<2)error('#DIV/0!');const avg=nums.reduce((a,b)=>a+b,0)/nums.length;return Math.sqrt(nums.reduce((a,b)=>a+(b-avg)**2,0)/(nums.length-1))}
  if(fn==='RANK.EQ'){const ns=flat(v[1]).filter(x=>typeof x==='number');return 1+ns.filter(x=>v[2]&&num(2)!==0?x<num(0):x>num(0)).length}
  if(fn==='FILTER'){const rows=matrix(v[0]),conditions=flat(v[1]);if(conditions.length!==rows.length)error('#VALUE!');const result=rows.filter((_,i)=>truth(conditions[i]));return result.length?result:(v[2]??error('#CALC!'))}
  if(fn==='SORT'){const c=v[1]===undefined?0:num(1)-1,d=v[2]===undefined?1:num(2);return [...matrix(v[0])].sort((a,b)=>eq(a[c],b[c])?0:(a[c]>b[c]?1:-1)*d)}
  if(fn==='SORTBY'){const rows=matrix(v[0]);return rows.map((row,i)=>({row,i})).sort((a,b)=>{for(let j=1;j<v.length;j+=2){const keys=flat(v[j]),d=v[j+1]===undefined?1:number(v[j+1]);if(!eq(keys[a.i],keys[b.i]))return (keys[a.i]>keys[b.i]?1:-1)*d}return 0}).map(x=>x.row)}
  if(fn==='UNIQUE'){const seen=new Set();return matrix(v[0]).filter(row=>{const k=JSON.stringify(row);if(seen.has(k))return false;seen.add(k);return true})}
  if(fn==='SEQUENCE'){const rows=num(0),cols=v[1]===undefined?1:num(1),start=v[2]===undefined?1:num(2),step=v[3]===undefined?1:num(3);if(rows<1||cols<1||rows*cols>20000)error('#NUM!');return Array.from({length:rows},(_,i)=>Array.from({length:cols},(_,j)=>start+(i*cols+j)*step))}
  if(fn==='CHOOSECOLS')return matrix(v[0]).map(row=>v.slice(1).map(c=>row[number(c)>0?number(c)-1:row.length+number(c)]??error('#VALUE!')))
  if(fn==='VSTACK'){const rows=v.flatMap(matrix),width=Math.max(...rows.map(r=>r.length));return rows.map(r=>Array.from({length:width},(_,i)=>r[i]??'#N/A'))}
  if(fn==='SUMPRODUCT'){const arrays=v.map(flat);if(arrays.some(x=>x.length!==arrays[0].length))error('#VALUE!');return arrays[0].reduce((sum,_,i)=>sum+arrays.reduce((p,x)=>p*(typeof x[i]==='number'?x[i]:typeof x[i]==='boolean'?Number(x[i]):0),1),0)}
  if(fn==='ROUND')return unary(x=>Math.round((number(x)+Number.EPSILON)*10**num(1))/10**num(1))
  if(fn==='DATE')return serial(new Date(Date.UTC(num(0),num(1)-1,num(2))))
  if(fn==='DATEVALUE')return unary(x=>serial(date(x)))
  if(fn==='YEAR'||fn==='MONTH'||fn==='DAY')return unary(x=>{const d=date(x);return fn==='YEAR'?d.getUTCFullYear():fn==='MONTH'?d.getUTCMonth()+1:d.getUTCDate()})
  if(fn==='EOMONTH'){const d=date(s(0));return serial(new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+num(1)+1,0)))}
  if(fn==='IFNA')error('Dùng IFERROR trong lớp thực hành này.')
  error('#NAME? Hàm chưa hỗ trợ: '+fn)
 }
 const value=run(ast);if(flat(value).some(x=>typeof x==='number'&&!Number.isFinite(x)))error('#NUM!');return value
}
