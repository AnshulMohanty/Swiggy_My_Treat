import {readFileSync,writeFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import Cakes from './cake.cjs';
const local=name=>new URL(name,import.meta.url);
const {outlets,quote,bill,allocate,pricingInputs,economics,tableExtras}=runInNewContext(readFileSync(local('menu.js'),'utf8')+'\n;({outlets,quote,bill,allocate,pricingInputs,economics,tableExtras})');
const csv=(name,rows)=>writeFileSync(local(name),rows.map(r=>r.map(x=>typeof x==='number'?String(x):'"'+String(x??'').replaceAll('"','""')+'"').join(',')).join('\n')+'\n');
const rows=[['outlet','area','dineout_stars','venue_rating_count_display','INR_for_two','dineout_source','delivery_source_if_known','sample_main','delivery_stars_if_known','dish_rating_count_display','demo_main_INR','house_cake_4_max_INR','house_cake_5_max_INR','house_cake_6_max_INR','default_4_max_INR','default_5_max_INR','default_6_max_INR']];
for(const v of outlets){
  const prices=[true,false].flatMap(cake=>[4,5,6].map(n=>quote(v,n,2000,cake,false,false).fit?.max??'no fit'));
  for(const d of v.dishes)rows.push([v.name,v.url.split('/')[5],v.rating,v.votes,v.forTwo,v.url,v.food,d.name,d.rating,d.votes,d.price,...prices]);
}
csv('Bengaluru_sources.csv',rows);
for(const n of [4,5,6,7,8]){
  const byTwo=outlets.filter(v=>n*v.forTwo<=4000);
  const byMenu=outlets.filter(v=>quote(v,n,2000,true,false,false).fit);
  console.log(n,'people | listing proxy',byTwo.length,'| sample eligible',byMenu.length,
    '| proxy-only',byTwo.filter(v=>!byMenu.includes(v)).map(v=>v.name),'| sample-only',byMenu.filter(v=>!byTwo.includes(v)).map(v=>v.name));
}
const picks=[0,1,2,2].map(choice=>({choice,side:false}));
const plans=quote(outlets[0],4,2000,true,false,false).options;
const outcomes=[];
for(const plan of plans){
  const r=bill(plan,picks,90);
  outcomes.push([plan.name,r.finance]);
  if(plan.key==='party')outcomes.push(['Party spread with optional fries',r.plus]);
}
for(const [name,params] of [['Payment cost 2.36% original split',{costRate:.0236}],['Payment cost 2.36% new split',{costRate:.0236}],['Show rate 50%',{attendance:.5}],['Half replaced',{loss:50,opportunity:500}],['All replaced',{loss:100,opportunity:1000}],['Food cost up 20%',{}]]){
  const b=name.includes('new split')?allocate(plans[0],2100,1940,770,params).funded:plans[0];
  outcomes.push([name,economics(2040,name.includes('20%')?888:740,b,false,params)]);
}
// Bakery and gift payments stay outside the restaurant contribution rows.
const plain=quote(outlets[0],4,2000,false,false,false).fit;
const noCake=bill(plain,picks,90);
outcomes.push(['Default party - no cake or separate bakery',noCake.finance]);
for(const x of tableExtras)outcomes.push(['No cake + '+x.name,bill(plain,picks,90,[x.key]).finance]);
outcomes.push(['No cake + brownie bites + paneer tikka',bill(plain,picks,90,['brownies','paneer']).finance]);
const ctx={id:0,at:Date.parse('2026-12-24T16:00:00+05:30')};
const route=Cakes.find(ctx,'berry',0);
const hostBakery=bill(quote(outlets[0],4,2000,true,false,false,[],{route}).fit,picks,90);
assert.equal(hostBakery.total,noCake.total+route.total);
assert.deepEqual(hostBakery.finance,noCake.finance);
const keys=Object.keys(outcomes[0][1]);
for(const [,r] of outcomes){
  assert.equal(r.invoice,r.paid+r.swiggy);
  assert.equal(r.list,r.invoice+r.merchant);
  assert(Math.abs(r.net+r.tax-r.invoice)<.01);
}
csv('Table_economics.csv',[['scenario_demo_INR',...keys],...outcomes.map(([name,v])=>[name,...keys.map(k=>v[k])])]);
console.log('Wrote nine source records × three mains and',outcomes.length,'finance scenarios.');

const cases=[['4 pm, reference',{}],['60 area orders vs 40',{recent:60}],['Rain 80 percent',{rain:80}],['15 recent completions',{account:15}],['30 completed in 90 days',{account:30}],['Campus meal INR 500',{benchmark:500}],['5.30 pm',pricingInputs('bengaluru',true)],['No usable local baseline',{normal:9}],['Peak demand and rain',{recent:85,rain:100}],['Low demand and loyalty',{recent:12,account:30}]];
const offers=[['scenario_demo_Truffles_no_cake','recent','normal','account90','campus_meal','rain_pct','median','demand_bp','access_bp','repeat_bp','weather_bp','rate_bp','eligible_INR','desired','discount','merchant','swiggy','host_max','host_actual','platform_CM','cafe_CM','platform_attendance_multiple_vs_reference_to_break_even']];
for(const [label,changes] of cases){
  const inputs={...pricingInputs('bengaluru'),...changes};
  const p=quote(outlets[0],4,2000,false,false,false,[],{inputs}).fit;
  const x=p.signal,r=bill(p,picks,90).finance;
  assert.equal(p.discount,p.merchant+p.swiggy);
  offers.push([label,x.recent,x.normal,x.account,x.benchmark,x.rain,x.median,x.demand,x.access,x.repeat,x.weather,x.rate,p.eligibleBase,p.desired,p.discount,p.merchant,p.swiggy,p.max,r.paid,r.platform,r.cafe,(noCake.finance.platform/r.platform).toFixed(4)]);
}
csv('Offer_scenarios.csv',offers);
console.log('Wrote',cases.length,'pricing scenarios.');

// Electronic City price provenance and the two sensitivity cases shown in the interactive deck.
const T=runInNewContext(['catalog.cjs','menu.js','party.js'].map(f=>readFileSync(local(f),'utf8')).join('\n')+'\n;Treat');
csv('Electronic_City.csv',[['menu_id','name','channel','as_of_or_access','priced_rows','published_count_if_confirmed','coverage','food_stars','food_id','menu_url','same_brand_dineout_reference','delivery_only_reference'],
 ...T.venues.map(v=>[v.id,v.name,v.channel,v.when,v.dishes.length,v.expected,v.expected?'listing snapshot':'partial',v.stars,v.sourceId,v.url,v.dineout,v.deliveryOnly])]);
const venue=T.venues[0];
const sample={v:venue,n:4,cap:2000,cake:null,veg:false,strict:false,inputs:pricingInputs('ecity')};
const drinks=T.combinations(sample).find(p=>p.title==='Drinks for everyone');
const chosen=drinks.ids.slice(0,4);
const totals=[['case','area_orders','usual','seats','min_list','max_list','max_after_discount','actual_list','offer','restaurant_share','platform_share','host_pays','restaurant_invoice','restaurant_net','food_cost','labour','fee','fee_incl_tax','processing','support','platform_failure','restaurant_failure','platform_displacement','restaurant_displacement','platform_CM','restaurant_CM']];
for(const [label,p] of [['Quiet',drinks],['Busy',{...drinks,inputs:{...sample.inputs,recent:60}}],['Quiet with plain nachos',{...drinks,extras:[...drinks.extras,venue.dishes.find(d=>d.name==='Plain Nachos').id]}]]){
 const {q,finance:f}=T.settle(p,chosen);
 assert(q.fits&&f.platform>=15&&f.cafe>=100&&f.merchant+f.swiggy===q.discount);
 assert.equal(f.paid+q.discount,f.list);
 totals.push([label,q.signal.recent,q.signal.normal,p.n,q.eligibleBase,q.full,q.max,f.list,q.discount,f.merchant,f.swiggy,f.paid,f.invoice,f.net,f.cost,f.labour,f.fee,f.invoiceFee,f.processing,f.support,f.failure,f.cafeFailure,f.loss,f.opportunity,f.platform,f.cafe]);
}
csv('Electronic_City_finance.csv',totals);
console.log('Electronic City',T.venues.length,'menus,',T.venues.reduce((n,v)=>n+v.dishes.length,0),'priced rows.',T.venues.filter(v=>v.expected).length,'complete source snapshots.');

