import {readFileSync,writeFileSync} from 'node:fs'
import {format} from 'sql-formatter'
const path=new URL('../src/sqlRetailBankingLessons.json',import.meta.url)
const lessons=JSON.parse(readFileSync(path,'utf8'))
// Preserve every SQL token, including quoted values; only whitespace may change.
const tokens=code=>code.match(/N?'(?:''|[^'])*'|\[(?:\]\]|[^\]])*\]|--[^\n]*|\/\*[\s\S]*?\*\/|[^\s]/g)
for(const lesson of lessons){
 const formatted=format(lesson.answer,{language:'transactsql',tabWidth:4})
 if(JSON.stringify(tokens(lesson.answer))!==JSON.stringify(tokens(formatted)))throw Error(`SQL tokens changed: ${lesson.id}`)
 lesson.answer=formatted
}
const catalogPath=new URL('../server/sql-retail-banking-catalog.json',import.meta.url)
const catalog=JSON.parse(readFileSync(catalogPath,'utf8'));catalog.lessons=lessons
writeFileSync(path,JSON.stringify(lessons,null,2)+'\n')
writeFileSync(catalogPath,JSON.stringify(catalog,null,2)+'\n')
console.log(`Formatted ${lessons.length} Retail Banking answers; all SQL tokens preserved.`)
