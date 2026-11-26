import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import {relative} from 'node:path'
let publicAnswerModules:Record<string,string>|undefined
function publicAnswerModule(id:string){
 const path=relative(process.cwd(),id.split('?')[0])
 if(!path.startsWith('src/'))return null
 publicAnswerModules??=JSON.parse(readFileSync(new URL('./server/public-answer-modules.json',import.meta.url),'utf8')) as Record<string,string>
 return publicAnswerModules[path]??null
}

function pushWorker(request:IncomingMessage,response:ServerResponse,next:()=>void) {
  if(request.url?.split('?')[0]!=='/push-worker')return next()
  response.writeHead(200,{'Content-Type':'application/javascript; charset=utf-8','Cache-Control':'no-cache','Service-Worker-Allowed':'/'})
  response.end(readFileSync(new URL('./public/push-sw.js',import.meta.url)))
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [{
    name:'private-lesson-solutions',enforce:'pre',
    load(id){
      return id.split('?')[0].endsWith('.ts')?publicAnswerModule(id):null
    },
  },{name:'private-json-solutions',enforce:'post',transform(_code,id){return id.split('?')[0].endsWith('.json')?publicAnswerModule(id):null}},react(),{
    name:'local-push-worker',
    configureServer(server){server.middlewares.use(pushWorker)},
    configurePreviewServer(server){server.middlewares.use(pushWorker)},
  }],
  server: { proxy: { '/api': 'http://127.0.0.1:3001' } },
})
