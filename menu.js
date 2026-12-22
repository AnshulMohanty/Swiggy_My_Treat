'use strict';
// Public venue & rating snapshots. Every package price, included item and cost is a modelling input.
const dineoutBase='https://www.swiggy.com/restaurants/bangalore/';
const foodBase='https://www.swiggy.com/city/bangalore/';
const areas={bengaluru:['Koramangala','Bengaluru'],indiranagar:['Indiranagar','Bengaluru'],church:['Church Street','Bengaluru']};
const outlets=[
 ['Truffles','bengaluru',4.5,'50K',900,'Burgers • American','koramangala/truffles-223','truffles-koramangala-rest223',[
   ['Tandoori Paneer Burger',200,4.7,'1.4K+',0],['All American Veg Burger',220,4.4,'13.3K+',0],['Tandoori Chicken Burger',240,4.6,'9.1K+',0]]],
 ['Meghana Foods','bengaluru',4.3,'21K',700,'Andhra • Biryani','koramangala/meghana-foods-229','meghana-foods-koramangala-rest229',[
   ['Aloo Dum Biryani',305,4.4,'2.3K+',1],['Paneer Biryani',340,4.5,'16.8K+',1],['Chicken Boneless Biryani',350,4.5,'21.6K+',1]]],
 ['Pizza 4P’s','indiranagar',4.8,'11K',1000,'Italian • Pizza','indiranagar/pizza-4p-s-875312','',[
   ['Margherita',315],['Four cheese pizza',360],['Chicken & basil pizza',395]]],
 ['Leon’s Burgers & Wings','bengaluru',4.5,'5K',600,'Burgers • Fast food','koramangala/leon-s-burgers-and-wings-65797','leons-burgers-and-wings-leon-grill-koramangala-rest65797',[
   ['Veggie Supreme Burger',180,4.4,'819',0],['Falafel Doner Wrap',245,4.5,'963',5],['Chicken Fillet Burger',260,4.1,'5.5K+',3]]],
 ['DYU Art Cafe','bengaluru',4.4,'20K',1200,'Café • Continental','koramangala/dyu-art-cafe-390972','',[
   ['Grilled cheese toastie',230,null,'',8],['Penne Alfredo',285,null,'',7],['Chicken panini',315,null,'',8]]],
 ['California Burrito','indiranagar',4.2,'3K',450,'Mexican • Rice bowls','indiranagar/california-burrito-10823','california-burrito-indiranagar-rest10823',[
   ['Crispy Mushroom Rice Bowl (Regular)',290,4.4,'1.5K+',5],['Barbeque Paneer Rice Bowl (Regular)',300,4.5,'1.0K+',5],['Crispy Peri Peri Chicken Rice Bowl (Regular)',310,4.5,'2.0K+',5]]],
 ['Toit','indiranagar',4.5,'61K',1800,'Continental • Italian','indiranagar/toit-263261','',[
   ['Spinach lasagne',415],['Mushroom penne',440,null,'',7],['Chicken lasagne',465]]],
 ['The Pizza Bakery','indiranagar',4.3,'6K',1500,'Italian • Pasta','indiranagar/the-pizza-bakery-indiranagar-686844','',[
   ['Pesto pasta',320],['Margherita',340,null,'',2],['Chicken Alfredo',365]]],
 ['Matteo Coffea','church',4.3,'6K',800,'Café • Sandwiches','church-street/matteo-coffea-25730','',[
   ['Cheese panini',235],['Pesto melt',260],['Chicken club sandwich',280]]]
].map(([name,area,rating,votes,forTwo,cuisine,path,food,items],id)=>({
  id,name,area,rating,votes,forTwo,cuisine,url:dineoutBase+path+'/dineout'+([2,8].includes(id)?'/menu':''),
  food:food?foodBase+food:'',cake:520,extra:90,
  dishes:items.map(([name,price,rating=null,votes='',photo=id],i)=>({
    name,price,rating,votes,photo:id<3?9+id*3+i:[ [10,5,3],[8,7,8],[21,25,26],[6,7,6],[19,15,7],[8,8,8] ][id-3][i],veg:i!==2,cost:id===0?[75,85,95][i]:Math.round(price*.39)
  })),
  // Only same-outlet rated components can pass the strict filter.
  scores:id===0?{cake:4.7,drink:4.7,side:4.7,extra:4.5}:{}
}));

const bundles=[
  {key:'party',name:'Party spread',drink:true,side:true,fee:120},
  {key:'cool',name:'Mains & coolers',drink:true,side:false,fee:100},
  {key:'share',name:'Mains & a side',drink:false,side:true,fee:100},
  {key:'simple',name:'Just mains',drink:false,side:false,fee:80}
];
// No coupon amounts on products. These are assumed list prices, negotiated fee increments and COGS.
const tableExtras=[
  ['fries','Classic fries',130,10,35,'One plate'],
  ['garlic','Garlic bread',155,11,48,'Four slices'],
  ['brownies','Brownie bites',190,15,65,'Six pieces'],
  ['lime','Mint lime soda',120,8,25,'Two glasses'],
  ['dips','Dip trio',75,6,15,'Three dips'],
  ['paneer','Paneer tikka',275,18,92,'Six pieces']
].map(([key,name,list,fee,cost,portion],i)=>({key,name,list,fee,cost,portion,photo:i+3}));
const bounded=(n,a,b)=>Math.max(a,Math.min(n,b));
const roundOffer=value=>5*Math.floor(value/5);
// Illustrative counts of area orders in comparable windows. These values are never attributed to Swiggy.
const demandSamples={ecity:[[30,40],[51,45]],bengaluru:[[30,40],[51,45]],indiranagar:[[51,50],[65,54]],church:[[22,26],[40,36]]};
function pricingInputs(area,late=false){
  const [recent,normal]=demandSamples[area][late?1:0];
  return {recent,normal,account:0,benchmark:350,rain:null,weatherSource:'None',origin:'Demo'};
}
function offerSignal(area,inputs=pricingInputs(area),mealPrices=null){
  const {normal,recent,account,benchmark,rain}=inputs;
  if(![normal,recent,account,benchmark].every(Number.isFinite)||normal<1||recent<0||account<0||benchmark<1||
    (rain!==null&&(!Number.isFinite(rain)||rain<0||rain>100)))throw Error('Invalid offer inputs.');
  const venues=outlets.filter(o=>o.area===area);
  const pool=venues.length>=3?venues:outlets;
  const prices=(mealPrices?[...mealPrices]:pool.map(o=>o.forTwo/2)).sort((a,b)=>a-b);
  const median=(prices[Math.floor((prices.length-1)/2)]+prices[Math.floor(prices.length/2)])/2;
  // All components below are basis points. Budget and dish exclusions cannot manipulate the eligible spend.
  const demand=normal<10?0:bounded(Math.round(600*(1-recent/normal)),-350,250);
  const access=bounded(Math.round((median-benchmark)*2),0,150);
  const repeat=Math.min(100,Math.floor(account/3*10));
  // A risk reserve for cancellations in rain. No weather surcharge, and no uplift for bad weather.
  const weather=rain===null?0:-Math.round(1.5*rain);
  const rate=bounded(750+demand+access+repeat+weather,0,1200);
  return {...inputs,area,median,pool:prices.length,cityPool:!mealPrices&&pool===outlets,demand,access,repeat,weather,rate};
}
function offerTerms(v,count,b,signal){
  const eligibleBase=count*(Math.min(...v.dishes.map(d=>d.price))+(b.drink?90:0))+(b.side?260:0);
  const desired=roundOffer(Math.min(eligibleBase*signal.rate/10000,count*45));
  const swiggy=roundOffer(desired*0.30);
  return {...b,eligibleBase,desired,swiggy,merchant:desired-swiggy};
}
function priceExtras(rate){
  return tableExtras.map(x=>{
    const off=roundOffer(x.list*Math.min(2800,Math.round(2.4*rate))/10000);
    const swiggy=roundOffer(off*0.15);
    return {...x,price:x.list-off,merchant:off-swiggy,swiggy};
  });
}
const paise=x=>Math.round(x*100)/100;
// Currency is INR. Quotes use integral rupees. Round individual settlement lines to paise.
function economics(gross,food,b,upgrade=false,overrides={}){
  const {costRate=.01,support=10,attendance=.8,loss=25,opportunity=250,labour=80,
    failedCost=20,failedCafe=20,feeTax=.18,saleTax=.05}=overrides;
  let {swiggy,merchant,fee}=b,list=gross,cost=food;
  for(const item of upgrade===true?[b.addons[0]]:upgrade||[]){
    swiggy+=item.swiggy;merchant+=item.merchant;fee+=item.fee;
    list+=item.list;cost+=item.cost;
  }
  const paid=list-merchant-swiggy,invoice=paid+swiggy;
  const processing=paise(paid*costRate),failure=paise((1-attendance)/attendance*failedCost);
  const cafeFailure=paise((1-attendance)/attendance*failedCafe);
  const net=paise(invoice/(1+saleTax)),tax=paise(invoice-net),invoiceFee=paise(fee*(1+feeTax));
  return {list,merchant,swiggy,paid,invoice,tax,net,fee,invoiceFee,processing,failure,cafeFailure,support,loss,labour,cost,opportunity,
    platform:paise(fee-swiggy-processing-support-failure-loss),
    cafe:paise(net-cost-labour-cafeFailure-invoiceFee-opportunity)};
}
// Freeze the total discount before issuing an invitation. Funding can shift only
// inside a pre-authorised merchant allowance, in whole rupees. Never reprice a table.
function allocate(b,full,low,highFood,settings={}){
  const guard=b.key==='party'?15:5;
  const floor=settings.merchantFloor??100;
  const allowed=settings.allowance??25;
  const before=economics(full,highFood,b,false,settings);
  const shift=Math.max(0,Math.ceil(paise(guard-before.platform)));
  const funded={...b,merchant:b.merchant+shift,swiggy:b.swiggy-shift};
  const worst=economics(full,highFood,funded,false,settings);
  const minCafe=economics(low,highFood,funded,false,settings).cafe;
  const enabled=shift<=allowed&&funded.swiggy>=0&&worst.platform>=guard&&minCafe>=floor;
  return {funded,shift,guard,worst,minCafe,before,enabled};
}
function quote(v,count,limit,cake,veg,strict,blocked=[],settings={}){
  const dishes=v.dishes.filter((d,i)=>!blocked.includes(i)&&(!veg||d.veg)&&(!strict||d.rating>=4.5));
  const route=cake?settings.route:null;
  const outside=route?.external?route.total:0;
  const reason=route?.reason||(!dishes.length?'No qualifying mains':strict&&cake&&!(v.scores.cake>=4.5)?'No verified cake rating':'');
  if(reason)return {dishes,reason,options:[],floor:null};
  const options=[];
  // Live Dineout terms are informational until Swiggy confirms a payable bill.
  const signal=v.live?{rate:0,source:'Dineout'}:offerSignal(v.area,settings.inputs);
  const addons=priceExtras(signal.rate);
  for(const b of bundles){
    if(strict && ((b.drink&&!(v.scores.drink>=4.5))||(b.side&&!(v.scores.side>=4.5))))continue;
    const drink=b.drink?count*90:0,side=b.side?260:0,dessert=cake&&!outside?v.cake:0;
    const fixed=drink+side+dessert,food=(b.drink?count*30:0)+(b.side?80:0)+(dessert?190:0);
    const highest=Math.max(...dishes.map(d=>d.price));
    const terms=offerTerms(v,count,b,signal);
    const full=highest*count+fixed;
    // Worst-case COGS and lowest revenue are bounded separately, so arbitrary mixes stay safe.
    const low=Math.min(...dishes.map(d=>d.price))*count+fixed;
    const highFood=Math.max(...dishes.map(d=>d.cost))*count+food;
    let funding=allocate(terms,full,low,highFood,settings);
    // Find the largest affordable award before issuing the invite, never increase a locked quote.
    for(let value=terms.desired-5;!funding.enabled&&value>=0;value-=5){
      const swiggy=roundOffer(value*.30);
      funding=allocate({...terms,swiggy,merchant:value-swiggy},full,low,highFood,settings);
    }
    const discount=funding.funded.merchant+funding.funded.swiggy,max=full-discount+outside;
    if(!funding.enabled)continue;
    const desc=['Main',b.drink?'cooler each':'',b.side?'shared wedges':''].filter(Boolean).join(' + ');
    options.push({...funding.funded,settings,signal,addons,shift:funding.shift,dishes,drink,side,dessert,route,outside,food,fixed,highest,full,max,count,discount,desc,limit,
      fits:max<=limit,strict,canExtra:!strict||v.scores.extra>=4.5});
  }
  return {dishes,options,fit:options.find(p=>p.fits),floor:options.length?Math.min(...options.map(p=>p.max)):null,
    reason:options.length?'':'No offer meets both cost limits'};
}
function bill(plan,picks,side,upgrade=false){
  if(!plan?.fits || picks.length!==plan.count || picks.some(p=>!Number.isInteger(p.choice)||!plan.dishes[p.choice]||typeof p.side!=='boolean'||(p.side&&plan.strict)))throw Error('Invalid order');
  const rows=plan.dishes.map((d,i)=>({...d,n:picks.filter(p=>p.choice===i).length})).filter(d=>d.n);
  const list=rows.reduce((s,r)=>s+r.n*r.price,plan.fixed), food=rows.reduce((s,r)=>s+r.n*r.cost,plan.food);
  const basic=economics(list,food,plan,false,plan.settings),plus=economics(list,food,plan,true,plan.settings);
  const eligible=plan.canExtra&&plus.paid+plan.outside<=plan.limit&&plus.cafe>basic.cafe&&plus.platform>basic.platform;
  const keys=upgrade===true?['fries']:upgrade||[];
  if(!Array.isArray(keys)||new Set(keys).size!==keys.length||basic.paid+plan.outside>plan.max)throw Error('Invalid upgrade');
  const items=[];
  let finance=basic;
  for(const k of keys){
    const item=plan.addons.find(a=>a.key===k);
    if(!item||!plan.canExtra||(plan.strict&&k!=='fries'))throw Error('Invalid upgrade');
    items.push(item);
    const next=economics(list,food,plan,items,plan.settings);
    if(next.paid+plan.outside>plan.limit||next.cafe<=finance.cafe||next.platform<=finance.platform)throw Error('Invalid upgrade');
    finance=next;
  }
  return {rows,items,finance,total:finance.paid+plan.outside,eligible,plus,basic,extras:picks.map((p,i)=>p.side?{seat:i,price:side}:null).filter(Boolean)};
}
function suggestions(plan,picks,side,keys=[]){
  const current=bill(plan,picks,side,keys);
  const list=[];
  for(const item of plan.addons){
    if(keys.includes(item.key))continue;
    if(current.total+item.price>plan.limit||!plan.canExtra||(plan.strict&&item.key!=='fries'))continue;
    const after=economics(current.finance.list,current.finance.cost,
      {...plan,fee:current.finance.fee,merchant:current.finance.merchant,swiggy:current.finance.swiggy},[item],plan.settings);
    if(after.platform>current.finance.platform&&after.cafe>current.finance.cafe)list.push(item);
  }
  return list;
}
