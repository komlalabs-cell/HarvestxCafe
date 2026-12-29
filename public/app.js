import {guides,tour,explain,control,guestbook} from './tour.js'
function uuid(){if(crypto.randomUUID)return crypto.randomUUID();let b=crypto.getRandomValues(new Uint8Array(16));return Array.from(b,n=>n.toString(16).padStart(2,'0')).join('').replace(/^(.{8})(.{4})(.{4})(.{4})/,'$1-$2-$3-$4-')}
const $=s=>document.querySelector(s),main=$('main'),dlg=$('dialog'),q=new URLSearchParams(location.search),staff=q.has('staff'),key=localStorage.harvestKey ||=uuid()
let data, page=staff?'LightPOS':q.has('track')?'Track':'Home',mode=q.get('table')||'Pickup',group='c0',bag=[],id=uuid(),active='',period='Day',date=ist(Date.now()),busy=false,seq=0,offset=0,timer
const E=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const money=n=>'₹'+Number(n).toLocaleString('en-IN',{maximumFractionDigits:2,minimumFractionDigits:Number.isInteger(n)?0:2})
const btn=(label,action,k='',cl='')=>'<button class="'+cl+'" data-a="'+action+'" data-k="'+E(k)+'">'+label+'</button>'
const logo='<a href="/" class="brand" aria-label="Harvest Cafe x Kitchen"><svg width="46" height="52" viewBox="20 15 60 68"><path d="M28 78V42A22 22 0 0 1 72 42V78M39 78V40M61 78V40M39 60H61" fill="none" stroke="currentColor" stroke-width="3"/></svg><strong>harvest</strong><b>CAFE X KITCHEN</b></a>'
const find=k=>data.items.find(i=>i.id===k)
const table=()=>data.tables.find(t=>t.id===mode)
const line=(a,b)=>'<div class="row">'+a+b+'</div>'
const opts=(arr,v)=>arr.map(([k,n])=>'<option value="'+E(k)+'" '+(v===k?'selected':'')+'>'+E(n)+'</option>').join('')
const field=(label,name,value='',type='text',attr='')=>'<label>'+label+'<input type="'+type+'" name="'+name+'" value="'+E(value)+'" '+attr+'></label>'
const pick=(label,n,arr,v)=>'<label>'+label+'<select name="'+n+'">'+opts(arr,v)+'</select></label>'
const submit=t=>'<button type="submit" class="wide">'+t+'</button>'
function ist(t){return new Date(t+19800000).toISOString().slice(0,10)}
function toast(s){clearTimeout(timer);$('aside').textContent=s;$('aside').hidden=false;timer=setTimeout(()=>$('aside').hidden=true,4200)}
function modal(html){dlg.innerHTML=btn('×','close','','close')+html;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
function qr(url){let x=qrcode(0,'M');x.addData(url);x.make();return '<div class="qr">'+x.createSvgTag(5,20)+'</div>'}
const dishURL=i=>location.origin+'/?dish='+i.id
async function api(action='read',body={}){
 const res=await fetch('/api/cafe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,key,staff,...body})})
 const d=await res.json()
 if(!res.ok)throw Error(d.error||'Could not connect')
 return d
}
async function refresh(force=false){
 const n=++seq
 try{
 let d=await api()
 if(n!==seq)return
 $('#offline').hidden=true
 offset=d.now-Date.now()
 if(!staff)localStorage.harvestMenu=JSON.stringify({...d,orders:[]})
 const old=data;data=d
 if(!old){
 if(staff&&['KITCHEN','COFFEE','WAITER'].includes(d.role))page={KITCHEN:'Kitchen',COFFEE:'Coffee',WAITER:'Waiter'}[d.role]
 if(q.has('table')&&!table()){mode='Pickup';toast('Table unavailable. Please rescan.')}
 }
 if(old&&!force&&JSON.stringify(old.orders)!==JSON.stringify(d.orders)){
 const changed=d.orders.find(o=>JSON.stringify(o)!==JSON.stringify(old.orders.find(x=>x.id===o.id)))
 if(changed){toast('#'+changed.num+' · '+Object.entries(changed.jobs).map(([s,j])=>s+' '+j.state).join(' · '));navigator.vibrate?.(160)}
 }
 if(force||!old||old.rev!==d.rev||old.role!==d.role||JSON.stringify([old.orders,old.ledger])!==JSON.stringify([d.orders,d.ledger])) render()
 if(!old&&find(q.get('dish')))dish(q.get('dish'),true)
 }catch(e){$('#offline').hidden=false;if(!data&&!staff&&localStorage.harvestMenu){data=JSON.parse(localStorage.harvestMenu);data.open=false;render()}else if(!data)main.innerHTML='<div class="center">Unable to load. '+btn('Retry','refresh')+'</div>';console.error(e)}
}
async function act(action,payload,done){
 if(busy)return
 busy=true;seq++
 try{await api(action,payload);dlg.close();done?.();await refresh(true);toast('Saved · '+action)}finally{busy=false}
}
function menu(){
 const parents=[...new Set(data.groups.map(g=>g.parent))],cur=data.groups.find(g=>g.id===group)||data.groups[0]
 return '<section class="paper" id="menu"><h2>❧　The Menu　☙</h2><div class="how">Tap 3D / AR or scan a dish code with your phone camera. <a href="/menu.html">Print menu</a></div><div class="tabs">'+parents.map(p=>btn(E(p),'group',data.groups.find(g=>g.parent===p).id,p===cur.parent?'on':'plain')).join('')+'</div><div class="tabs sub">'+data.groups.filter(g=>g.parent===cur.parent).map(g=>btn(E(g.name),'group',g.id,cur.id===g.id?'on':'plain')).join('')+'</div><div class="dishes">'+data.items.filter(i=>i.group===cur.id).map(i=>'<article>'+btn('<span>'+E(i.name)+'</span><em></em>'+money(i.price)+'<small>'+E(i.desc)+'</small>','dish',i.id,'dish')+(i.model?'<div class=scan>'+btn('3D / AR','ar',i.id,'mini')+btn(qr(dishURL(i))+'<small>Scan to view</small>','itemqr',i.id,'code')+'</div>':'')+(i.available?btn('+','add',i.id,'plus'):'<small>Sold out</small>')+'</article>').join('')+'</div><p class="fine">Prices in INR · '+data.tax+'% tax extra · Please tell us about allergies before ordering.</p></section>'
}
const album=[
 ['/brunch.jpg','Garden brunch'],
 ['/garden.jpg','The garden veranda'],
 ['/brunch.jpg','Latte art']
]
function thumbnails(){
 return album.map(([src,title],i)=>btn('<img src="'+src+'" alt="'+title+'">','photo',i,'thumb')).join('')
}
function openPhoto(index){
 modal('<div class="album"><div class="frame"><img draggable="false" alt=""></div><div class="browse"><button class="plain" type="button">Previous</button><span aria-live="polite"></span><button class="plain" type="button">Next</button></div></div>')
 dlg.querySelector('.close').setAttribute('aria-label','Close photo')
 const frame=dlg.querySelector('.frame'),img=frame.firstChild
 const [prev,next]=dlg.querySelectorAll('.browse button')
 function show(delta){
  index=(index+delta+album.length)%album.length
  const [src,title]=album[index]
  frame.classList.toggle('detail',index===2)
  img.src=src
  img.alt=title
  dlg.querySelector('.browse span').textContent=(index+1)+' / '+album.length
 }
 show(0)
 prev.onclick=()=>show(-1)
 next.onclick=()=>show(1)
 const keys=e=>{
  if(e.key==='ArrowLeft')show(-1)
  if(e.key==='ArrowRight')show(1)
 }
 dlg.addEventListener('keydown',keys)
 dlg.addEventListener('close',()=>dlg.removeEventListener('keydown',keys),{once:true})
 let start
 frame.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null}
 frame.ontouchend=e=>{
  if(!start)return
  const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY
  start=null
  if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.4)show(dx<0?1:-1)
 }
}
function showcase(){return '<section class="gallery"><h2>Explore in 3D</h2><div class="showcase">'+Object.keys(guides).map(find).filter(i=>i?.model).map(i=>btn('<img src="'+E(i.photo)+'" alt=""><span>'+E(i.name)+'<small>View in 3D & AR</small></span>','ar',i.id,'sample')).join('')+'</div></section>'}
function home(){
 let i=data.items.find(x=>x.special&&x.available),t=table()
 return (t?'<div class="compact">'+logo+'<p>'+E(t.name)+' · '+E(t.zone)+'</p></div>':'<section class="hero"><div>'+logo+'<p>IMPHAL · MANIPUR</p><a class="button" href="#menu">View menu</a>'+btn('Order for pickup or delivery','remote','','plain')+'</div><section class="scene"><img src="/garden.jpg" alt="Harvest’s garden in Imphal">'+(data.hero?'<video muted autoplay loop playsinline poster="/garden.jpg" src="'+E(data.hero)+'" controls></video>':'')+'</section></section>')+
 (i?'<section class="special"><i>Today’s special</i><img src="'+E(i.photo||'/brunch.jpg')+'" alt="">'+btn(E(i.name)+'　 '+money(i.price),'dish',i.id,'plain')+(i.model?btn('◇　View in AR','ar',i.id,'outline'):'')+'</section>':'')+
 menu()+showcase()+'<section class="gallery"><h2>Gallery</h2><div class="photos">'+thumbnails()+'</div><h2>Events in the garden</h2><p>'+E(data.event||'Find the latest gatherings and dates on Harvest’s social pages.')+'</p><div class="social"><a href="https://www.instagram.com/harvestcafeimphal/" target="_blank" rel="noopener"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="6"/><circle cx="12" cy="12" r="4.6"/><circle cx="18" cy="6" r="1.2" fill="currentColor" stroke="none"/></svg>Instagram</a><a href="https://www.facebook.com/harvestcafeimphal/" target="_blank" rel="noopener"><svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M23 12a11 11 0 1 0-12.8 10.85v-7.7H7.4V12h2.8V9.6c0-2.75 1.65-4.3 4.16-4.3 1.21 0 2.47.22 2.47.22v2.7h-1.4c-1.37 0-1.81.85-1.81 1.72V12h3.09l-.5 3.15h-2.59v7.72A11 11 0 0 0 23 12Z"/></svg>Facebook</a></div><h2>About Harvest</h2><p>A garden café and kitchen in Imphal. Take a seat on the lawn, share a plate and stay for another coffee.</p><div class="resources"><a href="https://maps.google.com/?q=Harvest+Cafe+x+Kitchen+Ghari+Imphal">Get directions</a><a href="/menu.html">Printed menu</a><a href="https://anyflip.com/bookcase/hfnaw">Original menu</a><a href="https://www.facebook.com/harvestcafeimphal/events/">Facebook events</a></div>'+guestbook+'<p class="fine">Harvest · v1.2.2 '+(!data.open?'· Preview · Online orders paused':'')+'</p></section>'+
 (data.orders.length?btn('Track orders','page','Track','track'):'')
}
function dish(k,ar=false,order=false){
 let i=find(k)
 const demo=guides[k]&&i.model==='/'+guides[k].tag+'.glb'
 if(ar&&i.model)return viewer(i,demo)
 if(demo&&!order){
 modal('<div class="tourhead"><small>HARVEST　 /　 IMPHAL</small><h3>'+E(i.name)+' · '+money(i.price)+'</h3></div>'+tour(k)+btn('View in 3D & AR','ar',k,'wide')+(i.available?btn('Order options','customize',k,'wide light'):'Sold out'))
 explain(k,0,!matchMedia('(prefers-reduced-motion: reduce)').matches);return
 }
 modal((i.photo?'<img class="cover" src="'+E(i.photo)+'" alt="">':'')+
 '<h2>'+E(i.name)+'</h2><p>'+E(i.desc)+'</p>'+(!ar&&i.model?btn('◇ View on your table','ar',k,'light wide'):'')+'<form id="dish" data-id="'+k+'">'+field('Kitchen note','note','','text','maxlength="150"')+field('Quantity','qty',1,'number','min="1" max="50" required')+(i.available?submit('Add to order　'+money(i.price)):'Sold out')+'</form>')
}
function add(k,qty=1,note=''){
 let i=find(k),l=bag.find(x=>x.id===k&&x.note===note)
 if(l)l.qty=Math.min(50,l.qty+qty);else bag.push({id:k,price:i.price,qty,note})
 dlg.close();render();toast(i.name+' added')
}
function cart(){
 const subtotal=bag.reduce((s,l)=>s+l.price*l.qty,0),tax=Math.round(subtotal*data.tax)/100
 modal('<h2>Your order</h2><form id="cart">'+(table()?'<h3>'+E(table().name)+'</h3>':pick('Service','mode',(staff?['Counter','Pickup','Takeaway','Delivery']:['Pickup','Takeaway','Delivery']).map(x=>[x,x]),mode)+field('Name, phone and delivery address if applicable','contact','','text',staff?'':'required minlength="5"'))+
 bag.map((l,n)=>line('<div>'+E(find(l.id)?.name)+'<small>'+E(l.note)+'</small></div>','<div>'+btn('−','minus',n,'mini')+' '+l.qty+' '+btn('+','more',n,'mini')+' '+money(l.price*l.qty)+'</div>')).join('')+
 line('Tax '+data.tax+'%',money(tax))+line('<b>Total</b>',money(subtotal+tax))+
 (staff||data.open?submit(staff?'Send to stations':'Place order'):'<p>Online orders paused. Please order at the counter.</p>')+'</form>')
}
function left(until){let n=Math.ceil((until-Date.now()-offset)/1000);return n>0?Math.floor(n/60)+':'+String(n%60).padStart(2,'0'):'Due now'}
function ticket(o,only){
 const cash=['MANAGER','COUNTER'].includes(data.role),floor=cash||data.role==='WAITER'
 return '<div class="card ticket"><small>#'+o.num+' · '+new Date(o.time).toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})+'</small><h3>'+E(o.label)+'</h3>'+E(o.contact)+
 Object.entries(o.jobs).filter(([s])=>!only||s===only).map(([s,j])=>{
 let k=o.id+'|'+s+'|'+j.state
 return '<section><b>'+s+' · '+j.state+'</b> '+(j.until?'<strong data-until="'+j.until+'">'+left(j.until)+'</strong>':'')+
 o.lines.filter(l=>l.station===s).map(l=>'<p>'+l.qty+' × '+E(l.name)+(l.note?'<small>↳ '+E(l.note)+'</small>':'')+'</p>').join('')+
 (o.cancel?'':only&&['Preparing','New'].includes(j.state)?[5,10,15,20].map(m=>btn(m+'m','job',k+'|'+m,'light')).join('')+btn('Ready','job',k+'|Ready'):floor&&j.state==='Ready'?btn('Mark served','job',k+'|Served'):'')+'</section>'
 }).join('')+(only?'':line('<b>'+money(o.total)+'</b>',o.cancel?'Cancelled':o.paid?'Paid · '+o.method:btn('Bill / Pay','bill',o.id))+(cash&&!o.paid&&!o.cancel?btn('Cancel ticket','cancel',o.id,'plain'):''))+'</div>'
}
function bill(o){
 let url=data.upi?'upi://pay?'+new URLSearchParams({pa:data.upi,pn:'Harvest Cafe',am:o.total.toFixed(2),cu:'INR',tn:'Harvest '+o.num}):''
 modal('<h2>Bill #'+o.num+'</h2>'+o.lines.map(l=>line(l.qty+' × '+E(l.name),money(l.qty*l.price))).join('')+line('Tax',money(o.total-o.subtotal))+line('Total',money(o.total))+(url?qr(url)+'<a class="button" href="'+E(url)+'">Open UPI app</a>':'Pay at counter')+(['MANAGER','COUNTER'].includes(data.role)?'<p>Confirm receipt before recording payment.</p>'+['Cash','UPI','Card'].map(m=>btn(m,'pay',o.id+'|'+m)).join(''):'')+btn('Print receipt','print','','plain'))
}
function stations(){
 const orders=data.orders.filter(o=>!o.closed)
 if(['Kitchen','Coffee'].includes(page))return '<div class="board">'+['New','Preparing','Ready'].map(st=>{
 const list=orders.filter(o=>o.jobs[page]?.state===st).reverse()
 return '<div><h2>'+st+' · '+list.length+'</h2>'+list.map(o=>ticket(o,page)).join('')+'</div>'}).join('')+'</div>'
 if(page==='Waiter')return '<h2>Service · '+orders.length+' open</h2><div class="grid">'+orders.map(o=>ticket(o)).join('')+'</div>'
 const count=k=>orders.filter(o=>o.mode===k)
 return '<div class="pos"><div><section class="map">'+[...new Set(data.tables.map(t=>t.zone))].map(z=>'<div><h2>'+E(z)+'</h2><div class="tables">'+data.tables.filter(t=>t.zone===z).map(t=>btn(E(t.name)+'<small>'+(count(t.id).length?count(t.id).length+' open':'Available')+'</small>','table',t.id,(count(t.id).length?'occupied ':'')+(mode===t.id?'chosen':''))).join('')+'</div></div>').join('')+'</section><div class="tabs">'+['Counter','Pickup','Takeaway','Delivery'].map(x=>btn(x,'table',x,mode===x?'':'light')).join('')+'</div>'+menu()+'</div><div><h2>'+E(table()?.name||mode)+'</h2>'+btn('View bag ('+bag.length+')','cart','','wide')+count(mode).map(o=>ticket(o)).join('')+'<h3>Other open tickets</h3>'+orders.filter(o=>o.mode!==mode).map(o=>ticket(o)).join('')+'</div></div>'
}
function report(){
 const start=Date.parse(date),week=start-((new Date(start).getUTCDay()+6)%7)*86400000
 function within(t){let d=ist(t);return period==='Week'?Date.parse(d)>=week&&Date.parse(d)<week+604800000:d.slice(0,{Day:10,Month:7,Year:4}[period])===date.slice(0,{Day:10,Month:7,Year:4}[period])}
 const paid=data.orders.filter(o=>o.paid&&within(o.paid)),ledger=data.ledger.filter(l=>within(l.time)),rank=new Map()
 let sales=0,cost=0,other=0
 for(const o of paid){sales+=o.total;for(const l of o.lines){let r=rank.get(l.id)||{name:l.name,qty:0,sum:0};r.qty+=l.qty;r.sum+=l.price*l.qty;rank.set(l.id,r)}}
 for(const l of ledger)if(l.kind==='Expense')cost+=l.amount;else other+=l.amount
 const sorted=[...rank.values()].sort((a,b)=>b.qty-a.qty)
 return '<h2>Sales & expenses</h2><div class="tabs">'+['Day','Week','Month','Year'].map(p=>btn(p,'period',p,p===period?'':'light')).join('')+'<input aria-label="Reporting date" type="date" id="date" value="'+date+'"></div><p>Imphal time · Monday to Sunday · Paid orders only</p><div class="grid">'+[['Sales incl. tax',sales],['Other income',other],['Expenses',cost],['Net cash flow',sales+other-cost]].map(([n,x])=>'<div class="card">'+n+'<h2>'+money(x)+'</h2></div>').join('')+'</div><div class="grid"><div class="card"><h3>Best sellers · before tax</h3>'+ (sorted.map(r=>line(E(r.name),'× '+r.qty+'　'+money(r.sum))).join('')||'No sales yet')+'</div><div class="card"><h3>New entry · today</h3><form id="ledger">'+pick('Type','kind',[['Expense','Expense'],['Income','Other income']])+field('Description','name','','text','required')+field('Amount ₹','amount','','number','required min=".01" step=".01"')+submit('Record entry')+'</form>'+ledger.map(l=>line(ist(l.time)+' '+E(l.name),l.kind+' '+money(l.amount))).join('')+'</div><div class="card"><h3>Transactions · '+paid.length+'</h3>'+paid.map(o=>'<details><summary>#'+o.num+' · '+ist(o.paid)+' · '+o.method+' '+money(o.total)+'</summary>'+o.lines.map(l=>line(E(l.name),'× '+l.qty)).join('')+'</details>').join('')+'</div></div>'
}
const checkbox=(label,n,v)=>'<label><input type="checkbox" name="'+n+'" '+(v?'checked':'')+'> '+label+'</label>'
function builder(){
 return '<h2>Menu builder</h2>'+btn('+ Category / subcategory','category')+btn('+ Dish','edit')+data.groups.map(g=>'<section class="card">'+line('<h3>'+E(g.parent)+' / '+E(g.name)+'</h3>',btn('Rename','category',g.id,'light'))+data.items.filter(i=>i.group===g.id).map(i=>line('<span>'+E(i.name)+' · '+money(i.price)+(i.available?'':' · Hidden from ordering')+'</span>','<div>'+(i.model?btn('AR QR','itemqr',i.id,'light')+btn('Preview','ar',i.id,'light'):'')+btn('Edit','edit',i.id)+'</div>')).join('')+'</section>').join('')
}
function editor(k){
 const i=find(k)||{available:true}
 modal('<h2>Dish & AR</h2><form id="edit" data-id="'+k+'">'+field('Dish name','name',i.name,'text','required')+field('Price ₹','price',i.price,'number','required min=".01" step=".01"')+pick('Menu section','group',data.groups.map(g=>[g.id,g.parent+' / '+g.name]),i.group)+pick('Station','station',[['Kitchen','Kitchen'],['Coffee','Coffee']],i.station)+field('Ingredients and allergens','desc',i.desc)+field('Photo URL','photo',i.photo)+checkbox('Available','available',i.available)+checkbox('Today’s special','special',i.special)+'<h3>3D & AR</h3><p>Supply a GLB in metres at the actual serving size. Leave blank to hide AR. Verify on a phone before printing QR codes.</p>'+field('GLB model URL','model',i.model)+field('Optional iOS USDZ URL','ios',i.ios)+field('Serving width in cm','cm',i.cm||18,'number','min="1" step=".1"')+submit('Save dish')+'</form>')
}
function settings(){
 return '<a href="/menu.html">Print full menu with QR codes</a>　<a href="/pitch.html">AR cards</a><h2>Service settings</h2><form id="settings" class="card">'+field('Hero video · direct HTTPS MP4 or WebM','hero',data.hero,'url')+field('Events announcement','event',data.event,'text','maxlength=250')+field('Merchant UPI ID · leave blank for counter only','upi',data.upi)+field('Tax %','tax',data.tax,'number','min="0" max="100" step=".01"')+checkbox('Accept public orders after confirming prices and tax','open',data.open)+submit('Save settings')+'</form><h2>Tables & QR</h2>'+btn('+ Table','tableedit')+'<div class="grid">'+data.tables.map(t=>'<div class="card center"><h3>'+E(t.name+' · '+t.zone)+'</h3>'+qr(location.origin+'/?table='+t.id)+btn('Print QR','tableqr',t.id)+btn('Edit','tableedit',t.id,'light')+'</div>').join('')+'</div>'
}
function render(){
 const r=data.role
 let views=r==='MANAGER'?['LightPOS','Kitchen','Coffee','Waiter','Sales','Menu','Settings']:r==='COUNTER'?['LightPOS','Kitchen','Coffee','Waiter']:r==='WAITER'?['Waiter','LightPOS']:r==='COFFEE'?['Coffee']:['Kitchen']
 if(staff&&!r){main.innerHTML='<form class="card login center" id="login">'+logo+'<h2>Staff access</h2>'+pick('Role','role',['Manager','Counter','Kitchen','Coffee','Waiter'].map(x=>[x.toUpperCase(),x]))+field('Access key','password','','password','required')+submit('Sign in')+'<p>Harvest · v1.2.2</p></form>';return}
 if(staff&&!views.includes(page))page=views[0]
 const bar=staff?'<nav><a href="/">harvest</a>'+views.map(v=>btn(v,'page',v,v===page?'':'plain')).join('')+btn('Alerts','alerts','','light')+btn('Sign out','out','','plain')+'<small>v1.2.2</small></nav>':''
 main.innerHTML=bar+(staff?'<div class="workspace">'+(page==='Sales'?report():page==='Menu'?builder():page==='Settings'?settings():stations())+'</div>':page==='Track'?'<div class="workspace">'+btn('Back to menu','page','Home','plain')+'<h2>Your orders</h2>'+btn('Enable notifications','alerts')+'<div class="grid">'+(data.orders.map(o=>ticket(o)).join('')||'No recent orders on this device.')+'</div></div>':home())+
 (bag.length&&['LightPOS','Home'].includes(page)?btn('View order · '+money(bag.reduce((s,l)=>s+l.qty*l.price,0)),'cart','','floating'):'')
}
async function alerts(){
 if(!data.pub||!window.PushManager||!window.Notification)return toast('Keep this screen open for live updates. Push unavailable here.')
 if(await Notification.requestPermission()!=='granted')return toast('Notifications disabled')
 const reg=await navigator.serviceWorker.ready
 const sub=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:data.pub})
 await act('subscribe',{sub})
}
function config(changes){
 const {items,groups,tables,rev}=data
 return act('config',{items,groups,tables,rev,...changes})
}
function save(list,k,obj){return k?list.map(i=>i.id===k?{...i,...obj}:i):[...list,{...obj,id:uuid()}]}
document.addEventListener('submit',async e=>{
 e.preventDefault()
 const f=e.target,v=Object.fromEntries(new FormData(f)),k=f.dataset.id
 try{
 switch(f.id){
 case 'login':await act('login',v,()=>{page=({KITCHEN:'Kitchen',COFFEE:'Coffee',WAITER:'Waiter'})[v.role]||'LightPOS'});break
 case 'dish':add(k,+v.qty,v.note);break
 case 'cart':await act('order',{mode:v.mode||mode,id,lines:bag,contact:v.contact,tax:data.tax},()=>{bag=[];id=uuid();mode=v.mode||mode;if(!staff)page='Track'});break
 case 'ledger':await act('ledger',{...v,amount:+v.amount},()=>{date=ist(Date.now())});break
 case 'settings':await act('config',{rev:data.rev,open:!!v.open,tax:+v.tax,upi:v.upi,hero:v.hero,event:v.event});break
 case 'edit':await config({items:save(v.special?data.items.map(i=>({...i,special:false})):data.items,k,{...v,price:+v.price,cm:+v.cm,available:!!v.available,special:!!v.special})});break
 case 'category':{
 const old=data.groups.find(g=>g.id===k)
 const groups=old&&v.all?data.groups.map(g=>g.parent===old.parent?{...g,parent:v.parent}:g):data.groups
 await config({groups:save(groups,k,v)});break}
 case 'tableedit':await config({tables:save(data.tables,k,v)});break
 }
 }catch(err){if(dlg.open){dlg.querySelector('.err')?.remove();dlg.insertAdjacentHTML('afterbegin','<p class="err">'+E(err.message)+'</p>');dlg.scrollTop=0}else toast(err.message)}
})
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-a]');if(!el)return
 e.preventDefault()
 const {a,k}=el.dataset,[oid,s,from,to]=k.split('|'),o=data?.orders.find(x=>x.id===oid),t=data?.tables.find(x=>x.id===k),g=data?.groups.find(x=>x.id===k)
 try{
 switch(a){
 case 'refresh':return refresh(true)
 case 'photo':return openPhoto(Number(k))
 case 'close':return dlg.close()
 case 'page':page=k;render();scrollTo(0,0);break
 case 'remote':mode='Pickup';$('#menu').scrollIntoView();toast('Choose pickup or delivery at checkout');break
 case 'table':if(bag.length&&mode!==k&&!confirm('Move this bag to the new selection?'))return;mode=k;render();break
 case 'group':group=k;$('#menu').outerHTML=menu();break
 case 'dish':dish(k);break
 case 'step':case 'pause':control(k);break
 case 'animate':{let m=$('model-viewer');m.currentTime=0;m.play({repetitions:1});break}
 case 'ar':dish(k,true);break
 case 'customize':dish(k,false,true);break
 case 'add':add(k);break
 case 'cart':if(bag.length)cart();else toast('Select a dish first');break
 case 'more':case 'minus':{
 const f=$('#cart'),contact=f.contact?.value
 if(f.mode)mode=f.mode.value
 bag[k].qty=Math.min(50,bag[k].qty+(a==='more'?1:-1));bag=bag.filter(l=>l.qty);render();if(!bag.length)dlg.close();else{cart();if(contact)$('#cart').contact.value=contact}break}
 case 'alerts':await alerts();break
 case 'bill':bill(o);break
 case 'pay':if(confirm('Received '+money(o.total)+' by '+s+'?'))await act('pay',{id:oid,method:s});break
 case 'cancel':{let reason=prompt('Reason for cancellation');if(reason)await act('cancel',{id:oid,reason});break}
 case 'job':await act('job',{id:oid,station:s,from,state:+to?'Preparing':to,minutes:+to||0});break
 case 'out':if(navigator.serviceWorker?.controller&&window.PushManager){let sub=await (await navigator.serviceWorker.ready).pushManager.getSubscription();await sub?.unsubscribe()}await act('logout',{},()=>{bag=[]});location.reload();break
 case 'period':period=k;render();break
 case 'edit':editor(k);break
 case 'category':modal('<h2>Menu section</h2><form id="category" data-id="'+k+'">'+field('Category','parent',g?.parent,'text','required')+field('Subcategory','name',g?.name,'text','required')+(g?checkbox('Rename category across all its sections','all',true):'')+submit('Save')+'</form>');break
 case 'tableedit':modal('<h2>Table</h2><form id="tableedit" data-id="'+k+'">'+field('Table name','name',t?.name,'text','required')+field('Area','zone',t?.zone,'text','required')+submit('Save')+'</form>');break
 case 'tableqr':case 'itemqr':{const url=t?location.origin+'/?table='+k:dishURL(find(k));modal('<div class="center">'+logo+'<h2>'+E(t?.name||find(k).name)+'</h2>'+qr(url)+'<p>Scan to '+(t?'order':'view dish')+'</p><a href="'+url+'">'+url+'</a></div>'+btn('Print QR','print','','wide'));break}
 case 'print':window.print();break
 }
 }catch(err){toast(err.message)}
})
document.onchange=e=>{if(e.target.id==='date'&&e.target.value){date=e.target.value;render()}}
setInterval(()=>document.querySelectorAll('[data-until]').forEach(el=>el.textContent=left(+el.dataset.until)),1000)
setInterval(()=>{if(!busy&&!document.hidden&&(staff&&data?.role||page==='Track'||data?.orders.some(o=>!o.closed))&&!['Menu','Settings'].includes(page)&&!$('form:focus-within'))refresh()},5000)
document.onvisibilitychange=()=>{if(!document.hidden&&!busy)refresh()}
navigator.serviceWorker?.register('/sw.js').catch(()=>console.warn('Offline access unavailable'))
refresh(true)


function viewer(i,demo){
 const k=i.id
 const src=dishURL(i)
 const thumb=i.photo||'/logo.jpg'
 modal('<section class="viewer"><small>HARVEST　 /　 3D MENU</small><h3>'+E(i.name)+' · '+money(i.price)+'</h3>'+
 '<model-viewer camera-controls touch-action="pan-y" camera-orbit="0deg '+(k==='i32'||k==='i0'?37:70)+'deg auto" exposure=".89" loading="eager" ar ar-modes="webxr scene-viewer quick-look" ar-scale="fixed" shadow-intensity="1" src="'+E(i.model)+'" '+(i.ios?'ios-src="'+E(i.ios)+'"':'')+' poster="'+E(thumb)+'" alt="'+E(i.name)+'"><button slot="ar-button">View on your table</button></model-viewer>'+
 '<div class="hint" role="status">Loading 3D…</div><div class="transfer"><a href="'+src+'" aria-label="Open dish link">'+qr(src)+'</a><div><b>Scan with your phone</b><br>On a supported phone, tap “View on your table”, allow camera access and aim at a clear surface.</div></div>'+
 '<div class="actions">'+(demo?btn('Ingredient guide','dish',k,'light'):'')+btn('Play layers','animate','','light play')+btn('View menu','close','','plain')+'</div><small>Approx. '+i.cm+' cm · '+(demo?'Illustrative model':'Serving preview')+'</small></section>')
 const m=dlg.querySelector('model-viewer'),hint=dlg.querySelector('.hint'),play=dlg.querySelector('.play')
 play.hidden=true
 const fail=()=>{hint.textContent='3D unavailable. Open in Safari or Chrome on a supported phone.';const image=new Image();image.src=thumb;image.className='cover';image.alt=i.name;m.replaceWith(image)}
 m.addEventListener('error',fail)
 m.addEventListener('load',()=>{
 play.hidden=!m.availableAnimations?.length
 if(!m.canActivateAR)m.closest('.viewer').querySelector('.transfer div').innerHTML='<b>Scan with a compatible phone</b><br>On this device, explore the dish in 3D. For camera AR, try Safari on iPhone or Chrome on an AR-enabled Android phone.'
 hint.textContent='Drag to rotate · Pinch to zoom'+(m.canActivateAR?'':' · Camera AR requires a supported phone.')
 })
 m.addEventListener('ar-status',e=>{if(e.detail.status==='failed')hint.textContent='Camera AR unavailable. You can still rotate the 3D view.'})
 import('/vendor/model.js').catch(fail)
}


