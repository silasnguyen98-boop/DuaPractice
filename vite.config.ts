import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'

function pushWorker(request:IncomingMessage,response:ServerResponse,next:()=>void) {
  if(request.url?.split('?')[0]!=='/push-worker')return next()
  response.writeHead(200,{'Content-Type':'application/javascript; charset=utf-8','Cache-Control':'no-cache','Service-Worker-Allowed':'/'})
  response.end(readFileSync(new URL('./public/push-sw.js',import.meta.url)))
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(),{
    name:'local-push-worker',
    configureServer(server){server.middlewares.use(pushWorker)},
    configurePreviewServer(server){server.middlewares.use(pushWorker)},
  }],
  server: { proxy: { '/api': 'http://127.0.0.1:3001' } },
})
