const base=location.origin
function qr(url){const q=qrcode(0,'M');q.addData(url);q.make();return q.createSvgTag(5,20)}
const dishes=[['burger','Mouth Melt Chicken Burger','Lift the bun and explore the layers.',64],['salad','Healthy Salad','See what adds crunch to the greens.',32],['latte','Iced Latte','Follow the milk, espresso and ice.',90]]
document.querySelector('section').innerHTML=dishes.map(([pic,name,text,id],idx)=>{const url=base+'/?dish=i'+id;return '<a href="'+url+'"><img src="/'+pic+'.jpg" alt=""><div><small>0'+(idx+1)+'　 /　 SCAN TO EXPLORE</small><h2>'+name+'</h2>'+text+'</div>'+qr(url)+'</a>'}).join('')
const full=document.querySelector('#all');full.href=base+'/';full.innerHTML=qr(full.href)
document.querySelector('button').onclick=()=>print()
