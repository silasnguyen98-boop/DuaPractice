// Independent arithmetic checks of the reference results: no SQL implementation reused here.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const catalog=JSON.parse(readFileSync('server/sql-marketing-catalog.json','utf8'))
const key=JSON.parse(readFileSync('server/sql-marketing-expected.json','utf8'))
const close=(a,b,label)=>assert.ok(Math.abs(Number(a)-Number(b))<.011,`${label}: ${a} != ${b}`)
for(const [index,fixture] of catalog.fixtures.entries()){
 const tables=Object.fromEntries(fixture.tables.map(t=>[t.name,t.rows.map(row=>Object.fromEntries(t.columns.map((c,i)=>[c,row[i]])))]))
 const result=n=>key[`sql-marketing-${String(n).padStart(2,'0')}`][index].result
 const rows=n=>result(n).values.map(row=>Object.fromEntries(result(n).columns.map((column,i)=>[column,row[i]])))
 const completed=tables.orders.filter(o=>o.status==='Completed'),revenue=completed.reduce((sum,o)=>sum+o.total_amount,0)
 close(rows(9)[0].total_revenue,revenue,'Revenue')
 close(rows(14).reduce((s,r)=>s+r.revenue,0),revenue,'Category revenue')
 assert.equal(rows(21).length,12);close(rows(21).reduce((s,r)=>s+r.revenue,0),revenue,'Month revenue')
 assert.equal(rows(39).length,tables.customers.length);assert.equal(new Set(rows(39).map(r=>r.customer_id)).size,tables.customers.length)
 close(rows(39).reduce((s,r)=>s+r.total_spend,0),revenue,'360 revenue')
 close(rows(39).reduce((s,r)=>s+r.completed_orders,0),completed.length,'360 order count')
 close(rows(34).reduce((s,r)=>s+r.first_touch_revenue,0),revenue,'First touch reconciles')
 close(rows(34).reduce((s,r)=>s+r.last_touch_revenue,0),revenue,'Last touch reconciles')
 assert.equal(rows(40).length,12)
 close(rows(40).reduce((s,r)=>s+r.revenue,0),revenue,'Director revenue')
 close(rows(40).reduce((s,r)=>s+r.new_customers,0),tables.customers.length,'Director customers')
 close(rows(40).reduce((s,r)=>s+r.new_leads,0),tables.marketing_leads.length,'Director leads')
 close(rows(40).reduce((s,r)=>s+r.converted_leads,0),tables.marketing_leads.filter(l=>l.status==='Converted').length,'Director conversions')
 close(rows(40).reduce((s,r)=>s+r.marketing_spend,0),tables.campaign_channels.reduce((s,c)=>s+c.spend,0),'Director spend')
 for(const r of rows(27))for(const column of ['r_score','f_score','m_score'])assert.ok(r[column]>=1&&r[column]<=5)
 const baskets=new Map(completed.map(o=>[o.order_id,new Set(tables.order_items.filter(i=>i.order_id===o.order_id).map(i=>i.product_id))]))
 const pairs=new Map(),counts=new Map()
 for(const set of baskets.values()){
  const ids=[...set].sort((a,b)=>a-b)
  for(const id of ids)counts.set(id,(counts.get(id)??0)+1)
  for(let a=0;a<ids.length;a++)for(let b=a+1;b<ids.length;b++){const k=ids[a]+':'+ids[b];pairs.set(k,(pairs.get(k)??0)+1)}
 }
 assert.equal(rows(37).length,pairs.size)
 for(const r of rows(37)){
  const count=pairs.get(r.product_a+':'+r.product_b)
  assert.equal(r.pair_orders,count)
  close(r.support_pct,100*count/completed.length,'Basket support')
  close(r.confidence_a_to_b_pct,100*count/counts.get(r.product_a),'Basket confidence')
  close(r.lift_a_to_b,count*completed.length/(counts.get(r.product_a)*counts.get(r.product_b)),'Basket lift')
 }
 const byDay=new Map()
 for(const order of completed){const day=order.order_date.slice(0,10);byDay.set(day,(byDay.get(day)??0)+order.total_amount)}
 const days=rows(38).sort((a,b)=>a.revenue_date.localeCompare(b.revenue_date))
 assert.equal(days.length,295)
 for(let i=0;i<days.length;i++){
  const row=days[i],history=days.slice(Math.max(0,i-30),i).map(r=>byDay.get(r.revenue_date)??0)
  close(row.revenue,byDay.get(row.revenue_date)??0,'Daily revenue')
  if(!history.length){assert.equal(row.previous_30d_mean,null);continue}
  const mean=history.reduce((s,n)=>s+n,0)/history.length
  close(row.previous_30d_mean,mean,'Rolling mean')
  if(history.length<2){assert.equal(row.previous_30d_stddev,null);continue}
  const deviation=Math.sqrt(history.reduce((s,n)=>s+(n-mean)**2,0)/(history.length-1))
  close(row.previous_30d_stddev,deviation,'Rolling deviation')
  assert.equal(row.is_anomaly,history.length===30&&Math.abs(row.revenue-mean)>2*deviation?1:0)
 }
 console.log(`Fixture ${index+1}: revenue, 360, attribution, basket, calendar and Director report reconcile.`)
}
