import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createApp} from '../server/app.mjs';
import {oauth,indiaDate,unpack,availableSlots} from '../server/dineout.mjs';

const origin='http://localhost:42568',base='https://mcp.swiggy.com';
const date=indiaDate(Date.now()+2*86400000);
const mockSlot={reservationTime:Date.parse(date+'T16:00:00+05:30'),dateStr:date,displayTime:'4 pm',availableInventory:2,slotGroupName:'Lunch',
  deals:[{title:'Free',isFree:true,discountPercentage:18,ticketId:'ticketA',itemId:'itemB',slotId:47},{title:'Prime',isFree:true,bookingPrice:70},{title:'One',isFree:true,isOneExclusive:true},{title:'Check',isFree:true,displayFee:'TBD'},{title:'Unavailable',soldOut:true}]};
const calls=[];
let expectedChallenge;
async function remote(url,init){
  const req=new Request(url,init);
  const {pathname,origin:remoteOrigin}=new URL(req.url);
  assert.equal(remoteOrigin,base);
  // Exercise SDK metadata fallback from resource-specific paths to the server root.
  if(pathname.startsWith('/.well-known/')&&pathname.endsWith('/dineout'))return new Response(null,{status:404});
  if(pathname==='/.well-known/oauth-protected-resource')return Response.json({resource:base+'/dineout',authorization_servers:[base]});
  if(pathname==='/.well-known/oauth-authorization-server')return Response.json({issuer:base,
    registration_endpoint:base+'/register',authorization_endpoint:base+'/auth/authorize',token_endpoint:base+'/auth/token',
    response_types_supported:['code'],code_challenge_methods_supported:['S256'],token_endpoint_auth_methods_supported:['none']});
  if(pathname==='/register'){
    const metadata=await req.json();
    assert.deepEqual(metadata.redirect_uris,[origin+'/callback']);
    return Response.json({...metadata,client_id:'mock-client'});
  }
  if(pathname==='/auth/token'){
    const body=new URLSearchParams(await req.text());
    assert.equal(body.get('code'),'test');
    assert.equal(createHash('sha256').update(body.get('code_verifier')).digest('base64url'),expectedChallenge);
    return Response.json({access_token:'fixture-access',refresh_token:'fixture-refresh',token_type:'Bearer',expires_in:3600});
  }
  assert.equal(pathname,'/dineout');assert.equal(req.headers.get('authorization'),'Bearer fixture-access');
  if(req.method==='GET')return new Response(null,{status:405});
  const {id,method,params}=await req.json();
  const reply=result=>Response.json({jsonrpc:'2.0',id,result});
  if(method==='initialize')return reply({protocolVersion:params.protocolVersion,serverInfo:{name:'mock',version:'1.0'},capabilities:{tools:{}}});
  if(method==='notifications/initialized')return new Response(null,{status:202});
  if(method==='tools/list')return reply({tools:['search_restaurants_dineout','render_restaurants_dineout','get_restaurant_details','get_available_slots','book_table'].map(name=>({name,inputSchema:{type:'object'}}))});
  assert.equal(method,'tools/call');calls.push(params);
  if(params.name==='search_restaurants_dineout')return reply({structuredContent:{success:true,data:{latitude:28.69,longitude:77.21,restaurants:[
    {id:'abc',name:'Fixture',rating:{value:'4.5'},cuisine:['Cafe'],costForTwo:'₹900',offers:[{offerTitle:'Eat'}],bankOffers:[{offerTitle:'Card'}],availableDeals:[{dealTitle:'Free cover'}],private:'removed'}]}},content:[]});
  if(params.name==='render_restaurants_dineout')return reply({content:[]});
  if(params.name==='get_restaurant_details')return reply({structuredContent:{success:true,data:{statusCode:0,data:{
    restaurantId:'abc',restaurant:{id:'abc',deals:[{title:'Lunch',description:'A deal',offerCategory:'prebooking',discountPercentage:18,adjoiningSubtext:'Weekdays'}]}
  }}},content:[]});
  if(params.name==='get_available_slots')return reply({content:[{type:'text',text:JSON.stringify({success:true,data:{restaurantId:'abc',slots:[mockSlot]}})}]});
  assert.fail('No other tool may run.');
}
function browser(app){
  let cookie='';
  return async(path,body)=>{
    const options=body?{method:'POST',headers:{origin,cookie,'Content-Type':'application/json'},body:JSON.stringify(body)}:{headers:{cookie}};
    const r=await app.handle(new Request(origin+path,options));
    if(r.headers.has('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];
    return r;
  };
}
test('real MCP SDK, simulated metadata, registration, PKCE exchange, discovery and slot response',async()=>{
  // First exercise the SDK directly so errors are visible without leaking them to a user.
  const flow=oauth(origin,remote);
  const first=new URL(await flow.begin());
  expectedChallenge=first.searchParams.get('code_challenge');
  const d=await flow.finish('test');await d.close();
  const app=createApp(origin,o=>oauth(o,remote));
  const host=browser(app);
  const login=await (await host('/api/login',{})).json();
  const url=new URL(login.url);
  assert.equal(url.pathname,'/auth/authorize');
  assert.equal(url.searchParams.get('code_challenge_method'),'S256');
  expectedChallenge=url.searchParams.get('code_challenge');
  const callback='/callback?state='+url.searchParams.get('state')+'&code=test';
  assert.equal((await host('/callback?state=bad&code=test')).headers.get('Location'),origin+'/#signin-failed');
  assert.equal((await host(callback)).headers.get('Location'),origin+'/#connected');
  assert.equal((await host(callback)).headers.get('Location'),origin+'/#signin-failed');
  assert.equal((await browser(app)('/api/search',{})).status,401);
  assert.equal((await host('/api/search',{query:'cafe',area:'invalid'})).status,400);
  const results=await (await host('/api/search',{query:'cafe',area:'bengaluru',budget:9876})).json();
  assert.equal(results.restaurants[0].name,'Fixture');assert(!('private' in results.restaurants[0]));
  assert.equal((await host('/api/slots',{id:'abc',date:'2020-01-01'})).status,400);
  assert.equal((await host('/api/slots',{id:'arbitrary',date})).status,502);
  const response=await (await host('/api/slots',{id:'abc',date})).json();
  assert.deepEqual(response.slots[0].deals.map(d=>d.type),['free','paid','free','unknown']);
  assert.equal(response.slots[0].deals[0].slotId,47);
  assert.equal(response.slots[0].deals[0].percent,18);
  assert(response.slots[0].deals[2].one);
  assert.deepEqual(results.restaurants[0].bank,['Card']);
  assert.deepEqual(results.restaurants[0].deals,['Free cover']);
  assert.equal(response.details.deals[0].terms[0],'Weekdays');
  assert.equal((await host('/api/book_table',{})).status,404);
  assert.deepEqual(calls.map(t=>t.name),['search_restaurants_dineout','render_restaurants_dineout','get_restaurant_details','get_available_slots']);
  assert.deepEqual(calls[0].arguments,{query:'cafe',latitude:12.9352,longitude:77.6245});
  assert.deepEqual(calls[1].arguments.restaurantIds,['abc']);
  assert.deepEqual(calls[2].arguments,{restaurantId:'abc',latitude:28.69,longitude:77.21});
  assert.deepEqual(calls[3].arguments,{restaurantId:'abc',date,latitude:28.69,longitude:77.21});
  await host('/api/disconnect',{});assert.equal((await host('/api/search',{})).status,401);
});
test('sold-out, missing and inconsistent availability are rejected',()=>{
  assert.throws(()=>unpack({isError:true}));
  assert.throws(()=>unpack({structuredContent:{statusCode:401,data:{}}}));
  assert.throws(()=>unpack({structuredContent:{success:true,data:{statusCode:400,data:{}}}}));
  assert.throws(()=>unpack({structuredContent:{success:false}}));
  assert.throws(()=>unpack({content:[{type:'text',text:'No data'}]}));
  assert.throws(()=>availableSlots({restaurantId:'wrong',slots:[]},'id',date));
  assert.deepEqual(availableSlots({restaurantId:'id',slots:[{...mockSlot,availableInventory:0},{...mockSlot,deals:[]},
    {...mockSlot,reservationTime:undefined},{...mockSlot,reservationTime:'unknown'},{...mockSlot,reservationTime:Date.now()+6*86400000},
    {...mockSlot,reservationTime:Date.now()-5000},{...mockSlot,dateStr:'2020-01-01'}]},'id',date),[]);
});
test('a separate guest can see only necessary fields, pick once, and cannot read the host session',async()=>{
  const app=createApp(origin),host=browser(app),guest=browser(app);
  const menu={place:'Cafe',slot:'Thu',host:'A',includes:'Meal',extra:90,cap:2000,
    dishes:[{name:'one',price:500,photo:0,veg:true},{name:'two',price:350,photo:1,veg:true}]};
  const share=await (await host('/api/share',menu)).json();
  const key=new URL(share.link).hash.slice(1);
  const response=await (await guest('/api/invitation',{key})).json();
  assert(!('cap' in response));assert(!('price' in response.dishes[0]));
  assert.equal((await guest('/api/respond',{key,choice:2,side:true})).status,400);
  assert.equal((await guest('/api/respond',{key,choice:1,side:true})).status,200);
  assert.equal((await guest('/api/respond',{key,choice:0,side:false})).status,409);
  assert.equal((await (await guest('/api/replies',{})).json()).answer,null);
  assert.deepEqual((await (await host('/api/replies',{})).json()).answer,{choice:1,side:true});
  await host('/api/end',{});assert.equal((await guest('/api/invitation',{key})).status,410);
  assert.equal((await host('/campus.csv')).status,404);assert.equal((await host('/server/app.mjs')).status,404);
  assert.equal((await app.handle(new Request(origin+'/api/login',{method:'POST',headers:{origin:'https://example.org'}}))).status,403);
  for(const file of ['/','/assets/mark.svg','/site.css','/assets/birthday.png','/assets/dishes.png','/assets/Geist.woff2','/lab.html','/assets/places.png','/assets/mains.png','/menu.js','/ordinary.js','/offers.js','/ordinary.html','/study.html','/study.js','/cake.cjs','/assets/extras.png','/guest.html'])assert.equal((await guest(file)).status,200);
});
test('invitation service rejects a duplicate cake or an unsuitable bakery even for a direct request',async()=>{
  const app=createApp(origin),host=browser(app),guest=browser(app);
  const base={place:'Cafe',slot:'Thu',host:'A',includes:'Main',extra:90,
    cakeContext:{id:1,at:Date.now()+3600000},dishes:[{name:'one',photo:0,veg:true}]};
  for(const own of [true,false]){
    const data=await (await host('/api/share',{...base,hostCake:own?'house':null})).json();
    const response={key:new URL(data.link).hash.slice(1),choice:0,side:false};
    assert.equal((await guest('/api/respond',{...response,gift:'caramel'})).status,400);
    assert.equal((await guest('/api/respond',{...response,gift:'berry'})).status,own?400:200);
  }
});

import {frequency} from '../server/frequency.mjs';
test('count distinct, known completed orders in 90 days, excluding active and invalid histories',()=>{
  const now=Date.parse('2026-12-22T20:00:00+05:30');
  const order={orderId:'a',orderStatus:'DELIVERED',orderedTime:'22 Dec 2026, 5:00 PM',isActiveOrder:false};
  const rows=[order,order,{...order,orderId:'b',orderedTime:now-90*86400000},
    {...order,orderId:'c',orderedTime:now-90*86400000-1},{...order,orderId:'d',orderDeliveryStatus:'Refunded'},
    {...order,orderId:'e',isActiveOrder:true},{...order,orderId:'f',orderedTime:'?'},
    {...order,orderId:'g',orderedTime:now+5000},{...order,orderId:'h',orderStatus:'Processing'}];
  assert.deepEqual(frequency(rows,now),{completed:2,examined:9,skipped:7});
  assert.throws(()=>frequency(Array(16).fill(order)));
});
test('Food SDK auth, consent, opaque address options and one-use count, isolated from Dineout',async()=>{
  const requests=[];
  async function foodRemote(url,init){
    const req=new Request(url,init);
    const path=new URL(req.url).pathname;
    if(path.startsWith('/.well-known/')&&path.endsWith('/food'))return new Response(null,{status:404});
    if(path==='/.well-known/oauth-protected-resource')return Response.json({resource:base+'/food',authorization_servers:[base]});
    if(path!=='/food')return remote(url,init);
    assert.equal(req.headers.get('authorization'),'Bearer fixture-access');
    if(req.method==='GET')return new Response(null,{status:405});
    const {id,method,params}=await req.json();
    const reply=result=>Response.json({jsonrpc:'2.0',id,result});
    if(method==='initialize')return reply({protocolVersion:params.protocolVersion,serverInfo:{name:'mock',version:'1.0'},capabilities:{tools:{}}});
    if(method==='notifications/initialized')return new Response(null,{status:202});
    if(method==='tools/list')return reply({tools:['get_addresses','get_food_orders','place_order'].map(name=>({name,inputSchema:{type:'object'}}))});
    assert.equal(method,'tools/call');requests.push(params);
    const data=params.name==='get_addresses'?{addresses:[{id:'private-id',addressCategory:'HOME',addressLine:'private street',phoneNumber:'private number'}],pagination:{hasMore:true}}:
      {orders:[{orderId:'private order',isActiveOrder:false,orderStatus:'COMPLETED',orderedTime:new Date(Date.now()-86400000).toISOString()}]};
    return reply({content:[],structuredContent:{success:true,data}});
  }
  const host=browser(createApp(origin,(o,_,service)=>oauth(o,foodRemote,service)));
  assert.equal((await host('/api/food-options',{page:1})).status,401);
  const login=new URL((await (await host('/api/food-login',{})).json()).url);
  expectedChallenge=login.searchParams.get('code_challenge');
  const r=await host('/callback?state='+login.searchParams.get('state')+'&code=test');
  assert.equal(r.headers.get('Location'),origin+'/#food-connected');
  assert.deepEqual(await (await host('/api/status',{})).json(),{connected:false,food:true});
  assert.equal(requests.length,0);
  const opts=await (await host('/api/food-options',{page:1})).json();
  assert(opts.more);assert(!JSON.stringify(opts).includes('private'));assert.equal(opts.options[0].label,'1 · home');
  const result=await (await host('/api/food-count',{key:opts.options[0].key})).json();
  assert.deepEqual(result,{completed:1,examined:1,skipped:0});
  assert.deepEqual(requests.map(({name,arguments:args})=>[name,args]),[
    ['get_addresses',{page:1,pageSize:10}],['get_food_orders',{addressId:'private-id',orderCount:15}]]);
  assert.equal((await host('/api/food-count',{key:opts.options[0].key})).status,401);
  assert.deepEqual(await (await host('/api/status',{})).json(),{connected:false,food:false});
});
