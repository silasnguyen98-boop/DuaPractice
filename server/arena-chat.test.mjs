import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createArenaChat} from './arena-chat.mjs'
const alice={id:'alice',name:'Alice'},bob={id:'bob',name:'Bob'}
test('chat is isolated per room and instance, expires and keeps only fifty messages',()=>{
 const chat=createArenaChat()
 for(let i=0;i<55;i++)chat.send('sql',alice,`Tin ${i}`,i*2000)
 const messages=chat.read('sql',bob.id,110000)
 assert.equal(messages.length,50);assert.equal(messages[0].text,'Tin 5')
 assert.equal(messages[0].isYou,false);assert.equal('userId' in messages[0],false)
 assert.equal(chat.read('sql',alice.id,110000)[0].isYou,true)
 assert.deepEqual(chat.read('python',alice.id,110000),[])
 assert.deepEqual(createArenaChat().read('sql',alice.id,110000),[])
 assert.deepEqual(chat.read('sql',alice.id,110000+30*60000),[])
})
test('chat validates text and limits send rate across rooms',()=>{
 const chat=createArenaChat()
 for(const value of [null,{},'', '   ','a'.repeat(501)])assert.throws(()=>chat.send('sql',alice,value,0),{status:400})
 assert.equal(chat.send('sql',alice,' hello ',0)[0].text,'hello')
 assert.throws(()=>chat.send('python',alice,'spam',1999),{status:429})
 assert.equal(chat.send('sql',bob,'reply',1000).length,2)
 assert.equal(chat.send('sql',alice,'ok',2000).length,3)
})
