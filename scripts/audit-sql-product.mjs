import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const catalog=JSON.parse(readFileSync(new URL('../server/sql-product-catalog.json',import.meta.url),'utf8'))
const expected=JSON.parse(readFileSync(process.argv[2]??new URL('../server/sql-product-expected.json',import.meta.url),'utf8'))
const date=s=>s.slice(0,10),time=s=>Date.parse(s.replace(' ','T')+'Z'),plusDay=(s,n)=>new Date(Date.parse(date(s)+'T00:00:00Z')+n*86400000).toISOString().slice(0,10)
for(const [index,fixture] of catalog.fixtures.entries()){
 const d=Object.fromEntries(fixture.tables.map(t=>[t.name,t.rows.map(row=>Object.fromEntries(t.columns.map((c,i)=>[c,row[i]])))]))
 const rows=n=>{const r=expected[`sql-product-${String(n).padStart(2,'0')}`][index].result;return r.values.map(row=>Object.fromEntries(r.columns.map((c,i)=>[c,row[i]])))}
 const userEvents=id=>d.events.filter(e=>e.user_id===id).sort((a,b)=>time(a.event_time)-time(b.event_time))
 const dau=new Map()
 for(const e of d.events){const day=date(e.event_time);if(!dau.has(day))dau.set(day,new Set());dau.get(day).add(e.user_id)}
 assert.deepEqual(rows(6).map(r=>[date(r.activity_date),r.dau]).sort(),[...dau].map(([day,users])=>[day,users.size]).sort())
 const funnel=d.users.map(u=>{
  const events=userEvents(u.user_id),onboard=events.find(e=>e.event_name==='onboarding_complete'&&time(e.event_time)>=time(u.signup_at)),trial=onboard&&events.find(e=>e.event_name==='trial_started'&&time(e.event_time)>time(onboard.event_time)),paid=trial&&events.find(e=>e.event_name==='subscription_started'&&time(e.event_time)>time(trial.event_time))
  return {onboard,trial,paid}
 })
 assert.deepEqual(rows(13)[0],{registered_users:d.users.length,onboarding_users:funnel.filter(f=>f.onboard).length,trial_users:funnel.filter(f=>f.trial).length,paid_users:funnel.filter(f=>f.paid).length})
 for(const [lesson,days,cutoff,group] of [[16,1,'2026-03-31',false],[17,7,'2026-03-25','acquisition_channel'],[18,30,'2026-03-02','cohort_month']]){
  const eligible=d.users.filter(u=>date(u.signup_at)<cutoff)
  const groups=Map.groupBy(eligible,u=>group==='cohort_month'?date(u.signup_at).slice(0,7)+'-01':group?u[group]:'all')
  for(const r of rows(lesson)){
   const users=groups.get(group==='cohort_month'?date(r.cohort_month):group?r[group]:'all')
   assert.equal(r.eligible_users,users.length)
   assert.equal(r.retained_users,users.filter(u=>userEvents(u.user_id).some(e=>date(e.event_time)===plusDay(u.signup_at,days))).length)
  }
 }
 const activeSubs=d.subscriptions.filter(s=>d.plans.find(p=>p.plan_id===s.plan_id).plan_type==='paid'&&s.status!=='trial'&&s.start_date<='2026-03-31'&&(!s.end_date||s.end_date>'2026-03-31'))
 const mrr=activeSubs.reduce((sum,s)=>sum+d.plans.find(p=>p.plan_id===s.plan_id).monthly_price,0)
 assert.equal(rows(32)[0].mrr_usd,mrr)
 assert.equal(rows(33)[0].mau,new Set(d.events.filter(e=>e.event_time>='2026-03-01'&&e.event_time<'2026-04-01').map(e=>e.user_id)).size)
 for(const r of rows(31))assert.equal(r.revenue_usd,d.payments.filter(p=>p.payment_status==='succeeded'&&p.currency==='USD'&&date(p.paid_at).slice(0,7)===date(r.month_start).slice(0,7)).reduce((sum,p)=>sum+p.amount,0))
 for(const r of rows(38)){
  const experiment=d.experiments.find(e=>e.experiment_id===r.experiment_id),assignments=d.experiment_assignments.filter(a=>a.experiment_id===experiment.experiment_id&&a.variant===r.variant&&a.assigned_at>=experiment.start_date&&a.assigned_at<plusDay(experiment.end_date,1))
  assert.equal(r.assigned_users,assignments.length)
  assert.equal(r.converted_users,assignments.filter(a=>userEvents(a.user_id).some(e=>e.event_name==='subscription_started'&&e.event_time>=a.assigned_at&&e.event_time<plusDay(experiment.end_date,1))).length)
 }
 for(const r of rows(40)){
  const experiment=d.experiments.find(e=>e.experiment_id===r.experiment_id),assignments=d.experiment_assignments.filter(a=>a.experiment_id===experiment.experiment_id&&a.variant===r.variant&&a.assigned_at>=experiment.start_date&&a.assigned_at<plusDay(experiment.end_date,1))
  const revenue=assignments.reduce((sum,a)=>sum+d.payments.filter(p=>d.subscriptions.find(s=>s.subscription_id===p.subscription_id).user_id===a.user_id&&p.payment_status==='succeeded'&&p.currency==='USD'&&p.paid_at>=a.assigned_at&&p.paid_at<plusDay(experiment.end_date,1)).reduce((s,p)=>s+p.amount,0),0)
  assert.equal(r.assigned_users,assignments.length);assert.equal(r.revenue_usd,revenue)
 }
}
console.log('Independent audit passed: DAU, ordered funnel, D1/D7/D30 eligibility, MRR, MAU, successful USD cash, ITT conversion and A/B revenue on all three fixtures.')
