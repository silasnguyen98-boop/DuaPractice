import {readFileSync,writeFileSync} from 'node:fs'
import {format} from 'sql-formatter'
const path='src/sqlBankingCourses.json'
const courses=JSON.parse(readFileSync(path,'utf8'))
const tokens=code=>code.match(/N?'(?:''|[^'])*'|\[(?:\]\]|[^\]])*\]|--[^\n]*|\/\*[\s\S]*?\*\/|[^\s]/g)
for(const c of courses){
 for(const l of c.lessons){const sql=format(l.answer,{language:'transactsql',tabWidth:4});if(JSON.stringify(tokens(sql))!==JSON.stringify(tokens(l.answer)))throw Error('SQL tokens changed: '+l.id);l.answer=sql}
 const catalogPath=`server/${c.id}-catalog.json`;const catalog=JSON.parse(readFileSync(catalogPath,'utf8'));catalog.lessons=c.lessons;writeFileSync(catalogPath,JSON.stringify(catalog,null,2)+'\n')
}
writeFileSync(path,JSON.stringify(courses,null,2)+'\n')
console.log('Formatted 120 answers; SQL tokens preserved.')
