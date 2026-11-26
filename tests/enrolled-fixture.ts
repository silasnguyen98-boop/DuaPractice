import type { Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
const courses=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8')) as {id:string}[]
const answerCourses=JSON.parse(readFileSync(new URL('../server/answer-content-catalog.json',import.meta.url),'utf8')) as {id:string;lessons:{id:string}[]}[]
// Content/animation tests use an already enrolled learner; admission flows have their own tests.
export async function mockEnrolledLearner(page:Page) {
 await page.route('**/api/learning/answer-check',r=>{
  const body=r.request().postDataJSON(),lesson=answerCourses.find(c=>c.id===body.course)?.lessons.find(l=>l.id===body.lesson) as unknown as {answer:number;depth:{answer:number;precision:number;correctChoice:number}}
  if(!lesson)return r.fulfill({status:404,json:{error:'Không tìm thấy bài học.'}})
  const value=Number(String(body.value).replace(',','.')),numericCorrect=body.stage==='case'?Math.abs(value-lesson.depth.answer)<0.5*10**(-lesson.depth.precision):Math.abs(value-lesson.answer)<0.00001
  return r.fulfill({json:{correct:numericCorrect&&(body.stage!=='case'||body.choice===lesson.depth.correctChoice),numericCorrect}})
 })
 // Rendering fixtures represent a learner who already purchased the lesson's solutions.
 await page.route('**/api/learning/answers?**',r=>{const url=new URL(r.request().url()),content=answerCourses.find(c=>c.id===url.searchParams.get('course'))?.lessons.find(l=>l.id===url.searchParams.get('lesson'));return r.fulfill({status:content?200:404,json:content?{allowed:true,purchased:true,price:50000,content}:{error:'Không tìm thấy bài học.'}})})
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:courses.map(c=>({course:c.id,status:'approved',enrolledAt:1}))}}))
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'visual-learner',name:'An',email:'an@example.test',role:'guest'}}}))
}
