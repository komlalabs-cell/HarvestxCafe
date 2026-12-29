export const guides={
 i0:{tag:'bowl',time:'5–8',steps:[
 ['Banana','Thin banana slices add soft sweetness.',50,42],
 ['Kiwi','A bright, tart contrast to the creamy oats.',22,42],
 ['Blueberries','Juicy berries and a drizzle of honey.',30,59],
 ['Oats','Rolled oats soften overnight in yoghurt.',67,31]]},
 i64:{tag:'burger',time:'12–15',steps:[
 ['Sesame bun','A soft centre with a lightly toasted surface.',50,18],
 ['Lettuce','Ruffled leaves add a cool crunch.',29,42],
 ['Tomato & cheese','A juicy layer above the warm cheese.',63,52],
 ['Chicken','A crisp golden coating around the chicken.',43,64]]},
 i32:{tag:'salad',time:'6–8',steps:[
 ['Leafy greens','The base is light, ruffled and crisp.',45,41],
 ['Tomato','A juicy bite against the crunchy greens.',57,46],
 ['Cucumber','Cool, thin slices keep the salad fresh.',76,53],
 ['Croutons','Toasted pieces add a dry, savoury crunch.',48,58]]},
 i90:{tag:'latte',time:'4–5',steps:[
 ['Cold milk','A smooth, creamy base.',53,75],
 ['Espresso','Coffee swirls through the cold milk.',46,42],
 ['Ice','Large cubes keep the drink chilled.',50,15]]}
}
export function tour(k){
 const g=guides[k]
 return '<div class="visual"><img src="/'+g.tag+'.jpg" alt="Illustrative serving"><svg viewBox="0 0 100 100"><defs><marker id="arrow" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0 0L5 2.5L0 5Z" fill="#fff"/></marker></defs><path class="leader" marker-end="url(#arrow)"/></svg><span></span></div><div class="steps">'+g.steps.map((_,i)=>'<button type="button" data-a="step" data-k="'+i+'">'+(i+1)+'</button>').join('')+'<button data-a="pause" type="button" class="plain">Pause</button></div><div class="annotation"></div><small>Illustrative serving · Sample prep '+g.time+' min<br>Check ingredients and allergens with staff.</small>'
}
let interval,step=0,current
export function explain(k,start=0,play=true){
 clearInterval(interval)
 current=k;step=start
 const show=()=>{
 const box=document.querySelector('dialog[open] .visual')
 if(!box)return clearInterval(interval)
 const [title,body,x,y]=guides[k].steps[step],right=x<49,dx=right?74:24,dy=y<32?y+19:y-18
 const label=box.querySelector('span'),arrow=box.querySelector('.leader')
 label.textContent=title;label.style.left=dx+'%';label.style.top=dy+'%'
 arrow.setAttribute('d','M'+dx+' '+dy+' V'+(y+dy)/2+' L'+x+' '+y)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)arrow.animate([{strokeDasharray:'0 140'},{strokeDasharray:'140 140'}],{duration:1200,easing:'ease-out'})
 document.querySelector('.annotation').textContent=body
 document.querySelectorAll('.steps button[data-a=step]').forEach((b,j)=>b.className=j===step?'':'light')
 document.querySelector('[data-a=pause]').textContent=play?'Pause':'Play'
 }
 show()
 if(play)interval=setInterval(()=>{step=(step+1)%guides[k].steps.length;show()},3700)
}
export function control(n){explain(current,n===''?step:Number(n),n===''&&document.querySelector('[data-a=pause]').textContent==='Play')}
export const guestbook='<h2>Guest book</h2><div class="voices"><p>One diner kept coming back to the salad and appreciated the attentive service.<small>November 2024</small></p><p>A weekend visitor highlighted the surroundings, drinks and food.<small>March 2025</small></p><p>The aglio olio stood out for a guest who had tried it at several Italian restaurants.<small>May 2025</small></p></div><small>Selected Google review summaries via <a href="https://wanderlog.com/place/details/13726865">Wanderlog</a> · <a href="https://www.google.com/maps/search/?api=1&query=Harvest+Cafe+Imphal&query_place_id=ChIJRfm7Y0YnSTcRpOwKP6MbsnY">Read more on Google Maps ↗</a></small>'

