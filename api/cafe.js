import {randomUUID, createHmac, timingSafeEqual} from 'node:crypto'
import fs from 'node:fs'
import {seed} from '../lib/menu.js'
const file='harvest-v1.json',local=process.env.HARVEST_TEST==='yes'?'.local-demo.json':'.local-state.json',cloud=!!process.env.VERCEL
const fail=(msg='Access denied',code=403)=>{throw Object.assign(Error(msg),{status:code})}
const check=(x,msg='Check the submitted details')=>{if(!x)fail(msg,400)}
const str=(s,max=100)=>{check(typeof s==='string'&&s.length<=max);return s.trim()}
const amount=n=>{check(Number.isFinite(n)&&n>0&&n<=1e7);return Math.round(n*100)/100}
const equal=(a,b)=>typeof a==='string'&&!!b&&Buffer.byteLength(a)===Buffer.byteLength(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b))
const media=s=>{if(!s)return '';check(/^\/(burger|latte|salad|bowl)\.(jpg|glb)$/.test(s)||['/bowl.glb','/brunch.jpg','/garden.jpg'].includes(s)||/^https:\/\/[^\s"<>]+$/.test(s));return str(s,1500)}
async function read(){
 if(!cloud)return {data:fs.existsSync(local)?JSON.parse(fs.readFileSync(local)):seed()}
 const {get}=await import('@vercel/blob')
 const r=await get(file,{access:'private',useCache:false})
 if(!r)return {data:seed()}
 if(!r.blob.etag)fail('Storage version unavailable',503)
 return {data:await new Response(r.stream).json(),etag:r.blob.etag}
}
async function write(data,etag){
 if(!cloud){fs.writeFileSync(local+'.tmp',JSON.stringify(data));fs.renameSync(local+'.tmp',local);return}
 const {put}=await import('@vercel/blob')
 try{await put(file,JSON.stringify(data),{access:'private',contentType:'application/json',addRandomSuffix:false,...(etag?{ifMatch:etag,allowOverwrite:true}:{allowOverwrite:false})})}
 catch(e){if(/precondition|already exists|etag/i.test(e.name+e.message))fail('Updated elsewhere. Refresh and retry.',409);throw e}
}
const limits=new Map()
async function notify(d,o,c,message){
 if(!c.PUB)return
 const push=(await import('web-push')).default
 const recipients=d.subs.filter(s=>s.until>Date.now()&&(s.owner===o.owner||s.staff))
 await Promise.allSettled(recipients.map(s=>push.sendNotification(s.sub,JSON.stringify({message:'#'+o.num+' · '+message,url:s.staff?'/?staff':'/?track'}),{timeout:3000,TTL:300,vapidDetails:{subject:'https://harvestxcafe.vercel.app',publicKey:c.PUB,privateKey:c.PRIV}})))
}
export default async function api(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('Content-Type','application/json')
 const send=x=>res.end(JSON.stringify(x))
 try{
 const c=JSON.parse(process.env.HARVEST_CONFIG||'{}'),now=Date.now(),b=req.body||{},a=b.action||'read'
 if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json')||req.headers['sec-fetch-site']==='cross-site')fail()
 check(JSON.stringify(b).length<300000)
 const sign=v=>createHmac('sha256',c.SECRET).update(v).digest('base64url')
 const cookie=(req.headers.cookie||'').split('; ').find(v=>v.startsWith('harvest='))?.slice(8)||''
 const [who,expires,sig]=cookie.split('.')
 const role=b.staff&&c.SECRET&&+expires>now&&equal(sig,sign(who+'.'+expires))?who:''
 const manager=role==='MANAGER',cash=manager||role==='COUNTER',floor=cash||role==='WAITER'
 const owner=c.SECRET&&typeof b.key==='string'&&/^[a-f0-9-]{36}$/.test(b.key)?sign(b.key):null
 if(a!=='read'){
 if(!c.SECRET)fail('Staff configuration pending',503)
 const id=(req.headers['x-real-ip']||req.socket?.remoteAddress)+':'+a
 let rate=limits.get(id);if(!rate||rate.until<now)rate={count:0,until:now+60000}
 if(++rate.count>(a==='login'?12:role?180:15))fail('Please wait a minute',429)
 if(limits.size>10000)limits.clear();limits.set(id,rate)
 }
 if(a==='login'||a==='logout'){
 let token=''
 if(a==='login'){
 if(!['MANAGER','COUNTER','KITCHEN','COFFEE','WAITER'].includes(b.role)||!equal(b.password,c[b.role]))fail('Incorrect role or access key')
 token=b.role+'.'+(now+43200000);token+='.'+sign(token)
 }
 res.setHeader('Set-Cookie','harvest='+token+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+(token?43200:0)+(cloud?'; Secure':''))
 return send({ok:true})
 }
 const {data:d,etag}=await read()
 if(a==='read'){
 const orders=d.orders.filter(o=>role?manager||!o.closed:o.owner===owner&&owner&&now-o.time<86400000).map(({owner,contact,...o})=>({...o,...(floor?{contact}:{})}))
 return send({role,orders,hero:d.hero,event:d.event,items:d.items,groups:d.groups,rev:d.rev,tables:d.tables,open:d.open&&!!c.SECRET,tax:d.tax,upi:d.upi,pub:c.PUB,ledger:manager?d.ledger:[],now})
 }
 let o=d.orders.find(x=>x.id===b.id),message=''
 if(a==='order'){
 check(owner&&Array.isArray(b.lines)&&b.lines.length&&b.lines.length<=60)
 check(floor||d.open,'Ordering is currently paused')
 check(typeof b.id==='string'&&/^[a-f0-9-]{36}$/.test(b.id))
 if(o&&o.owner===owner)return send({ok:true})
 check(!o)
 const table=d.tables.find(t=>t.id===b.mode)
 check(table||['Pickup','Delivery','Takeaway'].includes(b.mode)||floor&&b.mode==='Counter')
 const contact=str(b.contact||'',350)
 if(!table&&!floor)check(contact.length>=5,'Please add your name and phone number')
 const lines=b.lines.map(l=>{
 const item=d.items.find(i=>i.id===l.id&&i.available)
 check(item&&item.price===l.price,'Menu changed. Please review your bag.')
 check(Number.isInteger(l.qty)&&l.qty>0&&l.qty<=50)
 const {name,id,price,station}=item
 return {name,id,price,station,qty:l.qty,note:str(l.note||'',150)}
 })
 const subtotal=amount(lines.reduce((s,l)=>s+l.price*l.qty,0))
 check(b.tax===d.tax,'Tax changed. Review your bill.')
 o={id:b.id,num:d.orders.length+101,time:now,owner,mode:b.mode,label:table?table.name+' · '+table.zone:b.mode,contact,lines,subtotal,total:amount(subtotal*(1+d.tax/100)),jobs:Object.fromEntries(lines.map(l=>[l.station,{state:'New'}]))}
 d.orders.unshift(o);message='Order received'
 }else if(a==='subscribe'){
 check(owner&&c.PUB)
 const sub=b.sub,u=new URL(str(sub.endpoint,2500))
 check(u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&/^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/.test(u.hostname))
 check(str(sub.keys.auth,150)&&str(sub.keys.p256dh,200))
 d.subs=d.subs.filter(s=>s.until>now&&s.sub.endpoint!==sub.endpoint).slice(-299)
 d.subs.push({sub:{endpoint:u.href,keys:{auth:sub.keys.auth,p256dh:sub.keys.p256dh}},owner,staff:!!role,until:now+(role?43200000:86400000)})
 }else if(a==='config'&&manager){
 check(d.rev===b.rev,'Menu changed on another screen. Reload first.')
 if(b.items){
 check(Array.isArray(b.items)&&Array.isArray(b.groups)&&Array.isArray(b.tables))
 for(const list of [b.items,b.groups,b.tables]){
 check(list.length&&new Set(list.map(x=>x.id)).size===list.length)
 for(const x of list)check(/^[a-z0-9-]{1,50}$/i.test(str(x.id))&&str(x.name))
 }
 d.groups=b.groups.map(({id,name,parent})=>({id,name,parent:str(parent)}))
 d.tables=b.tables.map(({id,name,zone})=>({id,name,zone:str(zone)}))
 d.items=b.items.map(i=>{
 check(d.groups.some(g=>g.id===i.group)&&['Kitchen','Coffee'].includes(i.station))
 return {id:i.id,name:i.name,price:amount(i.price),desc:str(i.desc||'',450),group:i.group,station:i.station,available:!!i.available,special:!!i.special,photo:media(i.photo),model:media(i.model),ios:media(i.ios),cm:amount(i.cm||18)}
 })
 }else{
 check(!b.upi||/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/.test(b.upi))
 check(Number.isFinite(b.tax)&&b.tax>=0&&b.tax<=100)
 if(b.hero!==undefined){check(!b.hero||/^https:\/\//.test(b.hero));d.hero=media(b.hero)}
 if(b.event!==undefined)d.event=str(b.event,250)
 d.tax=b.tax;d.upi=str(b.upi);d.open=!!b.open
 }
 d.rev++
 }else if(a==='ledger'&&manager){
 check(['Income','Expense'].includes(b.kind)&&str(b.name))
 d.ledger.unshift({name:b.name,kind:b.kind,time:now,amount:amount(b.amount)})
 }else if(role&&o&&!o.closed){
 if(a==='job'&&['Coffee','Kitchen'].includes(b.station)){
 const job=o.jobs[b.station]
 check(job&&job.state===b.from,'Ticket changed. Refresh first.')
 if(b.state==='Served'&&floor&&job.state==='Ready')job.state='Served'
 else if((cash||role===b.station.toUpperCase())&&['New','Preparing'].includes(job.state)){
 check(['Ready','Preparing'].includes(b.state))
 check(b.state==='Ready'||Number.isInteger(b.minutes)&&b.minutes>0&&b.minutes<=180)
 job.state=b.state;job.until=b.state==='Ready'?0:now+b.minutes*60000
 }else fail()
 message=b.station+' · '+job.state+(job.until?' · '+b.minutes+' min':'')
 }else if(a==='pay'&&cash&&!o.paid&&['Cash','UPI','Card'].includes(b.method)){o.paid=now;o.method=b.method;message='Payment recorded'}
 else if(a==='cancel'&&cash&&!o.paid&&str(b.reason)){o.cancel=b.reason;message='Cancelled'}
 else fail()
 o.closed=!!o.cancel||!!o.paid&&Object.values(o.jobs).every(j=>j.state==='Served')
 }else fail()
 await write(d,etag)
 if(message&&d.subs.length)await notify(d,o,c,message).catch(()=>{})
 send({ok:true})
 }catch(e){if(!e.status)console.error(e.name,e.code);res.statusCode=e.status||503;send({error:e.status?e.message:'Service unavailable. Please retry.'})}
}


