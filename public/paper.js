const root=document.querySelector('main'),printBtn=document.querySelector('button')
function add(parent,tag,value,cls){
 const node=document.createElement(tag)
 if(cls)node.className=cls
 if(value)node.textContent=value
 parent.append(node)
 return node
}
function code(parent,url){
 const link=add(parent,'a','','code')
 link.href=url
 const qr=qrcode(0,'M');qr.addData(url);qr.make()
 link.innerHTML=qr.createSvgTag(6,24)
 add(link,'small','3D / AR')
}
async function printMenu(){
 const res=await fetch('/api/cafe',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})
 if(!res.ok)throw Error()
 const data=await res.json()
 root.replaceChildren()
 let col,page,number=0
 function next(){
 if(!page||page.children.length===2){
 const sheet=add(root,'section')
 const head=add(sheet,'header')
 add(head,'h1','harvest')
 add(head,'p','CAFE X KITCHEN　 /　 IMPHAL')
 add(head,'div','Scan a dish code with your phone camera to see it in 3D. Tap “View on your table” on supported phones.')
 page=add(sheet,'div','','columns')
 const foot=add(sheet,'footer')
 add(foot,'span','Prices in ₹ · '+data.tax+'% tax extra · Tell us about allergies before ordering.')
 add(foot,'span','HARVEST　 /　 '+String(++number).padStart(2,'0'))
 }
 col=add(page,'div','','col')
 }
 next()
 for(const group of data.groups){
 const list=data.items.filter(i=>i.group===group.id&&i.available)
 if(!list.length)continue
 let heading
 for(const [index,i] of list.entries()){
 const row=document.createElement('article')
 const info=add(row,'div')
 add(info,'strong',i.name)
 if(i.desc)add(info,'p',i.desc)
 add(row,'b','₹'+i.price)
 if(i.model)code(row,location.origin+'/?dish='+i.id)
 if(!index)heading=add(col,'h2',group.name)
 col.append(row)
 if(col.scrollHeight>col.clientHeight+1){
 row.remove();if(!index)heading.remove()
 next();heading=add(col,'h2',group.name+(index?' · continued':''));col.append(row)
 }
 }
 }
 printBtn.disabled=false;printBtn.onclick=()=>print()
}
printMenu().catch(()=>root.textContent='Menu unavailable. Reconnect and reload before printing.')
