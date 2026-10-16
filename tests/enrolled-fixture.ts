import type { Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
const courses=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8')) as {id:string}[]
// Content/animation tests use an already enrolled learner; admission flows have their own tests.
export async function mockEnrolledLearner(page:Page) {
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:courses.map(c=>({course:c.id,status:'approved',enrolledAt:1}))}}))
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'visual-learner',name:'An',email:'an@example.test',role:'guest'}}}))
}
