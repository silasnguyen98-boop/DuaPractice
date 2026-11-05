import {test,expect} from '@playwright/test'
for(const width of [1280,390])test(`streak goal selection, completion and new round at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900})
 let goal:null|{id:string;target:number;progress:number;completed:boolean;startDay:string}=null
 await page.route('**/api/**',r=>{
  const path=new URL(r.request().url()).pathname
  if(path==='/api/auth/session')return r.fulfill({json:{configured:true,user:{id:'streak-ui',name:'Bạn học',role:'guest',image:null,attendance:{today:'2026-10-26',current:10,longest:10,total:10,days:['2026-10-26']}}}})
  if(path==='/api/learning/streak-goal'){
   if(r.request().method()==='POST'){const body=r.request().postDataJSON();expect(body.previousId).toBe(goal?.id??null);goal={id:crypto.randomUUID(),target:body.target,progress:0,completed:false,startDay:'2026-10-26'}}
   return r.fulfill({json:{goal,streak:10}})
  }
  if(path==='/api/learning/streak-leaderboard')return r.fulfill({json:{entries:[{memberId:'test',rank:1,name:'Bạn học',image:null,avatarFrame:null,isCurrentUser:true,streak:10}],currentUser:{rank:1,streak:10},total:1,metric:'current-streak'}})
  if(path==='/api/learning/garden')return r.fulfill({json:{garden:{coins:0,xp:0,version:1}}})
  return r.fulfill({json:{courses:[],enrollments:[],progress:[],entries:[],currentUser:null,total:0,items:[],badges:[]}})
 })
 await page.goto('/profile')
 await expect(page.locator('.streak-current-summary')).toContainText('10 ngày')
 await page.getByLabel('14 ngày',{exact:true}).check()
 await page.getByRole('button',{name:'Bắt đầu mục tiêu',exact:true}).click()
 await expect(page.getByRole('progressbar',{name:'Mục tiêu 14 ngày: 0/14'})).toHaveAttribute('value','0')
 await expect(page.getByRole('button',{name:'Bắt đầu lượt mới',exact:true})).toHaveCount(0)
 await page.reload();await expect(page.getByRole('progressbar',{name:'Mục tiêu 14 ngày: 0/14'})).toBeVisible()
 goal={...goal!,progress:14,completed:true}
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
 await expect(page.getByText('Đã đạt mục tiêu!',{exact:true})).toBeVisible()
 await page.getByLabel('30 ngày',{exact:true}).check()
 await page.getByRole('button',{name:'Bắt đầu lượt mới',exact:true}).click()
 await expect(page.getByRole('progressbar',{name:'Mục tiêu 30 ngày: 0/30'})).toHaveAttribute('value','0')
 await expect(page.locator('.streak-current-summary')).toContainText('10 ngày')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:`/tmp/streak-goal-${width}.png`,fullPage:true})
 await page.goto('/leaderboard')
 await page.getByRole('tab',{name:'Top chuyên cần',exact:true}).click()
 const board=page.getByRole('region',{name:'Top chuyên cần'})
 await expect(board).toContainText('10 ngày');await expect(board).not.toContainText('0/30');await expect(board.getByRole('columnheader',{name:'Hoàn thành',exact:true})).toHaveCount(0)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})
