import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
import {mockEnrolledLearner} from './enrolled-fixture'
for(const slug of ['financial','banking','ecommerce','operations','product'])for(const width of [1440,390])test(`${slug} grouped beginner syllabus and self-check at ${width}px`,async({page})=>{
 test.setTimeout(60000)
 const name=`${slug}-analytics`
 const content=JSON.parse(readFileSync(new URL(`../server/${name}.json`,import.meta.url),'utf8'))
 await page.setViewportSize({width,height:950})
 await mockEnrolledLearner(page)
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'depth-admin',role:'admin',name:'Người học',email:'depth@test.local'}}}))
 await page.route(`**/api/admin/${name}`,r=>r.fulfill({json:content}))
 await page.route('**/api/notifications?**',r=>r.fulfill({json:{items:[],unreadCount:0}}))
 await page.goto(`/theory/${name}`)
 const groups=[...new Set<string>(content.lessons.map((l:{category:string})=>l.category))]
 const syllabus=page.locator('.domain-course-table').first()
 await expect(syllabus.locator('.domain-syllabus-group')).toHaveCount(6)
 for(const category of groups)await expect(syllabus.getByRole('rowheader',{name:category,exact:false})).toBeVisible()
 const newLesson=content.lessons.find((l:{id:string})=>Number(l.id.split('-').at(-1))===content.lessons.length-1)
 if(width>850){
  const nav=page.getByRole('navigation',{name:'Chủ đề kiến thức'})
  await nav.getByRole('button',{name:newLesson.category,exact:false}).click()
  await nav.getByRole('button',{name:newLesson.title,exact:false}).click()
 }else await page.locator('#marketing-lesson').selectOption(newLesson.id)
 await expect(page.getByRole('heading',{level:1,name:newLesson.title,exact:true})).toBeVisible()
 await expect(page.getByRole('complementary',{name:'Thuật ngữ trong bài'})).toContainText(newLesson.learningSupport.terms[0].term)
 await expect(page.getByRole('button',{name:'Tải bảng CSV',exact:true})).toBeVisible()
 const check=page.getByRole('region',{name:'Dừng lại và thử tự giải'})
 await expect(check.getByText(newLesson.learningSupport.answer,{exact:true})).not.toBeVisible()
 await check.getByText('Xem gợi ý',{exact:true}).click()
 await expect(check.getByText(newLesson.learningSupport.hint,{exact:true})).toBeVisible()
 await check.getByText('Xem lời giải và cách hiểu',{exact:true}).click()
 await expect(check.getByText(newLesson.learningSupport.answer,{exact:true})).toBeVisible()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
})
