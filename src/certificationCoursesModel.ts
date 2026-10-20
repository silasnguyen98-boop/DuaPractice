import {certificates} from './certificationCatalog'
export const certificationCourses = [
  {...certificates[0],id:'hackerrank-basic',course:'certification/hackerrank-sql',code:'SQL Basic',title:'HackerRank SQL (Cơ bản)',description:'Luyện SQL Basic qua 11 bài hướng dẫn, ví dụ và bài tập.',subject:'sql',level:'Cơ bản',lessons:11,path:'/certification/sql/guide/hackerrank-sql?level=basic'},
  {...certificates[0],id:'hackerrank-advanced',course:'certification/hackerrank-sql-advanced',code:'SQL Intermediate',title:'HackerRank SQL (Nâng cao)',description:'Luyện SQL nâng cao qua 5 bài Intermediate: JOIN, window functions và xử lý ngày tháng.',subject:'sql',level:'Nâng cao',lessons:5,path:'/certification/sql/guide/hackerrank-sql-advanced'},
  ...certificates.slice(1).map(item=>({...item,id:item.guide,course:item.guide==='power-bi'?'certification/power-bi':'',subject:item.guide==='power-bi'?'power-bi':'all',level:item.guide==='google-advanced'?'Nâng cao':'Cơ bản',lessons:0,path:item.guide==='power-bi'?'/certification/power-bi/guide/power-bi':''})),
]
export function matchingCertificates(subject:string,search:string) {
  return certificationCourses.filter(item=>(subject==='all'||item.subject===subject)&&`${item.title} ${item.description} ${item.provider} ${item.code}`.toLocaleLowerCase('vi').includes(search.trim().toLocaleLowerCase('vi')))
}
