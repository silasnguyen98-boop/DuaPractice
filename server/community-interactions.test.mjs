import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
test('likes, replies and mentions validate permissions, counts and cascading deletion',async()=>{
 const store=createStore(':memory:')
 const a=store.signIn({sub:'heart-a',email:'a@test.local',name:'An Nguyễn',email_verified:true},60000)
 const b=store.signIn({sub:'heart-b',email:'b@test.local',name:'Bình Trần',email_verified:true},60000)
 const admin=store.signIn({sub:'heart-admin',email:'admin@test.local',name:'Admin',email_verified:true},60000);store.setRole(admin.user.email,'admin')
 const id=store.createCommunityPost(a.user.id,'Bài đăng')
 const origin='http://localhost:5173',server=createAuthServer({store,origin,provider:{},advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base=`http://127.0.0.1:${server.address().port}/api/community`
 const headers=token=>({Cookie:`datalab_session=${token}`,Origin:origin,'Content-Type':'application/json'})
 const send=(path,method,body,token=b.sessionToken,extra={})=>fetch(base+path,{method,headers:{...headers(token),...extra},body:JSON.stringify(body)})
 try{
  assert.equal((await send(`/posts/${id}/likes`,'PUT',{liked:true},'')).status,401)
  assert.equal((await send(`/posts/${id}/likes`,'PUT',{liked:true},b.sessionToken,{Origin:'https://evil.test'})).status,403)
  assert.equal((await send(`/posts/${id}/likes`,'PUT',{liked:'yes'})).status,400)
  for(let i=0;i<2;i++)assert.equal((await (await send(`/posts/${id}/likes`,'PUT',{liked:true})).json()).likeCount,1)
  const own=await (await fetch(base+'/posts',{headers:headers(b.sessionToken)})).json();assert.equal(own.items[0].liked,true)
  const publicList=await (await fetch(base+'/posts')).json();assert.equal(publicList.items[0].liked,false);assert.equal(publicList.items[0].likeCount,1)
  assert.equal((await (await send(`/posts/${id}/likes`,'PUT',{liked:false})).json()).likeCount,0)
  assert.equal((await fetch(base+'/mentions?q=An')).status,401)
  const names=await (await fetch(base+'/mentions?q=An',{headers:headers(b.sessionToken)})).json();assert.ok(names.users.some(u=>u.name==='An Nguyễn'));assert.equal('email' in names.users[0],false)
  assert.equal((await send(`/posts/${id}/comments`,'POST',{content:' '})).status,400)
  const created=await send(`/posts/${id}/comments`,'POST',{content:'@An Nguyễn giúp mình với nhé!',mentions:[a.user.id,'missing',admin.user.id]});assert.equal(created.status,201)
  const commentId=(await created.json()).id
  assert.equal((await send(`/posts/${id}/comments`,'POST',{content:'spam'})).status,429)
  const comments=await (await fetch(base+`/posts/${id}/comments`)).json();assert.equal(comments.total,1);assert.deepEqual(comments.items[0].mentions,[{id:a.user.id,name:'An Nguyễn'}]);assert.equal(store.communityPosts().items[0].commentCount,1)
  assert.equal((await send(`/posts/${id}/comments`,'DELETE',{id:commentId},a.sessionToken)).status,404)
  assert.equal((await send(`/posts/${id}/comments`,'DELETE',{id:commentId})).status,200)
  const another=store.createCommunityComment(id,a.user.id,'Bình luận khác',[])
  assert.equal((await send(`/posts/${id}/comments`,'DELETE',{id:another},admin.sessionToken)).status,200)
  const post=await send('/posts','POST',{content:'@Bình Trần cùng học SQL',mentions:[b.user.id]},admin.sessionToken);assert.equal(post.status,201)
  assert.deepEqual(store.communityPosts().items.find(p=>p.authorId===admin.user.id).mentions,[{id:b.user.id,name:'Bình Trần'}])
  store.db.prepare('UPDATE community_comments SET created_at=0').run()
  store.createCommunityComment(id,b.user.id,'Còn lại',[]);store.setCommunityLike(id,b.user.id,true)
  store.deleteCommunityPost(id,a.user)
  assert.equal(store.db.prepare('SELECT COUNT(*) AS n FROM community_comments WHERE post_id=?').get(id).n,0)
  assert.equal(store.db.prepare('SELECT COUNT(*) AS n FROM community_likes WHERE post_id=?').get(id).n,0)
  assert.equal((await fetch(base+`/posts/${id}/comments`)).status,404)
 }finally{await new Promise(resolve=>server.close(resolve));store.close()}
})
