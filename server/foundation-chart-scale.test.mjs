import{test}from'node:test'
import assert from'node:assert/strict'
import{readFileSync}from'node:fs'
import{foundationChartScale}from'../src/foundationChartScale.ts'
const courses=JSON.parse(readFileSync(new URL('../src/thinkingFoundationCourses.json',import.meta.url),'utf8'))
test('chart scales include zero, preserve signed values and stay valid for every series selection',()=>{
 for(const course of courses)for(const lesson of course.lessons){
  const {visual,detail}=lesson
  for(let mask=0;mask<2**visual.valueColumns.length;mask++){
   const columns=visual.valueColumns.filter((_,i)=>mask&(1<<i)),rows=(visual.rowIndices??detail.table.rows.map((_,i)=>i)).map(i=>detail.table.rows[i])
   const values=columns.flatMap(column=>rows.map(row=>Number(row[column])))
   const scale=foundationChartScale(values,visual.unit)
   assert.ok(scale.range>0&&Number.isFinite(scale.range),lesson.id)
   assert.ok(scale.lower<=0&&scale.upper>=0,lesson.id)
   assert.ok(values.every(value=>value>=scale.lower-1e-9&&value<=scale.upper+1e-9),lesson.id)
   assert.ok(scale.ticks.some(value=>value===0),lesson.id)
   if(visual.unit==='%'&&Math.max(0,...values)<=100)assert.ok(scale.upper<=100)
  }
 }
})
test('break-even and count axes use simple ticks including an explicit zero',()=>{
 assert.deepEqual(foundationChartScale([-4,0,4],'triệu VND').ticks,[-4,-2,0,2,4])
 assert.deepEqual(foundationChartScale([1,1],'đơn').ticks,[0,1])
 assert.deepEqual(foundationChartScale([], '%').ticks,[0,1])
})
