import http from 'node:http'
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../dist')
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json','.ico':'image/x-icon'}
http.createServer(async(req,res)=>{
  try {
    const url=new URL(req.url??'/','http://127.0.0.1:4178')
    if(url.pathname==='/__opolab_health'){res.writeHead(200,{'Content-Type':'text/plain'});res.end('OpoLab-desktop');return}
    if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);res.end();return}
    const name=decodeURIComponent(url.pathname)
    const file=path.resolve(root,'.'+(name==='/'?'/index.html':name))
    if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return}
    const info=await stat(file)
    if(!info.isFile()){res.writeHead(404);res.end();return}
    res.writeHead(200,{'Content-Type':types[path.extname(file)]??'application/octet-stream',
      'Cache-Control':file.endsWith('sw.js')||file.endsWith('index.html')?'no-cache':'public, max-age=3600'})
    if(req.method==='HEAD')res.end();else createReadStream(file).pipe(res)
  } catch {res.writeHead(404);res.end('Archivo no encontrado')}
}).listen(4178,process.env.OPOLAB_LAN==='1'?'0.0.0.0':'127.0.0.1')
