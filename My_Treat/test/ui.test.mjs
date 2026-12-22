import {test} from 'node:test';
import {JSDOM} from 'jsdom';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createApp} from '../server/app.mjs';
import {indiaDate} from '../server/dineout.mjs';
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const origin='http://localhost:42568';
const tick=()=>new Promise(resolve=>setTimeout(resolve,22));
function ui(page='planner',fetch,hash=''){
  const {window:w}=new JSDOM(read(page+'.html'),{url:(fetch?origin:'file:///local')+'/'+page+'.html'+hash,runScripts:'outside-only'});
  w.fetch=fetch;
  w.AbortSignal=AbortSignal;
  w.scrollTo=()=>{};
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
  w.HTMLDialogElement.prototype.close=function(){this.open=false};
  w.eval([...w.document.scripts].map(s=>read(s.getAttribute('src'))).join('\n'));
  const el=id=>w.document.getElementById(id);
  const input=(id,v,type='input')=>{el(id).value=v;el(id).dispatchEvent(new w.Event(type,{bubbles:true}))};
  const click=id=>el(id).click();
  const pick=i=>w.document.querySelector('[data-choice="'+i+'"]').click();
  const has=(id,v)=>assert(el(id).textContent.includes(v),id+' expected '+v+' in '+el(id).textContent);
  return {el,input,click,pick,has,w};
}
test('Bengaluru discovery, independent rating controls, search, cake, neighbourhood and no data',()=>{
  const {click,el,has,input,w}=ui();
  const n=()=>w.document.querySelectorAll('.listing').length;
  assert.equal(n(),9);assert(!el('cake').checked);click('cake');assert.equal(n(),8);click('rating');assert.equal(n(),3);
  click('itemRating');assert.equal(n(),1);click('cake');assert.equal(n(),2);
  click('rating');assert.equal(n(),4);click('resetFilter');
  input('lookup','Toit');assert.equal(n(),1);input('lookup','');click('location');click('church');
  assert.equal(n(),1);has('resultsGrid','Matteo');click('location');click('allCity');
  input('budget','3500');assert.equal(n(),9);click('sort');click('s2');
  assert.equal(w.document.querySelector('.listing').id,'restCard2');click('restCard2');click('itemRating');has('detail','No qualifying mains');
  click('resetFilter');click('slot');input('hour','5:30 PM','change');el('timeForm').requestSubmit();has('when','5:30 PM');
  click('find');has('finderMain','npm start');
});
test('the demo refuses to invite guests to a sitting that has already started in India',()=>{
  const {click,el,input,w,has}=ui();
  w.Date.now=()=>Date.parse('2026-12-24T16:01:00+05:30');
  click('restCard0');click('slot');input('day','2026-12-24');el('timeForm').requestSubmit();
  has('timeError','later');input('hour','5:30 PM','change');el('timeForm').requestSubmit();
  w.Date.now=()=>Date.parse('2026-12-24T17:31:00+05:30');
  click('preview');has('panelTitle','fresh time');assert(!el('guest'));
});
test('the Help menu opens four fresh example sessions, preserving privacy on restart',()=>{
  const {click,el,has,w}=ui();
  click('help');click('vegDemo');has('area','Indiranagar');assert(!el('cake').checked);assert(w.document.querySelector('.listing'));
  click('help');click('ratedDemo');assert.equal(w.document.querySelectorAll('.dish').length,2);
  click('help');click('fiveDemo');has('maximum','₹1,855');click('preview');
  click('help');click('fourDemo');has('maximum','₹1,960');assert(!el('guest'));
});
test('compare bundles, recover from price and party changes, edit and filter menu',()=>{
  const {click,el,has,input,w}=ui();
  click('cake');click('restCard0');has('maximum','₹1,960');click('more');has('maximum','₹1,855');has('detail','Review this smaller combo');
  click('more');has('maximum','₹1,840');click('more');has('detail','No treat');click('skip');has('maximum','₹1,775');
  input('budget','1999.5');assert(!el('preview'));input('budget','-5000');assert(!el('preview'));
  input('budget','2000');click('less');click('less');click('less');click('cake');
  w.document.querySelector('[data-tier="cool"]').click();has('maximum','₹1,725');has('detail','₹25 more off');
  w.document.querySelector('[data-tier="party"]').click();click('editPicks');click('dishCheck2');el('choices').requestSubmit();has('maximum','₹1,880');
  click('itemRating');has('detail','Tandoori Paneer');assert(!el('detail').textContent.includes('All American'));
  click('veg');has('maximum','₹1,800');click('preview');assert(!el('side'));assert.equal(w.document.querySelectorAll('[data-choice]').length,1);
});
test('private choice, optional upgrade, separate bill, unavailable stock, acceptance and expiry',()=>{
  const {click,el,has,pick,w}=ui();
  click('cake');click('restCard0');click('preview');assert(!el('giftCake'));assert(!/1,960|2,000|₹240/.test(el('guest').textContent));assert(el('pick').disabled);
  pick(2);click('side');click('pick');has('actual','₹1,900');has('journey','₹90');click('addOn');has('actual','₹2,000');
  assert(w.document.querySelector('[data-seat]').disabled);click('staff');has('journey','₹679.46');click('stock');has('decision','unavailable');click('reset');
  click('preview');pick(2);click('pick');w.document.querySelector('[data-seat="0"]').click();click('dish2');has('actual','₹1,940');assert(!el('addOn'));
  click('staff');click('confirm');has('decision','Demo accepted');click('reset');click('preview');pick(1);click('pick');click('staff');click('expire');has('decision','expired');
});
const {quote,bill,outlets,economics,allocate,bundles,suggestions,tableExtras}=Function(read('menu.js')+'\nreturn {quote,bill,outlets,economics,allocate,bundles,suggestions,tableExtras}')();
test('all permitted baskets, diets and group sizes pass host and business floors',()=>{
  let paths=0;
  for(const v of outlets)for(let n=4;n<=8;n++)for(const cake of [true,false])for(const veg of [true,false])for(const strict of [true,false]){
    const data=quote(v,n,50000,cake,veg,strict);
    if(data.floor)assert(!quote(v,n,data.floor-1,cake,veg,strict).fit);
    for(const plan of data.options){
      const m=plan.dishes.length;
      let max=0;
      for(let variant=0;variant<m**n;variant++){
        const picks=Array.from({length:n},(_,i)=>({choice:Math.floor(variant/m**i)%m,side:false}));
        const r=bill(plan,picks,v.extra);
        assert(r.total<=plan.max);assert(r.finance.cafe>=100);assert(r.finance.platform>=(plan.key==='party'?15:5));
        if(veg)assert(plan.dishes.every(d=>d.veg));
        if(strict)assert(plan.dishes.every(d=>d.rating>=4.5));
        max=Math.max(max,r.total);paths++;
      }
      assert.equal(max,plan.max);
    }
  }
  console.log('Baskets checked:',paths);assert(paths>100000);
});
test('all financial report examples, including rejection, funding and fee tax',()=>{
  const picks=[0,1,2,2].map(choice=>({choice,side:false}));
  const plan=quote(outlets[0],4,2000,true,false,false);
  const values=plan.options.map(p=>bill(p,picks,90).finance).map(r=>[r.paid,r.platform,r.cafe]);
  assert.deepEqual(values,[[1900,21,631.02],[1665,13.35,501.29],[1575,14.25,455.57],[1340,6.6,325.84]]);
  const result=bill(plan.fit,picks,90,true).finance;
  assert.deepEqual([result.paid,result.platform,result.cafe],[2000,30,679.46]);
  assert.throws(()=>bill(plan.fit,picks.slice(1),90));assert.throws(()=>bill(plan.fit,picks.map(p=>({...p,choice:2})),90,true));
  const costRate=.0236, allocateAt=settings=>allocate(plan.fit,2100,1940,770,settings);
  const stress=allocateAt({costRate});
  assert.deepEqual([stress.shift,stress.worst.platform,stress.minCafe,stress.enabled],[22,15.74,484.83,true]);
  assert.equal(allocateAt({}).minCafe,505.78);
  assert(!allocateAt({costRate,allowance:0}).enabled);assert(!allocateAt({costRate:.03}).enabled);
  for(const [settings,cm,cafe] of [[{costRate},-4.84,631.02],[{attendance:.5},6,616.02],[{loss:50,opportunity:500},-4,381.02],[{loss:100,opportunity:1000},-54,-118.98]]){
    const x=economics(2040,740,plan.fit,false,settings);
    assert.deepEqual([x.platform,x.cafe],[cm,cafe]);
  }
  const x=economics(2040,740,stress.funded,false,{costRate});
  assert.deepEqual([x.platform,x.cafe],[17.16,610.07]);
});
test('shared invitation gets a private payload and returns a choice to the host tab',async()=>{
  const instance=createApp(origin);
  let cookie='';
  const send=async(url,init)=>{
    const r=await instance.handle(new Request(origin+url,{...init,headers:{...init.headers,origin,cookie}}));
    cookie=r.headers.get('set-cookie').split(';')[0];return r;
  };
  const {el,click,has,w}=ui('planner',send);
  let poll;
  w.setInterval=handler=>{poll=handler;return 1};
  click('cake');click('restCard0');click('preview');click('share');await tick();
  const hash=el('linkInfo').querySelector('a').hash;
  const guest=ui('guest',send,hash);await tick();
  assert(!/₹240|1,960|2,000/.test(guest.el('invitation').textContent));
  guest.pick(2);guest.click('side');guest.click('pick');await tick();
  guest.has('invitation','Meal picked');await poll();has('actual','₹1,900');
});
test('MCP search initiated by host, multi-day browsing, paid covers excluded, sample prices marked',async()=>{
  const seen=[];
  const send=async(path,opts)=>{
    seen.push([path,JSON.parse(opts.body)]);
    if(path==='/api/status')return Response.json({connected:true});
    if(path==='/api/search')return Response.json({restaurants:[{id:'r',name:'The <Place>',locality:'Hudson',cost:'800',rating:'4.3',bank:['Coupon only on card']}]});
    return Response.json({checked:Date.now(),slots:[
      {date:indiaDate(Date.now()+2*86400000),time:'6 pm',startsAt:Date.now()+2*86400000,meal:'Dinner',deals:[{title:'A',type:'paid',fee:'₹90'},{title:'One',type:'free',one:true},{title:'Unclear',type:'unknown'}]},
      {date:indiaDate(Date.now()+3*86400000),time:'7 pm',startsAt:Date.now()+3*86400000,meal:'Dinner',deals:[{title:'B',type:'free',itemId:'menu',ticketId:'abc',slotId:8,percent:20},{title:'Another cover',type:'free'}]}
    ]});
  };
  const {el,click,has,w}=ui('planner',send);await tick();click('find');el('searchForm').requestSubmit();await tick();
  has('results','The <Place>');assert(!el('results').querySelector('place'));assert.equal(seen.length,2);
  click('rest0');await tick();assert(el('opt0').disabled);has('opt0','Paid cover');assert(el('opt1').disabled&&el('opt2').disabled);
  has('results','Bank • Coupon only on card');click('day1');has('opt1','Another cover');click('opt0');
  has('detail','20% advertised');has('detail','₹0 counted');has('maximum','₹1,580');assert(el('offers').hidden);assert(!el('whyOffer'));
  w.Date.now=()=>Date.now()+305000;click('preview');has('panelTitle','fresh time');
  has('when','7 pm');has('detail','Sample package');assert.equal(seen.length,3);
  assert.deepEqual(Object.keys(seen[1][1]),['area','query']);assert.deepEqual(Object.keys(seen[2][1]),['id','date']);
});
test('finance stress, pilot fee range and same-price comparison',()=>{
  const {input,has,click}=ui('lab');click('publicCost');has('illustration','₹17.16');click('decline');has('illustration','Suppress');click('restoreLab');has('illustration','₹631.02');has('research','16 of 22');input('market','Mumbai','change');has('research','8 of 12');
  input('market','Bengaluru','change');has('research','11 of 13');has('range','Awaiting');
  for(const [key,v] of Object.entries({attended:10,platform:100,lost:150,venue:900,regular:300,fee:40}))input(key,v);
  has('range','₹150');has('range','₹200');input('feeTax',18);has('range','₹50.85');has('range','₹128');input('regular',750);has('range','No mutually');
  const control=ui('ordinary');control.has('studyOffers','4 people ₹140');control.has('studyOffers','5 people ₹125');
});
test('campus timer uses equal allocation, records timeouts, and exports clean anonymous rows',()=>{
  const {w,el,click,input,has}=ui('study');
  assert(el('download').disabled);
  const assigned=[];
  let now=Date.now();
  w.Date.now=()=>now;
  w.open=url=>{assigned.push(url);return {}};
  click('begin');assert.equal(assigned.length,0);
  input('campusCode','BLR01');
  for(let i=0;i<4;i++){
    click('begin');now+=i===3?182000:45000;click('stop');
    if(i===3)has('elapsed','expired');else input('maximum',1855);
    click('covered');click('extras');click('send');el('score').requestSubmit();
  }
  assert.equal(assigned.filter(a=>a==='planner.html#study').length,2);
  assert.equal(assigned.filter(a=>a==='ordinary.html').length,2);
  has('summary','2 of 2');has('summary','1 of 2');
  let saved;
  w.Blob=class{constructor(parts){saved=parts[0]}};
  w.URL.createObjectURL=()=> 'blob:local';
  w.HTMLAnchorElement.prototype.click=()=>{};
  w.setTimeout=()=>1;click('download');
  const lines=saved.trim().split('\r\n');
  assert.equal(lines[0],read('campus.csv').split(/\r?\n/)[0]);assert.equal(lines.length,5);
  assert(lines[4].includes('"2000","","1855","180"'));assert(!el('download').disabled);
  const demo=ui('planner',null,'#study');demo.has('maximum','₹1,960');
});

import Cakes from '../cake.cjs';
test('host pays for a nearby cake once including delivery, rerouting and meal timing are enforced',()=>{
  const {el,w,click,pick,has}=ui();
  click('restCard0');has('maximum','₹1,440');
  click('cake');click('cakeSource');has('panel','0.7 km');
  w.document.querySelector('[data-cake=berry]').click();has('maximum','₹1,928');has('detail','₹39');
  click('preview');assert(!el('giftCake'));pick(2);click('pick');has('actual','₹1,868');
  assert.equal(w.document.querySelectorAll('[data-snack]').length,4);
  click('staff');has('journey','₹1,380');has('journey','₹488');click('delay');has('decision','Nothing charged');
  click('reset');click('itemRating');assert(!el('preview'));has('detail','No verified cake rating');
  click('cakeSource');w.document.querySelector('[data-cake=house]').click();has('maximum','₹1,960');
});
test('friend can change or remove a gift, side charges stay on their bill and host can select multiple extras',()=>{
  const {el,w,click,pick,has}=ui();
  click('help');click('giftDemo');pick(2);click('giftCake');has('pick','₹488');
  w.document.querySelector('[data-cake=caramel]').click();has('pick','₹548');
  click('giftCake');has('pick','₹0');click('giftCake');click('side');has('pick','₹578');
  click('pick');has('actual','₹1,380');has('journey','₹578');has('journey','₹620 left');
  assert.equal(w.document.querySelectorAll('[data-snack]').length,6);
  click('add-brownies');click('add-paneer');has('actual','₹1,735');has('journey','−₹50');has('journey','₹265 left');
  click('add-garlic');click('addOn');has('actual','₹1,955');assert(!el('add-dips'));
  click('add-garlic');click('addOn');click('add-brownies');click('add-paneer');
  assert(!w.document.querySelector('[data-seat]').disabled);
  click('staff');has('journey','₹90');has('journey','₹488');click('confirm');has('decision','Demo accepted');
});
test('distance, restaurant consent, delayed delivery, expired cutoff and missing ratings fail closed',()=>{
  const c={id:0,at:Date.now()+3600000};
  assert.equal(Cakes.find(c,'berry').total,488);
  assert(!Cakes.find({...c,id:1},'caramel'));assert(!Cakes.find({...c,id:3},'berry'));
  assert(!Cakes.find(c,'berry',Date.now(),12));assert(!Cakes.find(c,'berry',c.at-30*60000));
  assert(!Cakes.find({...c,strict:true},'berry'));assert(Cakes.find({...c,strict:true},'house'));
  for(let id=0;id<9;id++)for(const route of Cakes.routes({...c,id})){
    if(!route.reason)assert(route.km<=2&&route.from>=c.at-300000&&route.to<=c.at+300000);
  }
});
test('every subset of extras is bounded by the cap, unique and incrementally positive',()=>{
  const picks=[0,1,2,2].map(choice=>({choice,side:false}));
  for(const cake of [true,false])for(const cap of [2000,3000]){
    const p=quote(outlets[0],4,cap,cake,false,false).fit;
    const start=bill(p,picks,90);
    for(let mask=0;mask<64;mask++){
      const items=p.addons.filter((_,i)=>mask&(1<<i)),keys=items.map(x=>x.key);
      const expected=start.total+items.reduce((n,x)=>n+x.price,0);
      if(expected>cap){assert.throws(()=>bill(p,picks,90,keys));continue}
      const current=bill(p,picks,90,keys);assert.equal(current.total,expected);
      for(const item of suggestions(p,picks,90,keys)){
        assert(!keys.includes(item.key));
        const after=bill(p,picks,90,[...keys,item.key]);
        assert(after.total<=cap&&after.finance.platform>current.finance.platform&&after.finance.cafe>current.finance.cafe);
      }
    }
    assert.throws(()=>bill(p,picks,90,['fries','fries']));
    assert.throws(()=>bill(p,picks,90,['unknown']));
  }
  const strict=quote(outlets[0],4,2500,false,false,true).fit;
  const veg=Array(4).fill({choice:0,side:false});
  assert.deepEqual(suggestions(strict,veg,90).map(a=>a.key),['fries']);assert.throws(()=>bill(strict,veg,90,['dips']));
});
test('a guest in a separate tab can choose a gift without seeing the host budget',async()=>{
  const instance=createApp(origin);let cookie='';
  const send=async(url,init)=>{
    const r=await instance.handle(new Request(origin+url,{...init,headers:{...init.headers,origin,cookie}}));
    cookie=r.headers.get('set-cookie').split(';')[0];return r;
  };
  const {el,click,has,w}=ui('planner',send);let poll;
  w.setInterval=handler=>{poll=handler;return 1};
  click('restCard0');click('preview');click('share');await tick();
  const hash=el('linkInfo').querySelector('a').hash;
  const guest=ui('guest',send,hash);await tick();guest.click('giftCake');guest.pick(2);
  assert(!/₹240|1,440|2,000/.test(guest.el('invitation').textContent));
  guest.click('pick');await tick();guest.has('invitation','₹488');await poll();
  has('actual','₹1,380');has('journey','Guest pays ₹488');
});

test('Offers follows the area, time and account, quotes every combo, and keeps the rate out of invitations',()=>{
  const {click,has,input,el,pick}=ui();
  click('restCard0');click('whyOffer');has('offerReceipt','₹140 off');
  input('normalOrders','44,50');assert(el('applyOffer').disabled);
  input('normalOrders','38,42,40,40');input('recentOrders',60);
  has('offerReceipt','₹75 off');has('offerMath','-3 pp');
  input('rainChance',101);assert(el('applyOffer').disabled);input('rainChance','');
  click('applyOffer');has('maximum','₹1,505');
  click('slot');input('hour','5:30 PM','change');el('timeForm').requestSubmit();has('maximum','₹1,475');
  click('slot');input('hour','4:00 PM','change');el('timeForm').requestSubmit();has('maximum','₹1,505');
  click('offers');click('resetOffers');input('campusMeal',500);has('offerReceipt','₹125 off');
  input('campusMeal',350);input('account90',30);has('offerReceipt','₹155 off');click('applyOffer');
  has('maximum','₹1,425');click('preview');assert(!/orders|1,425|discount|campus/i.test(el('guest').textContent));
  pick(2);click('pick');has('actual','₹1,365');
});
test('forecast uses hourly IST for this sitting and area only, with neutral failures and pre-invite expiry',async()=>{
  const day=indiaDate(Date.now()+2*86400000);
  let requested,failed=false;
  const send=async(u,opts)=>{
    if(u.startsWith('/'))return Response.json({connected:false});
    requested={url:new URL(u),opts};
    return Response.json({utc_offset_seconds:19800,hourly_units:{precipitation_probability:'%'},hourly:{
      time:[day+'T16:00',day+'T18:00'],precipitation_probability:[80,failed?null:35],precipitation:[1.2,0]}});
  };
  const {click,el,input,w,has}=ui('planner',send);await tick();click('restCard0');click('offers');click('forecast');await tick();
  has('weatherState','1.2 mm');has('offerReceipt','₹120 off');assert.equal(el('rainChance').value,'80');
  assert.equal(requested.url.host,'api.open-meteo.com');assert.equal(requested.opts.credentials,'omit');
  assert.equal(requested.url.searchParams.get('latitude'),'12.9352');
  assert.equal(requested.url.searchParams.get('start_date'),day);assert(!requested.url.search.includes('2000'));
  click('applyOffer');has('maximum','₹1,460');w.Date.now=()=>Date.now()+1800001;
  click('preview');has('panelTitle','Forecast expired');has('maximum','₹1,440');click('close');
  click('slot');input('hour','5:30 PM','change');el('timeForm').requestSubmit();click('offers');click('forecast');await tick();
  assert.equal(el('rainChance').value,'35');failed=true;click('forecast');await tick();
  has('offerReceipt','₹105 off');has('weatherState','unavailable');
  click('forecast');input('rainChance',20);await tick();has('weatherState','Manual rain');assert.equal(el('rainChance').value,'20');
});
test('weekly CSV must match date, area, time, aggregation and lead, with no other fields',async()=>{
  const {click,el,has,w}=ui();click('restCard0');click('offers');
  const day=indiaDate(Date.now()+2*86400000);
  const csv='area,date_ist,time_ist,lead_hours,orders\n'+[60,38,42,40,40].map((n,i)=>
    'bengaluru,'+new Date(Date.parse(day)-i*604800000).toISOString().slice(0,10)+',16:00,48,'+n).join('\n');
  const upload=async text=>{
    const file=el('areaCounts');
    Object.defineProperty(file,'files',{value:[{size:text.length,text:async()=>text}],configurable:true});
    file.dispatchEvent(new w.Event('change'));await tick();
  };
  for(const invalid of [csv.replace('60','1'),csv.replace(',48,38',',10,38'),csv.replace('16:00','17:30'),csv.replace('60','60,id'),csv.replace('bengaluru','church'),csv+'\n'+csv.split('\n')[1]]){
    await upload(invalid);has('importState','unchanged');has('offerReceipt','₹140');
  }
  await upload(csv);has('pulseLabel','CSV · 48h');has('offerReceipt','₹75 off');click('applyOffer');has('maximum','₹1,505');
});
test('optional Food count can change the offer without requesting Dineout',async()=>{
  const seen=[];
  const send=async(path,opts)=>{
    seen.push(path);
    if(path==='/api/status')return Response.json({connected:false,food:true});
    if(path==='/api/food-options')return Response.json({options:[{label:'1 · home',key:'opaque'}],more:false});
    assert.deepEqual(JSON.parse(opts.body),{key:'opaque'});
    return Response.json({completed:15,examined:15,skipped:0});
  };
  const {click,has,el}=ui('planner',send,'#food-connected');await tick();
  assert(el('accountPanel').open);click('showSaved');await tick();click('location0');await tick();
  has('foodNotice','Lower bound');has('pulseLabel','at least 5.0');has('offerReceipt','₹145 off');
  assert.deepEqual(seen,['/api/status','/api/food-options','/api/food-count']);assert(el('foodLogin'));
  click('applyOffer');click('restCard0');has('maximum','₹1,435');
});
test('demand, affordability and loyalty are bounded and insensitive to budget or dish exclusions',()=>{
  const {pricingInputs,offerSignal}=Function(read('menu.js')+'\nreturn {pricingInputs,offerSignal}')();
  const base=pricingInputs('bengaluru');
  const s=offerSignal('bengaluru',base);
  assert.deepEqual([s.rate,s.median,s.access,s.demand],[1000,400,100,150]);
  assert.equal(offerSignal('church').pool,9);assert.equal(offerSignal('indiranagar').median,625);
  assert.equal(offerSignal('church',{...base,normal:9}).demand,0);
  assert.throws(()=>offerSignal('church',{...base,rain:101}));
  const endpoint={...base,account:100,recent:0,benchmark:1};
  assert.equal(offerSignal('bengaluru',endpoint).rate,1200);
  const high=quote(outlets[0],4,5000,false,false,false,[0],{inputs:endpoint}).fit;
  assert.equal(high.discount,quote(outlets[0],4,2000,false,false,false,[],{inputs:endpoint}).fit.discount);
  const trimmed=quote(outlets[0],4,2000,true,false,false,[],{allowance:0,costRate:.0236}).fit;
  assert(trimmed.discount<trimmed.desired);
  assert(!quote(outlets[0],4,2000,false,false,false,[],{loss:200}).fit);
  for(const v of outlets)for(const n of [4,5,8])for(const inputs of [endpoint,{...base,recent:9999,benchmark:5000,rain:100}]){
    for(const p of quote(v,n,50000,false,false,false,[],{inputs}).options){
      assert(p.discount<=45*n&&p.discount%5===0&&p.discount<=p.desired);
      const picks=Array.from({length:n},()=>({choice:p.dishes.length-1,side:false}));
      let latest=bill(p,picks,90);const selected=[];
      for(const item of p.addons){
        if(!suggestions(p,picks,90,selected).some(x=>x.key===item.key))continue;
        selected.push(item.key);const r=bill(p,picks,90,selected);
        assert(r.finance.platform>latest.finance.platform&&r.finance.cafe>latest.finance.cafe);latest=r;
      }
    }
  }
});
test('live discount is re-read before invite and acceptance, with no silent repricing',async()=>{
  const startsAt=Date.now()+2*86400000;
  let pct=15,reads=0;
  const send=async(path)=>{
    if(path==='/api/status')return Response.json({connected:true});
    if(path==='/api/search')return Response.json({restaurants:[{id:'r',name:'Venue',locality:'Hudson',cost:'800',rating:'4.3'}]});
    reads++;
    return Response.json({checked:Date.now(),slots:[{date:indiaDate(startsAt),startsAt,time:'6 pm',meal:'Dinner',
      deals:[{title:'Free',type:'free',slotId:42,itemId:'a',ticketId:'b',percent:pct}]}]});
  };
  const {click,el,pick,has}=ui('planner',send);await tick();
  async function choose(){
    click('find');el('searchForm').requestSubmit();await tick();
    click('rest0');await tick();click('opt0');
  }
  await choose();pct=25;click('preview');await tick();
  has('panelTitle','Recheck this offer');assert(!el('guest'));click('close');
  await choose();click('preview');await tick();pick(2);click('pick');has('actual','₹1,520');
  has('journey','25% advertised');click('staff');pct=20;click('confirm');await tick();
  has('decision','Nothing charged');assert.equal(reads,5);
});
