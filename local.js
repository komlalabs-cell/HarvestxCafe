import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import {randomBytes} from 'node:crypto'
import api from './api/cafe.js'
if(!process.env.HARVEST_CONFIG){
 if(!fs.existsSync('.local.json'))fs.writeFileSync('.local.json',JSON.stringify(Object.fromEntries(['MANAGER','KITCHEN','COFFEE','WAITER','COUNTER','SECRET'].map(k=>[k,randomBytes(20).toString('hex')])),null,2))
 process.env.HARVEST_CONFIG=fs.readFileSync('.local.json','utf8')
}
http.createServer(async(req,res)=>{
 try{const p=new URL(req.url,'http://localhost').pathname
 if(p==='/api/cafe'){let buf='';for await(const c of req){buf+=c;if(buf.length>600000)throw Error()}req.body=JSON.parse(buf||'{}');return await api(req,res)}
 const file=path.resolve('public',p==='/'?'index.html':'.'+p)
 if(!file.startsWith(path.resolve('public')+path.sep))throw Error()
 const data=fs.readFileSync(file)
 res.setHeader('Content-Type',({js:'text/javascript',html:'text/html',css:'text/css',jpg:'image/jpeg',svg:'image/svg+xml',webmanifest:'application/manifest+json',glb:'model/gltf-binary'})[file.split('.').pop()]||'application/octet-stream')
 res.end(data)}catch{res.writeHead(404).end()}
}).listen(+(process.env.PORT||4317),process.env.HOST||'127.0.0.1',()=>console.log('Harvest ready on port '+(process.env.PORT||4317)))

