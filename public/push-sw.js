// Push only: no fetch handler, offline caching or interception of application requests.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('push',event=>{
  let data={}
  try{data=event.data?.json()??{}}catch{}
  if(typeof data!=='object'||data===null)data={}
  let target=self.location.origin+'/?push=notifications'
  try{const url=new URL(typeof data.url==='string'?data.url:target,self.location.origin);if(url.origin===self.location.origin)target=url.href}catch{}
  event.waitUntil(self.registration.showNotification(String(data.title||'DuaEdu').slice(0,160),{
    body:String(data.body||'Bạn có thông báo mới trên DuaEdu.').slice(0,200),
    icon:'/images/push/icon-192.png',badge:'/images/push/icon-192.png',
    tag:String(data.tag||'duaedu'),data:{url:target},
  }))
})
self.addEventListener('notificationclick',event=>{
  event.notification.close()
  event.waitUntil((async()=>{
    let target=new URL('/?push=notifications',self.location.origin)
    try{const url=new URL(event.notification.data?.url,self.location.origin);if(url.origin===self.location.origin)target=url}catch{}
    const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true})
    const existing=windows.find(client=>new URL(client.url).origin===self.location.origin)
    if(existing){await existing.navigate(target.href);return existing.focus()}
    return self.clients.openWindow(target.href)
  })())
})
