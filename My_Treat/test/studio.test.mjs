import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {createApp} from '../server/app.mjs';
import {frequencyClient} from '../server/frequency.mjs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const origin='http://localhost:42568';
const {Treat:T,pricingInputs}=runInNewContext(['catalog.cjs','menu.js','party.js'].map(read).join('\n')+';({Treat,pricingInputs})');
const wait=(ms=35)=>new Promise(resolve=>setTimeout(resolve,ms));
const plan=(v,n=4,opts={})=>({v,n,cap:2000,inputs:pricingInputs('ecity'),veg:false,strict:false,cake:null,...opts});
function connection(app){
 let cookie='';
 return async(path,init={})=>{
   const response=await app.handle(new Request(origin+path,{...init,headers:{...init.headers,cookie,origin}}));
   const token=response.headers.get('set-cookie');
   if(token)cookie=token.split(';')[0];
   return response;
 };
}
function ui(path='/',fetch=connection(createApp(origin))){
 const {window:w}=new JSDOM(read('index.html'),{url:new URL(path,origin).href,runScripts:'outside-only'});
 const doc=w.document;
 w.scrollTo=()=>{};w.fetch=fetch;w.AbortSignal=AbortSignal;
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
 w.HTMLDialogElement.prototype.close=function(){this.open=false};
 w.eval([...doc.scripts].map(s=>s.getAttribute('src')).filter(x=>!x.includes('three.min')).map(read).join('\n'));
 const get=q=>doc.querySelector(q);
 const click=q=>{assert(get(q),'Missing element '+q+' on '+w.location.pathname);get(q).click()};
 const act=k=>click('[data-do="'+k+'"]');
 const go=k=>click('[data-go="'+k+'"]');
 const input=(q,v)=>{get(q).value=v;get(q).dispatchEvent(new w.Event('input',{bubbles:true}))};
 return {w,doc,get,click,act,go,input};
}
test('Published menu counts and valid prices, outlet IDs and names',()=>{
 assert.equal(T.venues.length,29);
 assert.equal(T.venues.filter(v=>v.expected).length,16);
 assert.equal(T.venues.reduce((n,v)=>n+v.dishes.length,0),2514);
 assert.equal(T.venues.reduce((n,v)=>n+(v.expected||0),0),1674);
 assert.equal(new Set(T.venues.map(v=>v.url)).size,29);
 T.venues.forEach((v,i)=>{
   assert.equal(v.id,i);assert(v.name&&v.url.startsWith('https://')&&v.when);
   if(v.expected)assert.equal(v.dishes.length,v.expected);
   for(const d of v.dishes){
     assert(d.price>0&&Number.isFinite(d.price)&&d.name,JSON.stringify(d));
     assert(!d.rating||d.rating>0&&d.rating<=5);
     assert(!(d.type==='Drinks'&&/fries|burger/i.test(d.name)));
   }
 });
});
test('Group options respect budget bounds and margins for every outlet, 4 to 8 seats and both strict filters',()=>{
 for(const v of T.venues)for(const n of [4,5,6,7,8])for(const flags of [{},{veg:true},{strict:true},{veg:true,strict:true}]){
   const plans=T.combinations(plan(v,n,flags));
   if(n===4&&!flags.veg&&!flags.strict)assert(plans.length,v.name);
   for(const p of plans){
     const {q}=p;
     assert(q.fits&&q.max<=2000);
     assert(q.discount<=n*45&&q.swiggy+q.merchant===q.discount);
     assert(q.discount%5===0);
     if(q.discount)assert(q.worst.cafe>=100&&q.worst.platform>=15&&q.marginOK);
     assert([...p.ids,...p.extras].every(i=>T.allowed(v.dishes[i],p)));
     const sorted=[...p.ids].sort((a,b)=>v.dishes[a].price-v.dishes[b].price);
     const low=T.settle(p,Array(n).fill(sorted[0]));
     const high=T.settle(p,Array(n).fill(sorted.at(-1)));
     assert.equal(high.paid,q.max);
     assert.equal(low.finance.platform,q.worst.platform);
     assert.equal(low.finance.cafe,q.worst.cafe);
     assert(low.paid<=high.paid);
   }
 }
});
test('Pairings and reviewed extras improve platform and restaurant outcomes, fit the budget and reprice exactly',()=>{
 let offered=0;
 for(const v of T.venues){
   const p=T.combinations(plan(v))[0],q=p.q;
   for(const a of T.pairings(p)){
     offered++;
     assert.equal(Math.round((a.qty*a.d.price-a.saving)*100),Math.round(a.due*100));
     assert(a.due>0&&a.q.fits&&a.q.marginOK&&a.q.worst.cafe>q.worst.cafe&&a.q.worst.platform>q.worst.platform);
   }
   const picks=Array(4).fill(p.ids[0]),before=T.settle(p,picks);
   for(const a of T.suggestions(p,picks,[],true)){
     const after=T.settle(p,picks,[a.id]);
     assert(after.paid<=2000&&after.finance.cafe>before.finance.cafe&&after.finance.platform>before.finance.platform);
     assert.equal(Math.round((after.paid-before.paid)*100),Math.round(a.due*100));
   }
 }
 assert(offered>40);
});
test('A single pitch page shows the complete case and compares portions without changing the host draft',async()=>{
 const {act,go,get,click,doc,w}=ui('/');
 for(let i=0;i<4;i++){act('seats:1');await wait(0)}
 assert.equal(get('#demoSeats').textContent,'8');
 go('deck');
 assert.equal(get('nav .active').textContent,'Pitch Deck');
 assert.equal(doc.querySelectorAll('.pcChapter').length,5);
 assert.equal(doc.querySelectorAll('.pitch h1').length,1);
 assert.equal(get('.deckNav,[data-do^="slide:"]'),null);
 assert.match(get('#pcCapacity').textContent,/₹2,073/);
 assert.equal(doc.querySelectorAll('.pcFit').length,0);
 click('[data-scenario="0"]');assert.match(get('#pcCapacity').textContent,/₹1,977.50/);
 assert.equal(doc.querySelectorAll('.pcFit').length,16);
 click('[data-scenario="2"]');assert.match(get('#pcCapacity').textContent,/₹1,893/);
 assert.equal(doc.querySelectorAll('.pcFit').length,4);
 assert.equal(get('[data-scenario="2"]').getAttribute('aria-pressed'),'true');
 assert.match(get('#pc5').textContent,/₹718.56/);
 assert.match(get('#pc5').textContent,/₹15,281.44/);
 assert.deepEqual([...doc.querySelectorAll('.pcChecks strong')].map(x=>x.textContent),['29','13','2']);
 go('host');assert.match(get('.setup').textContent,/8 people/);
 await wait(0);w.close();
});
test('Pitch receipt and offer changes agree with the sample ledger in place',async()=>{
 const {get,act,input,click,doc,w}=ui('/deck');
 const slider=get('#pcMix');
 const check=(bill,swiggy,cafe)=>{
   const finance=get('#pcFinance').textContent;
   for(const n of [bill,swiggy,cafe])assert(finance.includes(n),n+' in '+finance);
   assert.equal(get('#pcMix'),slider);
 };
 check('₹1,362','₹29.94','₹336.88');
 assert.match(get('#pcHurdle').textContent,/1.65×.*₹120.*₹60/);
 assert.match(get('#pcGain').textContent,/₹7.03/);
 click('[data-side]');check('₹1,451','₹36.97','₹377.64');
 assert.equal(get('[data-side]').getAttribute('aria-pressed'),'true');
 click('[data-side]');click('[data-busy="1"]');check('₹1,422','₹49.34','₹374.97');
 assert.equal(get('[data-busy="0"]').getAttribute('aria-pressed'),'false');
 click('[data-busy="0"]');
 slider.focus();
 for(const [count,price] of ['₹1,262','₹1,312','₹1,362','₹1,412','₹1,462'].entries()){
   input('#pcMix',count);
   assert.equal(get('#pcQuote .pcTotal strong').textContent,price);
   assert(get('#pcFinance').textContent.includes(price));
   assert.equal(get('#pcQuantity').textContent,count+' of 4');
   assert.equal(doc.activeElement,slider);
 }
 assert.match(get('#pcQuote').textContent,/At the quoted maximum/);
 assert(slider.dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true,cancelable:true})));
 act('references');assert(get('#panel').open);
 assert(get('#body a[href*="swiggy.com"]'));click('#close');
 act('assumptions');assert.match(get('#body').textContent,/₹15/);
 await wait(0);w.close();
});
test('GitHub Pages links preserve the project prefix, jump to chapters and release scroll handlers',async()=>{
 const {go,get,doc,click,w}=ui('https://example.github.io/Swiggy_My_Treat/#/host');
 const calls=[],frames=new Map();let seq=0;
 w.scrollTo=(...args)=>calls.push(args);
 w.matchMedia=()=>({matches:true});
 w.requestAnimationFrame=fn=>{frames.set(++seq,fn);return seq};
 w.cancelAnimationFrame=id=>frames.delete(id);
 go('deck');
 const url=w.location.href;
 assert.equal(url,'https://example.github.io/Swiggy_My_Treat/#/deck');
 assert.equal(get('.pcPrint img').src,'https://example.github.io/Swiggy_My_Treat/assets/birthday.png');
 const sections=[...doc.querySelectorAll('.pcChapter')];
 sections.forEach((s,i)=>s.getBoundingClientRect=()=>({top:(i-2)*900+60}));
 click('[data-jump="3"]');
 assert.equal(doc.activeElement,sections[2]);
 assert.equal(calls.at(-1)[0].behavior,'auto');
 assert.equal(w.location.href,url);
 w.dispatchEvent(new w.Event('scroll'));
 assert.equal(frames.size,1);
 const cb=frames.get(seq);frames.delete(seq);cb();
 assert.equal(get('.pcIndex [aria-current]').dataset.jump,'3');
 click('.pcTop');assert.equal(calls.at(-1)[0].top,0);
 w.dispatchEvent(new w.Event('scroll'));go('friend');
 assert.equal(w.location.hash,'#/friend');
 assert.equal(frames.size,0);
 w.dispatchEvent(new w.Event('scroll'));assert.equal(frames.size,0);
 await wait(0);w.close();
});

test('The tour leads to a named host, a locked price, a private dish, optional extras and a gift review',async()=>{
 const {act,go,get,w,click}=ui('/');
 act('step:2');act('startTour');
 assert.equal(w.location.pathname,'/host/0');
 assert.match(get('#bill').textContent,/₹1,462/);
 act('lock');assert.match(get('main').textContent,/Anaya/);
 go('friend');assert.doesNotMatch(get('main').textContent,/₹2,000|₹1,462/);
 click('.choosing');assert(get('.suggestion'));
 click('#friendGift');assert.match(get('#bill').textContent,/₹488/);
 click('.suggestion');assert.match(get('#bill').textContent,/₹587/);
 act('confirm');await wait();go('host/review');
 assert.match(get('main').textContent,/Friend’s own bill · ₹587/);
 assert.match(get('#bill').textContent,/₹1,312/);
 click('.suggestion');act('accept');assert.match(get('main').textContent,/All set/);
 await wait(0);w.close();
});
test('Search, filters, updated group settings, reciprocal cake exclusion, quantities, spending and expiry',async()=>{
 const {w,input,act,get,go,click,doc}=ui('/host');
 assert.equal(doc.querySelectorAll('.venueCard').length,29);
 act('filter:complete');assert.equal(doc.querySelectorAll('.venueCard').length,16);
 input('#findText','Nandhana');assert.equal(doc.querySelectorAll('.venueCard').length,1);
 click('.venueCard');assert.equal(w.location.pathname,'/host/1');act('moreItems');
 assert.equal(doc.querySelectorAll('.foodLine').length,30);input('#menuText','biryani');
 assert.match(get('.foodLine').textContent,/biryani/i);
 go('host');act('resetFilters');go('host/0');act('setup');
 input('[name=person]','Rohan');get('#settings').requestSubmit();
 act('bundle:1');act('offers');input('#recentOrders',60);click('#applyOffer');
 assert.match(get('#bill').textContent,/₹1,522/);
 act('shared-:110');act('shared+:110');assert.match(get('#bill').textContent,/₹1,522/);
 act('hostCake');act('cake:berry');assert(get('[data-do=lock]').disabled);
 act('offers');input('#recentOrders',30);click('#applyOffer');assert.match(get('#bill').textContent,/₹1,950/);
 act('lock');go('friend');assert.match(get('main').textContent,/Rohan/);assert.equal(get('#friendGift'),null);
 click('.choosing');w.Date.now=()=>Date.now()+905000;act('confirm');await wait();
 assert.match(get('#toast').textContent,/expired/);assert(!get('[data-go="host/review"]'));
 await wait(0);w.close();
});
test('Local deep links resolve all scripts and assets, private invites reject duplicate, stale and out-of-scope replies',async()=>{
 const app=createApp(origin),host=connection(app),guest=connection(app);
 for(const path of ['/','/host/0','/host/invite','/host/review','/friend','/deck']){
   const html=await host(path);assert.equal(html.status,200);
   for(const [,file] of (await html.text()).matchAll(/(?:src|href)="(\/[^"]+)"/g))assert.equal((await host(file)).status,200,file);
 }
 const post=(who,key,body)=>who('/api/'+key,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 const p={id:0,person:'Avi',ids:[26,7],extras:[110],veg:true,strict:false,at:Date.now()+86400000,expiry:Date.now()+890000,cap:2000,hostCake:'berry',account:6};
 for(const overrides of [{ids:[0]},{expiry:1},{ids:[26,26]},{extras:[9400]},{hostCake:'bogus'}])assert.equal((await post(host,'party-share',{...p,...overrides})).status,400);
 const share=await post(host,'party-share',p);assert.equal(share.status,200);
 const {link}=await share.json(),key=link.split('#invite-')[1];
 const menu=await (await post(guest,'party-get',{key})).json();
 assert.equal(menu.person,'Avi');for(const name of ['cap','inputs','account','discount'])assert(!Object.hasOwn(menu,name));
 for(const overrides of [{pick:0},{own:[0]},{own:[110,110]},{gift:'berry'},{own:[7]}])assert.equal((await post(guest,'party-answer',{key,pick:7,own:[],...overrides})).status,400);
 const answer=()=>post(guest,'party-answer',{key,pick:7,own:[110]});
 assert.equal((await answer()).status,200);
 assert.equal((await answer()).status,409);
 assert.equal((await (await post(guest,'replies',{})).json()).answer,null);
 assert.equal((await (await post(host,'replies',{})).json()).answer.pick,7);
 await post(host,'end',{});
 assert.equal((await post(guest,'party-get',{key})).status,410);
});
test('A separate guest tab submits into the correct host review',async()=>{
 const app=createApp(origin),host=ui('/host/0',connection(app));
 host.act('lock');host.act('share');await wait();
 const link=host.get('#inviteLink a').href;
 const guest=ui(link.slice(origin.length),connection(app));await wait();
 guest.click('.choosing');guest.click('#friendGift');guest.act('confirm');await wait(1560);
 assert.equal(host.w.location.pathname,'/host/review');assert.match(host.get('main').textContent,/₹488/);
 guest.w.close();host.w.close();
});
test('Food MCP searches and pagination stay scoped to the selected ID and include truncation and stock',async()=>{
 const calls=[];
 const client=frequencyClient({async close(){},async callTool({name,arguments:a}){
    calls.push([name,a]);assert.equal(a.latitude,12.8452);
    if(name==='search_restaurants')return {restaurants:[{id:'73044',name:'California Burrito',areaName:'Electronic City'}]};
    if(name==='get_restaurant_menu')return {restaurant:{id:'73044',isOpen:true},page:a.page,hasMore:true,categories:[{title:'Rice',subcategories:[{title:'Bowls',items:[{name:'A',inStock:false,price:299}],totalItems:12}]}]};
    return {restaurantIdOfAddedItem:'73044',items:[{name:'B',restaurant_id:'73044',price:279},{name:'Excluded',restaurant_id:'999'}],hasMore:true,nextOffset:18};
 }},d=>d,new Set(['search_restaurants','get_restaurant_menu','search_menu']));
 const {venues:[venue]}=await client.search('California');assert(venue.linked);
 await assert.rejects(client.menu({key:'73044',page:1}));
 const r=await client.menu({key:venue.key,page:2});
 assert.equal(r.snapshot,0);assert(r.more&&r.categories[0].truncated);assert.equal(r.categories[0].items[0].stock,0);
 assert.equal(calls[1][1].restaurantId,'73044');assert.equal(calls[1][1].pageSize,8);
 const s=await client.menu({key:venue.key,query:'Taco',offset:9});assert.equal(s.next,18);assert.equal(s.categories[0].items.length,1);
 assert.equal(calls[2][1].restaurantIdOfAddedItem,'73044');assert.equal(calls[2][1].offset,9);
 await client.close();await assert.rejects(client.menu({key:venue.key,page:1}));
});

test('The delivery-only menus cannot issue table invitations. Dineout discovery lists separate references.',async()=>{
 const {w,get,act,doc}=ui('/host/3');
 assert.equal(get('[data-do=lock]'),null);
 assert.equal(get('[data-do=hostCake]'),null);
 act('dineOnly');assert.equal(doc.querySelectorAll('.venueCard').length,13);
 assert(!get('[data-go="host/3"]'));
 const r=await connection(createApp(origin))('/api/party-share',{method:'POST',headers:{'Content-Type':'application/json'},
 body:JSON.stringify({id:3,ids:[0],person:'Avi',extras:[],strict:false,veg:false,at:Date.now()+86400000,expiry:Date.now()+800000})});
 assert.equal(r.status,400);
 await wait();w.close();
});
test('Menu and table checks use independent outlet IDs, refresh seat status and leave the sample offer untouched',async()=>{
 let found=false,returned=true;
 const calls=[];
 const {w,act,click,get}=ui('/host/0',async(path,init)=>{
   const data=JSON.parse(init.body);calls.push([path,data]);
   if(path==='/api/status')return Response.json({connected:true,food:true});
   if(path==='/api/search')return Response.json({restaurants:[{id:found?'866099':'73044',name:'California Burrito',locality:'Electronic City'}]});
   if(path==='/api/slots'){
     assert.equal(data.id,'866099');
     return Response.json({checked:Date.now(),slots:returned?[{date:data.date,startsAt:Date.parse(data.date+'T16:00:00+05:30'),time:'4 pm',deals:[{title:'Book',type:'free',one:false}]}]:[]});
   }
   if(path==='/api/food-search')return Response.json({venues:[{name:'California Burrito',key:'result1',area:'EC',linked:true}]});
   if(path==='/api/food-menu')return Response.json({name:'California Burrito',area:'EC',snapshot:0,checked:Date.now(),categories:[{name:'Beverages',items:[{name:'Fanta Can',price:70,stock:0}]}]});
   throw Error(path);
 });
 await wait();act('bundle:1');const old=get('#bill').textContent;
 act('checkSlot');await wait();assert.match(get('#body').textContent,/could not confirm/);assert(!calls.some(([p])=>p==='/api/slots'));
 found=true;click('#close');act('checkSlot');await wait();assert.match(get('#body').textContent,/No reservation fee/);
 returned=false;click('#body [data-do=checkSlot]');await wait();assert.match(get('#body').textContent,/not returned/);
 click('#close');act('liveMenu');await wait();act('result:result1');await wait();
 assert.match(get('#body').textContent,/Sold out/);assert.match(get('#body').textContent,/₹3.50 higher/);
 assert.equal(old,get('#bill').textContent);
 for(const [,d] of calls)assert(!('cap' in d||'person' in d||'inputs' in d||'ids' in d));
 w.close();
});

test('Add-on filters use the selected dish and its outlet. A guest can see affordable snacks, drinks and vegetarian suggestions.',async()=>{
 const {w,act,get,click,doc}=ui('/friend');
 click('.choosing');
 assert.match(get('.suggestion').textContent,/Crunch on the side/);
 act('extraType:value');
 const cards=()=>[...doc.querySelectorAll('.suggestion')];
 assert(cards().length&&cards().every(c=>+c.querySelector('strong').textContent.slice(1)<=100));
 act('extraType:veg');assert(cards().length&&cards().every(c=>c.querySelector('.leaf')));
 act('extraType:drinks');assert(cards().length&&cards().every(c=>T.venues[0].dishes[+c.dataset.do.split(':')[1]].type==='Drinks'));
 click('.suggestion');assert(get('.removeList'));
 act('extraType:match');act('pick:7');
 assert(cards().some(c=>c.textContent.includes('taco on the side')));
 await wait();w.close();
});
