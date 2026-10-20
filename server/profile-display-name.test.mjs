import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
test('profile updates own display name, preserves it across Google sign-in and persists',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'profile-name-'));let store=createStore(join(dir,'auth.sqlite'))
 const claims={sub:'name-a',email:'a@test.local',name:'Google Name',email_verified:true}
 const a=store.signIn(claims,60000),b=store.signIn({sub:'name-b',email:'b@test.local',name:'Other',email_verified:true},60000)
 const origin='http://localhost:5173',server=createAuthServer({store,origin,provider:{},advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base=`http://127.0.0.1:${server.address().port}`
 const headers={Cookie:`datalab_session=${a.sessionToken}`,Origin:origin,'Content-Type':'application/json'}
 const update=(body,h=headers)=>fetch(base+'/api/auth/profile',{method:'PATCH',headers:h,body:JSON.stringify(body)})
 try{
  assert.equal((await update({name:'New'},{})).status,401)
  assert.equal((await update({name:'New'},{...headers,Origin:'https://evil.test'})).status,403)
  for(const name of ['', 'a', 'a'.repeat(61),null,{},'An\nNguyễn','An\u200bNguyễn'])assert.equal((await update({name})).status,400)
  const post=store.createCommunityPost(a.user.id,'Chào cộng đồng')
  const response=await update({name:'  Nguyễn   Thái  ',id:b.user.id,role:'admin',email:'hacked@test.local'});assert.equal(response.status,200)
  const {user}=await response.json();assert.equal(user.name,'Nguyễn Thái');assert.equal(user.role,'guest');assert.equal(user.email,claims.email)
  assert.equal(store.session(b.sessionToken).name,'Other');assert.equal(store.communityPosts().items.find(item=>item.id===post).authorName,'Nguyễn Thái')
  const again=store.signIn({...claims,name:'Google Updated'},60000,a.sessionToken)
  assert.equal(again.user.name,'Nguyễn Thái')
  const session=await (await fetch(base+'/api/auth/session',{headers:{Cookie:`datalab_session=${again.sessionToken}`}})).json();assert.equal(session.user.name,'Nguyễn Thái')
  await new Promise(resolve=>server.close(resolve));store.close();store=createStore(join(dir,'auth.sqlite'))
  assert.equal(store.session(again.sessionToken).name,'Nguyễn Thái')
 }finally{if(server.listening)await new Promise(resolve=>server.close(resolve));store.close();rmSync(dir,{recursive:true,force:true})}
})
