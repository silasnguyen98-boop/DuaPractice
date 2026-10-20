import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
test('community posts validate, persist, paginate, and restrict deletion to author or admin',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'community-posts-'));let store=createStore(join(dir,'auth.sqlite'))
 const author=store.signIn({sub:'post-author',email:'author@test.local',name:'An',email_verified:true},60000)
 const other=store.signIn({sub:'post-other',email:'other@test.local',name:'Bình',email_verified:true},60000)
 const admin=store.signIn({sub:'post-admin',email:'admin@test.local',email_verified:true},60000);store.setRole(admin.user.email,'admin')
 const origin='http://localhost:5173';const server=createAuthServer({store,origin,provider:{},advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base=`http://127.0.0.1:${server.address().port}/api/community/posts`
 const headers=token=>({Cookie:`datalab_session=${token}`,Origin:origin,'Content-Type':'application/json'})
 const send=(method,body,token=author.sessionToken,extra={})=>fetch(base,{method,headers:{...headers(token),...extra},body:JSON.stringify(body)})
 try{
  assert.equal((await send('POST',{content:'hello'},'')).status,401)
  assert.equal((await send('POST',{content:'hello'},author.sessionToken,{Origin:'https://evil.test'})).status,403)
  for(const content of ['', '  ', 'a'.repeat(2001),{},null])assert.equal((await send('POST',{content})).status,400)
  const created=await send('POST',{content:'  Học SQL thật vui!\n<script>alert(1)</script>  '});assert.equal(created.status,201)
  const {id}=await created.json()
  const listing=await (await fetch(base)).json();assert.equal(listing.total,1);assert.equal(listing.items[0].content,'Học SQL thật vui!\n<script>alert(1)</script>');assert.equal(listing.items[0].authorName,'An');assert.equal('email' in listing.items[0],false)
  assert.equal((await send('POST',{content:'too fast'})).status,429)
  assert.equal((await send('DELETE',{id},other.sessionToken)).status,404)
  assert.equal((await send('DELETE',{id})).status,200)
  const another=await (await send('POST',{content:'Bài quản trị viên xóa'})).json()
  assert.equal((await send('DELETE',{id:another.id},admin.sessionToken)).status,200)
  assert.equal((await fetch(base+'?page=-1')).status,400)
  for(let i=0;i<23;i++)store.db.prepare('INSERT INTO community_posts(user_id,content,created_at) VALUES(?,?,?)').run(author.user.id,'Bài '+i,i)
  assert.equal((await (await fetch(base)).json()).items.length,20)
  assert.equal((await (await fetch(base+'?page=2')).json()).items.length,3)
  await new Promise(resolve=>server.close(resolve));store.close();store=createStore(join(dir,'auth.sqlite'))
  assert.equal(store.communityPosts().total,23)
 }finally{if(server.listening)await new Promise(resolve=>server.close(resolve));store.close();rmSync(dir,{recursive:true,force:true})}
})
