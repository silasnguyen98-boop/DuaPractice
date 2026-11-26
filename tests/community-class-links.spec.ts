import {test,expect} from '@playwright/test'
import {mockEnrolledLearner} from './enrolled-fixture'
for(const width of [1440,390,320])test(`class community link is next to ranking and at the right of theory header at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900})
 await page.route('**/api/**',r=>r.fulfill({json:{entries:[],items:[],badges:[],orders:[],products:[],unreadCount:0,progress:[],garden:{coins:0,version:1},companion:null}}))
 await mockEnrolledLearner(page)
 await page.route('**/api/learning/practice-leaderboard?**',r=>r.fulfill({json:{entries:[],currentUser:null,total:0,totalLessons:128}}))
 for(const route of ['/practice/sql','/practice/python','/theory/sql','/theory/applied-math']){
  await page.goto(route);const bar=page.locator('.theory-course-context'),group=bar.getByRole('link',{name:'Tham gia nhóm học tập Facebook ↗',exact:true});await expect(group).toBeVisible();await expect(group).toHaveAttribute('href','https://www.facebook.com/groups/duaeducommunity');await expect(group).toHaveAttribute('target','_blank');
  await expect(page.locator('.navigation-primary .community-group-link')).toHaveCount(0)
  if(route.startsWith('/practice')){const ranking=bar.getByRole('button',{name:'BXH lớp',exact:true});await expect(ranking).toBeVisible();const a=await ranking.boundingBox(),b=await group.boundingBox();expect(Math.abs(a!.y+a!.height/2-b!.y-b!.height/2)).toBeLessThan(2);expect(b!.x).toBeGreaterThan(a!.x);await ranking.click();await expect(page.getByRole('dialog').filter({hasText:'Bảng xếp hạng lớp'})).toBeVisible();await page.getByRole('button',{name:'Đóng bảng xếp hạng',exact:true}).click()}
  await expect(group).toBeVisible();const groupBounds=await group.evaluate(el=>({left:el.getBoundingClientRect().left,right:el.getBoundingClientRect().right}));expect(groupBounds.left,route).toBeGreaterThanOrEqual(0);expect(groupBounds.right,route).toBeLessThanOrEqual(width)
  if(route==='/theory/applied-math')await page.screenshot({path:`/tmp/community-class-theory-${width}.png`,fullPage:false})
 }
 await page.evaluate(()=>localStorage.setItem('dua-color-theme','dark'));await page.reload();await expect(page.locator('.theory-course-context .community-group-link')).toBeVisible()
})
