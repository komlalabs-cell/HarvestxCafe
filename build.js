import fs from 'node:fs'
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
fs.mkdirSync('public/vendor',{recursive:true})
fs.copyFileSync('node_modules/qrcode-generator/dist/qrcode.js','public/vendor/qr.js')
fs.copyFileSync('node_modules/@google/model-viewer/dist/model-viewer.min.js','public/vendor/model.js')
// Illustrative 18 cm bowl. Replace with captured asset after checking portions.
globalThis.FileReader=class {async readAsArrayBuffer(b){this.result=await b.arrayBuffer();this.onloadend?.()}}
const scene=new T.Scene(),material=new Map(),sphere=new T.SphereGeometry(1,14,10)
function mesh(g,c,x=0,y=0,z=0){
 if(!material.has(c))material.set(c,new T.MeshStandardMaterial({color:c,roughness:.68}))
 let m=new T.Mesh(g,material.get(c));m.position.set(x,y,z);scene.add(m);return m
}
const profile=[[0,0],[.05,0],[.055,.005],[.07,.015],[.083,.033],[.09,.054],[.09,.058],[.087,.059],[.085,.056],[.081,.04],[0,.04]]
mesh(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),80),0xfbf6ec)
function fruit(c,x,y,z,a,b,d){let m=mesh(sphere,c,x,y,z);m.scale.set(a,b,d);return m}
fruit(0xe8c79a,0,.048,0,.084,.012,.084)
for(let i=0;i<115;i++){let r=Math.sqrt(i/115)*.075,x=r*Math.cos(i*2.4),z=r*Math.sin(i*2.4);fruit([0x343558,0xc62445,0x93b945,0xf4edda,0x922432,0xb68b49][i%6],x,.061-r*.075,z,.008,.007,.008)}
for(let i=-3;i<=3;i++){let m=mesh(new T.CylinderGeometry(.015,.015,.006,32),0xffdf93,0,.071,i*.018);m.rotation.x=.3;fruit(0xbf8647,0,.0744,i*.018,.003,.0007,.003)}
for(let i=0;i<4;i++)fruit(0x34753c,.027+.012*Math.cos(i*1.57),.072,.04+.012*Math.sin(i*1.57),.013,.002,.006).rotation.y=-i*1.57
fs.writeFileSync('public/bowl.glb',Buffer.from(await new GLTFExporter().parseAsync(scene,{binary:true})))
await import('./models.js')
