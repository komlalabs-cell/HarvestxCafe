// Instagram bio → anyflip.com/bookcase/hfnaw, brunch May 2026 and main menu
export function seed(){
const groups=[], items=[]
function group(parent,name,rows){
 const id='c'+groups.length
 groups.push({id,parent,name})
 for(const row of rows.split('|')){
 const [label,cost,desc='']=row.split(':')
 items.push({id:'i'+items.length,name:label,price:+cost,desc,group:id,station:parent==='Beverages'?'Coffee':'Kitchen',available:true})
 }
}
const food=(n,r)=>group('Food',n,r), drinks=(n,r)=>group('Beverages',n,r)
food('Brunch',"Morning Hug Oats:380:Overnight oats, linseed, yoghurt, fruit, berries, honey and nuts|The Big Start:480:Eggs, sausage, bacon, tomato, mushrooms, beans and fruit|Egg Royale:380:Sourdough, spinach, bacon, poached egg and hollandaise|Harvest Parfait:380:Granola, Greek yoghurt and seasonal fruit|Chic N’ Cheese Grilled Sandwich:380:Chicken, cheese and onion on sourdough|Mushroom and Spinach Crepe:360:Spinach, mushrooms and tomato sauce|Pesto Chicken Crepe:360:Roast chicken, pepper and basil pesto|Nutella Crepe:320:Chocolate spread, banana and berries|Vietnamese Pho · Chicken:360|Vietnamese Pho · Beef:420|Vietnamese Omelette:380:Ground pork, rice and herbs")
Object.assign(items[0],{photo:'/brunch.jpg',model:'/bowl.glb',cm:18,special:true})
food('Small plates','Corn, Peas & Jalapeño Croquettes:280|Crispy Chicken Wings:350|Chicken Satay:350|Batter Fried Prawn:450|Mushroom Salt and Pepper:350|Chicken Sausage:200|Pork Sausage:220|French Fries:180|Potato Wedges:180|Garlic Bread:180|Crispy Baby Corn Chilli:350|Vietnamese Roll · Veg:320|Vietnamese Roll · Prawn:390|Hot Wings:380|Onion Rings:220|Nachos · Veg:320|Nachos · Chicken:360')
food('Salads & soups','Classic Caesar · Veg:310|Classic Caesar · Chicken:380|Larb Meat Salad · Chicken:350|Larb Meat Salad · Pork:380|Healthy Salad · Veg:280|Healthy Salad · Chicken:360|Spanish Garlic Bread Soup:250|Cream of Chicken Soup:290|Som Tam · Veg:320|Som Tam · Prawn:390')
food('Pasta',['Bolognese · Chicken:490',...['Aglio Olio','Arrabbiata','Carbonara','Pesto','Alfredo','Penne al Funghi'].flatMap((n,i)=>['Veg','Chicken','Bacon','Prawn'].map((v,j)=>[i===2?0:380,460,i===5?0:490,i===0?600:0][j]?n+' · '+v+':'+[380,460,490,600][j]:'').filter(Boolean))].join('|'))
food('Mains','Chicken Stroganoff:440|Grilled Paneer:460|Mushroom Risotto:550|Crumb Fried Fish and Chips:450|Pork Chop with Garlic Mashed Potato:600|Arabic Falafel:390|Pho · Chicken:360|Pho · Beef:420|Mouth Melt Chicken Burger:450|Pork Burger:480|Harvest Café Veg Burger:350|Arabic Grilled Chicken:550')
food('Bowls & noodles','Bibimbap · Veg:380|Bibimbap · Chicken:450|Pad Kra Pao · Chicken:380|Pad Kra Pao · Pork:450|Holy Basil Prawn Rice Bowl:550|Pork Sliced Rice Bowl:490|Three Cup Chicken:460|Pad Thai · Chicken:440|Pad Thai · Prawn:490|Black Bean Rice Noodles · Chicken:440|Black Bean Rice Noodles · Pork:490')
drinks('Hot drinks','Espresso:130|Doppio:190|Americano:150|Cappuccino:190|Latte:190|Mocha:200|French Press:130|V60 Pour Over:130|Hot Chocolate:120|Matcha Latte:280')
drinks('Cold drinks','Iced Americano:190|Iced Latte:210|Iced Mocha:220|Cold Coffee:140|Affogato:180|Iced Matcha Latte:280|Iced Coconut Matcha:300|Oreo Shake:150|Strawberry Shake:150|Mango Shake:150|Harvest Lemon Iced Tea:150|Mango Iced Tea:190|Passionfruit Iced Tea:190|Peach Iced Tea:190|Roselle Iced Tea:190')
drinks('Juices & smoothies','Pineapple Juice:250|Orange Juice:280|Watermelon Juice:250|Lime Soda:150|Lime Water:150|Heart Beet Juice:280|Immunity Juice:280|Tropical Beet Bliss:280|Pine and Beet Burst:280|Vitality Boost:280|D-tox Smoothie:280|Energy Boost:280|Garden Fresh:280|Earthy Healthy:280')
drinks('Mocktails','Virgin Mojito:190|Sunrise:250|Citrus Mint Cooler:250|Apple Blossom Spritz:250|Coco Kiwi Smash:250|Blueberry Breeze:250|Midnight Butterfly Spritz:250|Citrus Elixir:290|Apple Cinnamon Infusion:290|Kiwi Jasmine:290|Hibiscus Rosé Berry:290|Midnight Garden:290')
drinks('Loose leaf tea','Bai Mu Dan|Springtime Bloom|Summer Solstice Muscatel|Darjoolong|Darjeeling Green Tea|Apple Cinnamon Black Tea|Orange Spice Black Tea|Vanilla Spice Chai|Earl Grey|Indian Passion Mango Green Tea|Ginger Spice Green Tea|Midnight Bloom Jasmine|Lemon Ginger Root|African Rose|Holy Tea'.split('|').flatMap(t=>[t+':150:Single serve',t+' · Teapot:300:Serves three']).join('|'))
group('Desserts','Desserts','New York Cheesecake:200:One slice|Chocolate Brownie:150:One slice|Brownie with Vanilla Ice Cream:200')
for(const [idx,tag,cm,desc] of [[64,'burger',18.6,'Chicken burger with a sesame bun. Served with fries and house salad.'],[32,'salad',22.4,'Mixed vegetables and a house dressing.'],[90,'latte',7.8,'Espresso, cold milk and ice.']])Object.assign(items[idx],{photo:'/'+tag+'.jpg',model:'/'+tag+'.glb',cm,desc})
return {items,groups,rev:0,orders:[],ledger:[],subs:[],upi:'',open:false,tax:5,tables:Array.from({length:8},(_,i)=>({id:'t'+(i+1),name:'Table 0'+(i+1),zone:i<6?'Indoor':'Garden'}))}
}

