// Software renderer for the two static, untransformed meshes in morning-oats-v3.glb.
export async function renderBowl(host,url,hint){
 const raw=await (await fetch(url)).arrayBuffer()
 const len=new DataView(raw).getUint32(12,true)
 const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,20,len)))
 function read(id){
  const a=doc.accessors[id],v=doc.bufferViews[a.bufferView]
  const Type={5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType]
  return new Type(raw,28+len+(v.byteOffset||0)+(a.byteOffset||0),a.count*({SCALAR:1,VEC2:2,VEC3:3}[a.type]))
 }
 const meshes=doc.meshes.map(({primitives:[p]})=>({
  pos:read(p.attributes.POSITION),idx:read(p.indices),normal:read(p.attributes.NORMAL),
  uv:read(p.attributes.TEXCOORD_0),food:doc.materials[p.material].name==='photo'
 }))
 const img=new Image()
 img.src='/oats-3.webp'
 await img.decode()
 if(!host.isConnected)return
 const tex=document.createElement('canvas')
 tex.width=2048;tex.height=1365
 const tc=tex.getContext('2d')
 tc.drawImage(img,0,0)
 const pixels=new Uint32Array(tc.getImageData(0,0,2048,1365).data.buffer)
 const canvas=document.createElement('canvas')
 host.prepend(canvas)
 canvas.tabIndex=0
 canvas.setAttribute('aria-label','Morning Hug Oats · Drag or use arrow keys to rotate')
 const ctx=canvas.getContext('2d')
 const w=canvas.width=800,h=canvas.height=620
 const buffer=ctx.createImageData(w,h),out=new Uint32Array(buffer.data.buffer),depth=new Float32Array(w*h)
 let angle=0,tilt=.89,scale=1,scheduled=false
 function draw(){
  scheduled=false
  if(!host.isConnected)return
  const c=Math.cos(angle),s=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt),f=3630*scale
  function project(x,y,z){
   const a=c*x+s*z,b=c*z-s*x
   return [w/2+a*f,h/2+((.043-y)*ct+b*st)*f,b*ct+y*st]
  }
  out.fill(0);depth.fill(-Infinity)
  for(const {pos,idx,uv,food,normal} of meshes){
   const verts=[]
   for(let j=0;j<pos.length;j+=3){
    const p=project(pos[j],pos[j+1],pos[j+2])
    p.push(2048*uv[j/3*2],1365*uv[j/3*2+1],.8+.18*normal[j+1]-.13*(normal[j]*c+normal[j+2]*s))
    verts.push(p)
   }
   for(let j=0;j<idx.length;j+=3){
    const a=verts[idx[j]],b=verts[idx[j+1]],d=verts[idx[j+2]]
    const bx=b[0]-a[0],by=b[1]-a[1],dx=d[0]-a[0],dy=d[1]-a[1],det=bx*dy-by*dx
    if(Math.abs(det)<.00001)continue
    const x0=Math.max(0,Math.ceil(Math.min(a[0],b[0],d[0]))),x1=Math.min(w-1,Math.max(a[0],b[0],d[0]))
    const y0=Math.max(0,Math.ceil(Math.min(a[1],b[1],d[1]))),y1=Math.min(h-1,Math.max(a[1],b[1],d[1]))
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
     const u=((x-a[0])*dy-(y-a[1])*dx)/det,v=((y-a[1])*bx-(x-a[0])*by)/det,t=1-u-v
     if(u<0||v<0||t<0)continue
     const k=y*w+x,z=t*a[2]+u*b[2]+v*d[2]
     if(z<depth[k])continue
     depth[k]=z
     if(food)out[k]=pixels[Math.floor(t*a[4]+u*b[4]+v*d[4])*2048+Math.floor(t*a[3]+u*b[3]+v*d[3])]
     else{
      const l=t*a[5]+u*b[5]+v*d[5]
      out[k]=0xff000000|(216*l<<16)|(234*l<<8)|(248*l|0)
     }
    }
   }
  }
  ctx.putImageData(buffer,0,0)
  host.querySelectorAll('.oatPin').forEach(el=>{
   const [x,y]=project(...el.dataset.position.split(' ').map(parseFloat))
   el.style.left=x/w*100+'%';el.style.top=y/h*100+'%'
  })
 }
 function update(){
  tilt=Math.max(.26,Math.min(1.57,tilt));scale=Math.max(.8,Math.min(2.8,scale))
  if(!scheduled){scheduled=true;requestAnimationFrame(draw)}
 }
 const contacts=new Map()
 function gap(){const [a,b]=contacts.values();return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);contacts.set(e.pointerId,e)}
 canvas.onpointermove=e=>{
  const prev=contacts.get(e.pointerId)
  if(!prev)return
  const distance=contacts.size===2?gap():0
  contacts.set(e.pointerId,e)
  if(distance)scale*=gap()/distance
  else {angle+=(e.x-prev.x)*.015;tilt+=(e.y-prev.y)*.009}
  update()
 }
 canvas.onpointerup=canvas.onpointercancel=e=>contacts.delete(e.pointerId)
 canvas.onwheel=e=>{e.preventDefault();scale*=Math.exp(-e.deltaY*.002);update()}
 canvas.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
  e.preventDefault()
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')angle+=e.key==='ArrowLeft'?-.4:.4
  else tilt+=e.key==='ArrowUp'?.1:-.1
  update()
 }
 draw()
 hint.textContent='Drag to rotate · Pinch or scroll to zoom · Camera AR needs a compatible phone'
 return {zoom(){scale*=1.35;update()},reset(){angle=0;tilt=.89;scale=1;update()}}
}