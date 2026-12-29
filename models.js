import * as T from 'three'
import fs from 'node:fs'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const pi=Math.PI,cos=Math.cos,sin=Math.sin
let seed=31
function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
function create(kind){
 const scene=new T.Scene(),tracks=[],mats=new Map()
 function part(geo,color,x=0,y=0,z=0,rough=.65){
 if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color:color==='photo'?0xffffff:color,roughness:rough,side:T.DoubleSide,name:String(color)}))
 const m=new T.Mesh(geo,mats.get(color));m.position.set(x,y,z);scene.add(m);return m
 }
 function move(m,delta){
 m.name='layer'+tracks.length
 const {x,y,z}=m.position
 tracks.push(new T.VectorKeyframeTrack(m.name+'.position',[0,.55,1.7,3.4,4.6,5],[x,y,z,x,y,z,x,y+delta,z,x,y+delta,z,x,y,z,x,y,z]))
 }
 const sph=new T.SphereGeometry(1,16,12)
 function oval(c,x,y,z,a,b,d){let m=part(sph,c,x,y,z,.35);m.scale.set(a,b,d);return m}
 // UV rings sample the illustrated surface twice around a full revolution.
 function rings(rows,c,warp=0,rough=.45){
 let pos=[],uv=[],idx=[],N=128
 for(let j=0;j<rows.length;j++){
 const [r,y,u=.5,v=.5,arc=0]=rows[j]
 for(let k=0;k<=N;k++){
 let a=k/N*2*pi,noise=warp*(.6*sin(a*13+j*.54)+.4*sin(37*a-j*.36)+.35*cos(21*a)),rad=r*(1+noise)
 pos.push(rad*sin(a),y+noise*r*.68,rad*cos(a))
 uv.push(.5+u*sin(a),v+arc*Math.abs(cos(a)))
 let i=pos.length/3-1
 if(k&&j)idx.push(i-N-2,i-N-1,i,i-N-2,i,i-1)
 }}
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals()
 return part(geo,c,0,0,0,rough)
 }
 function vessel(r,h){
 rings([[0,0],[r*.56,0],[r*.67,.002],[r*.84,h*.35],[r*.97,h*.75],[r,h],[r*.994,h+.001],[r*.973,h+.001],[r*.94,h*.78],[r*.79,h*.4],[r*.54,.005],[0,.005]],0xf5ebd8)
 }
 if(kind==='burger'){
 vessel(.093,.012)
 rings([[0,.006],[.054,.006,.27,.77],[.061,.011,.28,.774],[.063,.019,.28,.74],[.062,.026,.25,.71],[0,.026,0,.71]],'photo',.009)
 move(rings([[0,.026],[.062,.026,.29,.663],[.07,.03,.31,.65],[.072,.039,.31,.62],[.072,.047,.31,.59],[.066,.051,.27,.58],[0,.052,0,.58]],'photo',.035),.016)
 const cheese=new T.PlaneGeometry(.119,.119,32,32);cheese.rotateX(-pi/2)
 for(let i=0;i<cheese.attributes.position.count;i++){let p=cheese.attributes.position,r=Math.hypot(p.getX(i),p.getZ(i));p.setY(i,-Math.pow(Math.max(0,r-.059),2)*26+.001*cos(i))}
 cheese.computeVertexNormals()
 const slice=part(cheese,0xffac12,0,.052,0,.3);slice.rotation.y=.36;move(slice,.029)
 move(rings([[0,.053],[.056,.053],[.06,.055],[.059,.061],[.055,.062],[0,.062]],0xdf3315,.015,.28),.042)
 move(rings([[0,.062,0,.425],[.052,.063,.24,.44],[.066,.064,.27,.437],[.072,.067,.31,.425],[.067,.071,.29,.425],[.05,.072,.22,.425],[0,.072,0,.41]],'photo',.06),.055)
 move(rings([[0,.071],[.058,.069],[.063,.072],[.061,.077],[0,.076]],0xffedc3,.015),.068)
 let rows=[[0,.075,0,.345],[.063,.075,.29,.34]]
 for(let j=0;j<=32;j++){let t=j*pi/64;rows.push([.064*cos(t),.076+.045*sin(t),.302*cos(t),.33-.232*sin(t),.035*cos(t)])}
 move(rings(rows,'photo',.003,.36),.081)
 for(let i=0;i<84;i++){let a=rnd()*2*pi,r=Math.sqrt(rnd())*.052
 let m=oval(0xffedbd,sin(a)*r,.121-.045*(1-Math.sqrt(1-(r/.064)**2))+.00045,cos(a)*r,.0018,.00063,.0008);m.rotation.y=rnd()*pi;move(m,.081)}
 }

 if(kind==='bowl'){
 rings([[0,0],[.047,0],[.05,.002],[.062,.009],[.074,.02],[.083,.036],[.089,.051],[.09,.060],[.089,.061],[.086,.061],[.084,.051],[.078,.038],[0,.035]],0xf5ece2,0,.32)
 const pos=[],uv=[],idx=[],N=168
 const berries=[[.363,.2,.052],[.34,.306,.046],[.12,.464,.049],[.302,.59,.048],[.23,.76,.047]]
 const pieces=[[.171,.307],[.186,.371],[.224,.431],[.30,.395],[.791,.303],[.704,.447],[.79,.492],[.665,.562],[.692,.696],[.198,.563],[.768,.215],[.855,.41],[.81,.605]]
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
 const a=i/N*2-1,b=j/N*2-1,x=a*Math.sqrt(1-b*b/2),z=b*Math.sqrt(1-a*a/2),r=x*x+z*z
 const u=.494+x*.426,v=.489+z*.431
 let y=.056-.004*r+.0007*sin(48*x)*cos(57*z)+.00055*rnd()
 for(const [cx,cy,sz] of berries)y+=.014*Math.sqrt(Math.max(0,1-((cx-u)**2+(cy-v)**2)/(sz*sz)))
 for(const [cx,cy] of pieces)y+=.009*Math.exp(-((cx-u)**2+(cy-v)**2)/.002)
 let slices=0
 for(let t=0;t<9;t++){
 const cx=.51-t*.008,cy=.143+t*.083,d=((cx-u)**2+(cy-v)**2)/.01
 if(d<1)slices=Math.max(slices,(.009+.002*(v-cy)/.1)*Math.min(1,(1-d)*8))
 }
 pos.push(x*.0865,y+slices,z*.0865);uv.push(u,v)
 let k=pos.length/3-1;if(i&&j)idx.push(k-N-2,k,k-N-1,k-N-2,k-1,k)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();part(g,'photo',0,0,0,.68)
 }
 if(kind==='salad'){
 vessel(.112,.048)
 const pos=[],uv=[],idx=[],N=140
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
 let a=i/N*2-1,b=j/N*2-1,x=a*Math.sqrt(1-b*b/2),z=b*Math.sqrt(1-a*a/2),r=x*x+z*z
 let y=.067-.024*r+.0025*sin(28*x+sin(14*z))*cos(21*z)+.0015*sin(41*z+10*x)+.0008*rnd()
 pos.push(x*.103,y,z*.103);uv.push(.49+x*.405,.454+z*.316)
 let k=pos.length/3-1;if(i&&j)idx.push(k-N-2,k,k-N-1,k-N-2,k-1,k)
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();part(g,'photo')
 for(let j=0;j<12;j++){
 let a=j*2.4,r=.039+rnd()*.044,x=sin(a)*r,z=cos(a)*r,y=.067-.024*(r/.103)**2
 if(j%3===0){let m=oval(0xc51d0e,x,y,z,.01,.007,.012);move(m,.011)}
 else if(j%3===1){let m=part(new RoundedBoxGeometry(.012,.012,.012,2,.0017),0xe4a446,x,y+.003,z);m.rotation.set(rnd(),a,rnd());move(m,.019)}
 else{let m=part(new T.CylinderGeometry(.016,.016,.006,36),0x548425,x,y,z);m.rotation.z=sin(a)*.48;let cut=part(new T.CylinderGeometry(.014,.014,.0063,36),0xe1ea98,x,y,z);cut.rotation.copy(m.rotation);move(m,.014);move(cut,.014)}
 }
 }
 if(kind==='latte'){
 const rows=[[0,0,0,.88],[.032,0,.16,.87],[.035,.004,.167,.86]]
 for(let i=0;i<=40;i++)rows.push([.035+.004*i/40,.006+.128*i/40,.167+.023*i/40,.83-.64*i/40,.027])
 rows.push([.039,.136,.18,.18],[.037,.137,.17,.17],[.036,.134,.17,.17])
 rings(rows,'photo',0,.16)
 const disk=new T.CircleGeometry(.036,96);disk.rotateX(-pi/2)
 for(let i=0;i<disk.attributes.uv.count;i++){let p=disk.attributes.position;disk.attributes.uv.setXY(i,.5+p.getX(i)*4.8,.143+p.getZ(i)*2.1)}
 part(disk,'photo',0,.133,0,.26)
 for(let i=0;i<4;i++){let a=i*1.57,m=part(new RoundedBoxGeometry(.023,.018,.024,4,.004),0xd7ac82,sin(a)*.019,.129,cos(a)*.019,.1);m.rotation.set(.25,a+.6,.4);m.material.transparent=true;m.material.opacity=.34;move(m,.012+.006*i)}
 for(let i=0;i<135;i++){let a=rnd()*pi*2,y=.013+rnd()*.114,r=.035+.004*y/.134,s=.0003+rnd()*.00065;let m=oval(0xffffff,sin(a)*r,y,cos(a)*r,s,1.35*s,s);m.material.transparent=true;m.material.opacity=.38}
 }
 return {scene,animations:!tracks.length?[]:[new T.AnimationClip('Layers',5,tracks)]}
}
for(const kind of ['burger','salad','latte','bowl']){
 const {scene,animations}=create(kind)
 let glb=Buffer.from(await new GLTFExporter().parseAsync(scene,{binary:true,animations}))
 let len=glb.readUInt32LE(12),doc=JSON.parse(glb.subarray(20,20+len).toString()),bin=glb.subarray(28+len),jpg=fs.readFileSync('public/'+kind+'.jpg')
 doc.images=[{mimeType:'image/jpeg',bufferView:doc.bufferViews.length}];doc.bufferViews.push({buffer:0,byteOffset:bin.length,byteLength:jpg.length})
 doc.textures=[{source:0}];doc.materials.find(m=>m.name==='photo').pbrMetallicRoughness.baseColorTexture={index:0}
 const pad=(b,c=0)=>Buffer.concat([b,Buffer.alloc((4-b.length%4)%4,c)])
 bin=pad(Buffer.concat([bin,jpg]));doc.buffers[0].byteLength=bin.length
 let json=pad(Buffer.from(JSON.stringify(doc)),32),header=Buffer.from(glb.subarray(0,20)),chunk=Buffer.from(glb.subarray(20+len,28+len))
 header.writeUInt32LE(28+json.length+bin.length,8);header.writeUInt32LE(json.length,12);chunk.writeUInt32LE(bin.length,0)
 fs.writeFileSync('public/'+kind+'.glb',Buffer.concat([header,json,chunk,bin]))
}


