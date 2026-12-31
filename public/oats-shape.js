// The coordinates below refer to the overhead photograph in pixels.
// Map the food up to the inner edge of the 18 cm ceramic bowl.
const toppings=[
 // centres, radii, angle, height in mm, edge profile
 ...[[1100,445],[1000,451],[918,477],[850,534],[796,600],[735,676]].map(([x,y],i)=>[x,y,92,95,0,12+i*.55,.21]),
 ...[[1270,607],[1255,698],[1196,802]].map(([x,y],i)=>[x,y,116,121,0,10+i*2,.21]),
 [1082,596,77,115,.38,17,.52],[900,723,83,106,-.36,16,.5],[910,863,79,104,.76,20,.52],
 ...[[1019,807],[1125,847],[1053,949],[1173,931]].map(([x,y],i)=>[x,y,67,65,[.35,.62,-.31,-.54][i],18,.22,4]),
 [1162,535,38,80,-.62,23,.54],[1241,586,72,36,.43,23,.52],
 ...[[1218,452],[962,615],[1022,702],[783,825],[958,984]].map(([x,y])=>[x,y,55,54,0,21,.52]),
 ...[[719,446],[767,930],[1341,874],[1100,1038],[1321,462],[1189,659]].map(([x,y])=>[x,y,50,23,x*.01,3,.32])
].map(([x,y,w,h,a,z,p,n=2])=>({x,y,w,h,c:Math.cos(a),s:Math.sin(a),z,p,n}))
export function point(u,v){
 const x=(u-1024)/494,z=(v-684)/452,r=x*x+z*z
 let height=0
 for(const t of toppings){
  const a=u-t.x,b=v-t.y
  if(Math.abs(a)>165||Math.abs(b)>165)continue
  const d=((a*t.c+b*t.s)/t.w)**t.n+((b*t.c-a*t.s)/t.h)**t.n
  if(d<1)height=Math.max(height,t.z*(1-d)**t.p)
 }
 const grain=.38*Math.sin(u*.088)*Math.cos(v*.105)+.23*Math.sin(u*.18+v*.08)
 return [x*.084,(50.8-2*r+5.6*Math.max(0,1-r*1.35)**2+height*.32+grain*Math.max(0,1-height/4))*.001,z*.084]
}
