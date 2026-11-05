import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

function worker() {
  const listeners={},notifications=[],opened=[]
  const self={location:{origin:'https://duaedu.net'},addEventListener:(name,fn)=>{listeners[name]=fn},registration:{showNotification:async(title,options)=>notifications.push({title,...options})},clients:{matchAll:async()=>[],openWindow:async url=>opened.push(url)}}
  runInNewContext(readFileSync(new URL('../public/push-sw.js',import.meta.url),'utf8'),{self,URL})
  async function dispatch(name,event){let promise;listeners[name]({...event,waitUntil:p=>{promise=p}});await promise}
  return {dispatch,notifications,opened,listeners}
}
test('every push displays a notification, rejects external targets and does not intercept fetch',async()=>{
  const w=worker()
  await w.dispatch('push',{data:{json:()=>({title:'News',body:'Hello',url:'https://evil.test/',tag:'news'})}})
  assert.equal(w.notifications[0].title,'News');assert.equal(w.notifications[0].data.url,'https://duaedu.net/?push=notifications')
  await w.dispatch('push',{data:{json:()=>{throw Error('malformed')}}})
  assert.equal(w.notifications.length,2)
  await w.dispatch('push',{data:{json:()=>null}})
  assert.equal(w.notifications.length,3)
  assert.equal(w.listeners.fetch,undefined)
  await w.dispatch('notificationclick',{notification:{close(){},data:{url:'https://evil.test/'}}})
  assert.deepEqual(w.opened,['https://duaedu.net/?push=notifications'])
})
