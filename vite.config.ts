import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createHash } from 'node:crypto'

// The build lists its own hashed assets so an installed app works offline after its first load.
function offlineApp(): Plugin {
  return {
    name: 'opolab-offline',
    apply: 'build',
    generateBundle(_, bundle) {
      const lawsDir=resolve('public/study-laws')
      const lawFiles=readdirSync(lawsDir).filter(n=>n.endsWith('.json')).sort()
      const manualsDir=resolve('public/study-manuals')
      const manualFiles=readdirSync(manualsDir).filter(n=>n.endsWith('.pdf')).sort()
      const lawHash=createHash('sha256')
      lawFiles.forEach(n=>lawHash.update(readFileSync(resolve(lawsDir,n))))
      manualFiles.forEach(n=>lawHash.update(readFileSync(resolve(manualsDir,n))))
      const assets = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png',
        ...lawFiles.map(n=>'./study-laws/'+n),
        ...manualFiles.map(n=>'./study-manuals/'+n),
        ...Object.keys(bundle).map(name => './' + name)]
      const version = Object.keys(bundle).filter(n => n.endsWith('.js')).join('|')+lawHash.digest('hex').slice(0,12)
      this.emitFile({ type: 'asset', fileName: 'sw.js', source:
        'const CACHE=' + JSON.stringify('opolab-' + version) + ';const FILES=' + JSON.stringify(assets) + ';' +
        "self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));" +
        "self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('opolab-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));" +
        "self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request).then(r=>r||(e.request.mode==='navigate'?caches.match('./index.html'):Response.error()))))});"
      })
    }
  }
}
export default defineConfig({ base: './', plugins: [react(), offlineApp()] })
