import{readFileSync,writeFileSync,mkdirSync}from'node:fs'
const courses=JSON.parse(readFileSync('src/thinkingFoundationCourses.json','utf8'))
mkdirSync('public/datasets/thinking-foundations',{recursive:true})
const cell=value=>'"'+String(value).replaceAll('"','""')+'"'
for(const course of courses)for(const lesson of course.lessons){
 const {columns,rows}=lesson.detail.table
 writeFileSync(`public/datasets/thinking-foundations/${lesson.id}.csv`,'\ufeff'+[columns,...rows].map(row=>row.map(cell).join(',')).join('\r\n')+'\r\n')
}
