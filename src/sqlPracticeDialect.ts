import supported from './sqlPracticeDialects.json'
import type {SqlEngine} from './SqlEnginePicker'

export const practiceSupportsDialects = (lessonId:string) => supported.includes(lessonId)

export function practiceDialectAnswer(answer:string,engine:SqlEngine){
 if(engine!=='sqlserver')return answer
 const match=/\nLIMIT (\d+);\s*$/i.exec(answer)
 if(!match)return answer
 return answer.slice(0,match.index).replace(/^SELECT\b/i,`SELECT TOP (${match[1]})`)+';'
}
