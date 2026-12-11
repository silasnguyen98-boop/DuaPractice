import assert from 'node:assert/strict'
import {Readable} from 'node:stream'
import {test} from 'node:test'
import {createDataChallenges} from './data-challenges.mjs'
import {createStore} from './store.mjs'
import config from '../shared/data-challenge.json' with {type:'json'}

const learnerApi = '/api/data-challenges'
const btcApi = '/api/admin/data-challenges'
const origin = 'https://learn.example.test'
const startsAt = Date.parse('2026-12-10T00:00:00+07:00')
const endsAt = startsAt + 3600000
const resultsAt = endsAt + 3600000
const {rubric} = config
const settings = {
  title:'Doanh thu và lợi nhuận',summary:'Phân tích dữ liệu bán lẻ',level:'Junior',
  startsAt,endsAt,resultsAt,domain:'Bán lẻ',
  reward:'Giải nhất: 1 buổi góp ý trực tiếp với BTC.\n' + 'BTC xác nhận hạng dựa trên kết quả bài làm. '.repeat(10).trim(),
  briefUrl:'https://example.test/brief',datasetUrl:'https://example.test/sheet',
  submissionGuideUrl:'https://example.test/how-to-submit',
}

test('external links, registration, private submissions, grading and rankings by challenge phase',async t=>{
  const store = createStore(':memory:')
  // Production databases created before the delete action do not have deleted_at.
  store.db.exec(`CREATE TABLE data_challenges (
    id INTEGER PRIMARY KEY, settings TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 1,
    starts_at INTEGER NOT NULL, ends_at INTEGER NOT NULL, results_at INTEGER NOT NULL,
    published_at INTEGER, results_published_at INTEGER, views INTEGER NOT NULL DEFAULT 0
  )`)
  let now = startsAt - 1
  const handle = createDataChallenges(store,()=>now)
  const users = Object.fromEntries(['btc','lan','an','minh'].map(name=>{
    const {user} = store.signIn({sub:name,name,email:`${name}@example.test`,email_verified:true},86400000)
    return [name,{...user,role:name==='btc'?'admin':user.role}]
  }))
  t.after(()=>store.close())

  async function send(path,{user,method='GET',body,headers={},status=200,appOrigin=origin}={}) {
    const bytes = body instanceof Buffer ? body : body === undefined ? null : Buffer.from(JSON.stringify(body))
    const request = Readable.from(bytes ? [bytes] : [])
    request.method = method
    request.headers = Object.fromEntries(Object.entries({Origin:appOrigin,...headers}).map(([key,value])=>[key.toLowerCase(),value]))
    let response
    const output = {
      writeHead(code,fields) { this.status = code; this.headers = fields; return this },
      end(content) { response = new Response(content ?? null,{status:this.status,headers:this.headers}) },
    }
    const json = (res,code,data)=>res.writeHead(code,{'Content-Type':'application/json'}).end(JSON.stringify(data))
    async function readJson(input) {
      const chunks = []
      for await (const chunk of input) chunks.push(chunk)
      return JSON.parse(Buffer.concat(chunks).toString() || '{}')
    }
    await handle({request,response:output,url:new URL(path,appOrigin),sessionUser:()=>users[user],origin:appOrigin,json,readJson})
    assert.equal(response.status,status,`${method} ${path}: ${response.status===status?'':await response.text()}`)
    if (status === 204) return
    return response.headers.get('content-type')?.startsWith('application/json') ? response.json() : response
  }
  const admin = (path,body,expected=200)=>send(`${btcApi}/${path}`,{user:'btc',method:'POST',body,status:expected})
  const learner = (person,id,action,body,expected=200)=>send(`${learnerApi}/${id}/${action}`,{user:person,method:'POST',body,status:expected})

  assert.deepEqual((await send(learnerApi)).challenges,[])
  assert.equal((await send(`${btcApi}/1`,{user:'btc'})).status,'draft')
  store.db.exec("UPDATE data_challenges SET settings=json_remove(settings,'$.domain') WHERE id=1")
  assert.equal((await send(`${btcApi}/1`,{user:'btc'})).domain,'')
  await admin('1/publish',undefined,400)
  await send(btcApi,{user:'lan',status:403})
  await send(btcApi,{status:401})
  await send(btcApi,{user:'btc',method:'POST',body:{...settings,briefUrl:'javascript:alert(1)'},status:400})
  const localMaterial = {...settings,briefUrl:'http://127.0.0.1:4178/brief'}
  await send(btcApi,{user:'btc',method:'POST',body:localMaterial,status:400})
  await send(btcApi,{user:'btc',method:'POST',appOrigin:'http://localhost:4177',body:localMaterial,status:201})
  await send(btcApi,{user:'btc',method:'POST',body:{...settings,domain:'a'.repeat(config.maxDomainLength+1)},status:400})
  await send(btcApi,{user:'btc',method:'POST',body:{...settings,reward:'a'.repeat(config.maxRewardLength+1)},status:400})

  const {id} = await send(btcApi,{user:'btc',method:'POST',body:settings,status:201})
  assert.equal((await admin(`${id}/publish`)).status,'upcoming')
  const get = user=>send(`${learnerApi}/${id}`,{user})
  const upcoming = await get()
  assert.equal(upcoming.briefUrl,settings.briefUrl)
  assert.equal(upcoming.submissionGuideUrl,settings.submissionGuideUrl)
  assert.equal(upcoming.datasetUrl,'')
  assert.equal(upcoming.hasDataset,true)
  assert.equal(upcoming.domain,settings.domain)
  assert.equal(upcoming.reward,settings.reward)
  const list = await send(learnerApi)
  assert.equal(list.serverTime,now)
  assert.equal(list.challenges[0].domain,settings.domain)
  await learner('lan',id,'join',undefined,409)

  now = startsAt
  await learner('lan',id,'view',undefined,204)
  await learner('lan',id,'view',undefined,204)
  await learner(undefined,id,'view',undefined,204)
  await learner(undefined,id,'join',undefined,401)
  await send(`${learnerApi}/${id}/join`,{user:'lan',method:'POST',headers:{Origin:'https://other.example.test'},status:403})
  const joined = await learner('lan',id,'join')
  assert.equal(joined.datasetUrl,settings.datasetUrl)
  assert.equal(joined.own.status,'registered')
  assert.equal((await learner('lan',id,'join')).stats.joined,1)
  await learner('minh',id,'submission',{url:'https://example.test/result'},409)
  await learner('lan',id,'submission',{url:'http://example.test/result'},400)
  await learner('lan',id,'submission',{url:'https://example.test/result https://example.test/another'},400)
  await learner('lan',id,'submission',{url:'https://example.test/result'})
  await learner('an',id,'join')
  await send(`${learnerApi}/${id}/submission`,{
    user:'an',method:'POST',headers:{'Content-Type':'application/octet-stream'},
    body:Buffer.from('%PDF-1.7\n Demo fixture'),status:400,
  })
  await learner('an',id,'submission',{url:'https://example.test/first-version'})
  const latest = await learner('an',id,'submission',{url:'https://example.test/second-version'})
  assert.equal(latest.own.url,'https://example.test/second-version')
  assert.equal((await get('lan')).own.url,'https://example.test/result')
  assert.equal((await get()).own,null)
  const review = await send(`${btcApi}/${id}`,{user:'btc'})
  assert.equal(review.stats.views,3)
  assert.equal(review.stats.viewers,2)
  assert.equal(review.stats.joined,2)
  assert.equal(review.stats.submitted,2)
  const entries = review.entries
  const revisedEntry = entries.find(entry=>entry.name==='an')
  assert.equal(revisedEntry.url,'https://example.test/second-version')
  const grade = entry => ({revision:entry.revision,comment:'Giải thích rõ hơn giới hạn của dữ liệu.',
    scores:Object.fromEntries(rubric.map(({id,max})=>[id,max-1]))})
  const gradePath = entry=>`${id}/entries/${entry.id}/grade`
  await admin(gradePath(revisedEntry),grade(revisedEntry),409)

  now = endsAt
  assert.equal((await get('lan')).own.status,'waiting')
  await learner('lan',id,'submission',{url:'https://example.test/new-version'},409)
  const invalid = grade(revisedEntry)
  invalid.scores.business = 16
  await admin(gradePath(revisedEntry),invalid,400)
  await admin(gradePath(revisedEntry),grade(revisedEntry))
  await admin(gradePath(revisedEntry),grade(revisedEntry),409)
  assert.equal((await get('an')).own.grade,null)
  assert.equal((await get()).stats.average,null)
  await admin(`${id}/results`,undefined,409)
  now = resultsAt
  await admin(`${id}/results`,undefined,409)
  const linkEntry = entries.find(entry=>entry.name==='lan')
  await admin(gradePath(linkEntry),grade(linkEntry))
  assert.equal((await admin(`${id}/results`)).status,'finished')
  assert.deepEqual((await get()).leaderboard.entries.map(({rank,score})=>[rank,score]),[[1,94],[1,94]])
  const result = await get('an')
  assert.equal(result.own.grade.total,94)
  assert.equal(result.own.status,'result')
  assert.deepEqual(result.leaderboard.current,{score:94,rank:1})
  assert.equal((await get('minh')).own,null)
  await admin(gradePath(linkEntry),grade(linkEntry),409)
  await learner('an',id,'feedback',{feedback:'Mong có thêm dữ liệu theo từng cửa hàng.'})
  assert.equal((await send(`${btcApi}/${id}`,{user:'btc'})).stats.feedbackRate,.5)

  const beforeDelete = await send(`${btcApi}/${id}`,{user:'btc'})
  const revision = beforeDelete.revision
  await send(`${btcApi}/${id}/delete`,{user:'lan',method:'POST',body:{revision},status:403})
  await admin(`${id}/delete`,{revision:revision-1},409)
  const deleted = await admin(`${id}/delete`,{revision})
  assert.equal(deleted.status,'deleted')
  assert.equal(deleted.stats.submitted,2)
  assert.equal(deleted.entries.find(entry=>entry.name==='an').total,94)
  assert.equal((await send(learnerApi)).challenges.some(item=>item.id===id),false)
  await send(`${learnerApi}/${id}`,{user:'an',status:404})
  await learner('an',id,'feedback',{feedback:'Thay đổi'},404)
  await admin(`${id}/publish`,undefined,409)
  assert.equal((await admin(`${id}/restore`,{revision:deleted.revision})).status,'finished')
  assert.equal((await get('an')).own.grade.total,94)

  const draft = await send(`${btcApi}/1`,{user:'btc'})
  const deletedDraft = await admin('1/delete',{revision:draft.revision})
  assert.equal(deletedDraft.status,'deleted')
  assert.equal((await admin('1/restore',{revision:deletedDraft.revision})).status,'draft')

  const next = await send(btcApi,{user:'btc',method:'POST',status:201,body:{
    ...settings,startsAt:now,endsAt:now+3600000,resultsAt:now+7200000,
  }})
  await admin(`${next.id}/publish`)
  await learner('an',next.id,'join')
  await learner('minh',next.id,'join')
  assert.equal((await send(`${btcApi}/${next.id}`,{user:'btc'})).stats.repeatRate,.5)
})
