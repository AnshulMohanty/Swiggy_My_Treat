import catalog from '../catalog.cjs';
import Cakes from '../cake.cjs';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { indiaDate, oauth } from './dineout.mjs';

const files = new Set(('index.html planner.html studio.css studio.js party.js pitch3d.js story.js spark.js assets/three.min.js assets/feast.png assets/ecfood.png assets/sides.png catalog.cjs guest.html guest.js lab.html lab.js lab.css ordinary.html ordinary.js study.html study.js data.js app.js '+
  'site.css cake.cjs plans.js menu.js offers.js assets/extras.png assets/mark.svg assets/birthday.png assets/mains.png assets/places.png assets/dishes.png assets/Geist.woff2').split(' '));
const types = {html:'text/html; charset=utf-8', css:'text/css', js:'text/javascript; charset=utf-8',cjs:'text/javascript; charset=utf-8',
  svg:'image/svg+xml', png:'image/png', woff2:'font/woff2'};
const message = (error,status=400) => Response.json({error},{status});
const validText = (s,n=100) => typeof s==='string' && s.trim().length && s.length<=n;

// Rebuild an allowlisted payload so the receiver gets no covered prices or private cap.
function publicMenu({place, slot, dishes, extra, includes, host, canExtra, cakeContext, hostCake}) {
  if (![place,slot,includes,host].every(v=>validText(v,180)) || !Array.isArray(dishes) ||
      ![1,2,3].includes(dishes.length) || !Number.isInteger(extra) || extra<1 || extra>5000 ||
      !dishes.every(d=>d && validText(d.name) && typeof d.veg==='boolean' && Number.isInteger(d.photo) && d.photo>=-1 && d.photo<=26)) return;
  const ctx=cakeContext&&{id:cakeContext.id,at:cakeContext.at,strict:!!cakeContext.strict};
  if(hostCake&&!Cakes.find(ctx,hostCake))return;
  const giftContext=!hostCake&&Cakes.routes(ctx).length?ctx:null;
  return {place,slot,extra,includes,host,giftContext,canExtra:canExtra!==false,dishes:dishes.map(({name,veg,photo})=>({name,veg,photo}))};
}

function allowedItem(v,i,veg,strict){
  const item=Number.isInteger(i)&&v.items[i];
  return !!item&&(!veg||item[2]===true)&&(!strict||item[3]>=4.5);
}
export function createApp(origin, makeOAuth=oauth) {
  const sessions = new Map(), invites = new Map();
  const drop = s => {
    invites.delete(s.invite);
    s.invite = undefined;
    s.client?.close().catch(()=>{});
    s.food?.close().catch(()=>{});
    s.food = s.client = s.login = undefined;
  };
  function prune() {
    for (const [id,s] of sessions) if (s.touched+3600000<Date.now()) {drop(s); sessions.delete(id)}
    for (const [key,v] of invites) if(v.expires<=Date.now()) invites.delete(key);
  }
  async function handle(request) {
    const url=new URL(request.url);
    const page=url.pathname;
    if(url.origin!==origin) return message('Use localhost.',403);
    if(request.method==='GET' && page!=='/callback') {
      const file=/^\/(?:host(?:\/(?:\d+|invite|review))?|friend|deck)?\/?$/.test(page)?'index.html':page.slice(1);
      if(file==='index.html'){
        const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
        return new Response(html.replaceAll('src="','src="/').replaceAll('href="assets/','href="/assets/').replaceAll('href="site.css','href="/site.css').replaceAll('href="studio.css','href="/studio.css'),{headers:{'Content-Type':types.html}});
      }
      if(!files.has(file)) return message('Missing page.',404);
      return new Response(await readFile(new URL('../'+file,import.meta.url)),{headers:{'Content-Type':types[file.split('.').pop()]}});
    }
    prune();
    let id=request.headers.get('cookie')?.match(/(?:^|;\s*)treatId=([\w-]+)/)?.[1];
    let s=sessions.get(id);
    if(page==='/callback' && request.method==='GET'){
      const back=part=>Response.redirect(origin+'/#'+part,303);
      if(!s?.login || s.login.state!==url.searchParams.get('state') || s.until<Date.now()) return back('signin-failed');
      const flow=s.login;
      s.login=undefined;
      const food=s.loginService==='food';
      try {
        const client=await flow.finish(url.searchParams.get('code'));
        if(food)s.food=client;else s.client=client;
        return back(food?'food-connected':'connected');
      } catch {return back(food?'food-failed':'signin-failed')}
    }
    if (request.method!=='POST' || request.headers.get('origin')!==origin ||
        request.headers.get('content-type')!=='application/json') return message('Use the local app.',403);
    let body;
    try {body=await request.json()} catch {return message('Invalid JSON.')}
    if(!body || typeof body!=='object') return message('Invalid payload.');
    if(!s) {
      id=randomUUID();
      s={};
      sessions.set(id,s);
    }
    s.touched=Date.now();
    const ok=payload=>Response.json(payload,{headers:{'Set-Cookie':'treatId='+id+'; Path=/; HttpOnly; SameSite=Lax'}});
    if(page==='/api/status') return ok({connected:!!s.client,food:!!s.food});
    if(page==='/api/disconnect') { drop(s); sessions.delete(id); return Response.json({connected:false}) }
    if(page==='/api/party-share'){
      const {id,person,at,expiry,ids,extras,strict,veg,hostCake}=body;
      const v=Number.isInteger(id)&&catalog[id],now=Date.now();
      if(!v||v.deliveryOnly||!validText(person,20)||!Number.isSafeInteger(expiry)||expiry<=now||expiry>now+900000||
         !Number.isSafeInteger(at)||at<=now||at>8e15||![strict,veg].every(a=>typeof a==='boolean')||
         !Array.isArray(ids)||!ids.length||ids.length>12||ids.length!==new Set(ids).size||
         !Array.isArray(extras)||extras.length>32||
         [...ids,...extras].some(i=>!allowedItem(v,i,veg,strict))||
         (hostCake&&!Cakes.find({id:id+9,at,strict},hostCake)?.external))return message('Check the invitation.');
      invites.delete(s.invite);s.invite=randomUUID();
      invites.set(s.invite,{party:true,menu:{id,ids,extras,person,veg,strict,hostCake:!!hostCake,at,expiry},expires:Math.min(expiry,at)});
      return ok({link:origin+'/friend#invite-'+s.invite});
    }
    if(page==='/api/party-get'||page==='/api/party-answer'){
      const invite=invites.get(body.key);
      if(!invite?.party)return message('Link expired or unavailable.',410);
      if(invite.answer)return message('The seat already has a reply.',409);
      const m=invite.menu;
      if(page==='/api/party-get')return ok(m);
      const {pick,own,gift}=body;
      if(!m.ids.includes(pick)||!Array.isArray(own)||own.length>12||new Set(own).size!==own.length||
          own.some(i=>i===pick||!allowedItem(catalog[m.id],i,m.veg,m.strict))||
          gift!=null&&(m.hostCake||!Cakes.find({id:m.id+9,at:m.at,strict:m.strict},gift)?.external))return message('Choose an available dish and extras.');
      invite.answer={pick,own,gift};return ok({received:true});
    }
    if(page==='/api/share') {
      const menu=publicMenu(body);
      if(!menu)return message('Check the invitation details.');
      invites.delete(s.invite);
      s.invite=randomUUID();
      invites.set(s.invite,{menu,expires:Date.now()+15*60000});
      return ok({link:origin+'/guest.html#'+s.invite});
    }
    if(page==='/api/end'){invites.delete(s.invite);s.invite=undefined;return ok({closed:true})}
    if(page==='/api/replies') {
      const invite=invites.get(s.invite);
      return ok({answer:invite?.answer??null,expired:!invite});
    }
    if(page==='/api/invitation'||page==='/api/respond'){
      const invite=invites.get(body.key);
      if(!invite||invite.party)return message('This invitation has expired.',410);
      if(invite.answer)return message('A meal was already picked for this seat.',409);
      if(page==='/api/invitation')return ok(invite.menu);
      if(!Number.isInteger(body.choice)||!invite.menu.dishes[body.choice]||typeof body.side!=='boolean'||(body.side&&!invite.menu.canExtra))return message('Pick one meal.');
      if(body.gift!=null&&!Cakes.find(invite.menu.giftContext,body.gift))return message('Cake unavailable for this meal. Pick another or turn it off.');
      invite.answer={choice:body.choice,side:body.side,...(body.gift?{gift:body.gift}:{})};
      return ok({received:true});
    }
    try {
      if(page==='/api/login'||page==='/api/food-login') {
        const food=page==='/api/food-login';
        if(food?s.food:s.client)return message('Already connected.');
        s.loginService=food?'food':'dineout';
        s.login=makeOAuth(origin,undefined,s.loginService);
        const consent=await s.login.begin();
        s.until=Date.now()+300000;
        return ok({url:consent});
      }
      if(page.startsWith('/api/food-')){
        if(!s.food)return message('Connect Swiggy Food to continue.',401);
        if(page==='/api/food-close'){
          const client=s.food;s.food=undefined;await client.close().catch(()=>{});return ok({closed:true});
        }
        if(page==='/api/food-search'&&validText(body.query,80))return ok(await s.food.search(body.query.trim()));
        if(page==='/api/food-menu'&&validText(body.key)&&Number.isInteger(body.page)&&body.page>=1&&body.page<=100&&
          typeof body.query==='string'&&body.query.length<=80&&Number.isInteger(body.offset)&&body.offset>=0&&body.offset<=10000)return ok(await s.food.menu(body));
        if(page==='/api/food-options'&&Number.isInteger(body.page)&&body.page>=1&&body.page<=1000)
          return ok(await s.food.addresses(body.page));
        if(page==='/api/food-count'&&validText(body.key)){
          const client=s.food;
          s.food=undefined;
          try {return ok(await client.count(body.key))}
          finally{await client.close().catch(()=>{})}
        }
        return message('Check the selected location.');
      }
      if(!s.client)return message('Connect your Swiggy account first.',401);
      if(page==='/api/search'){
        if(!validText(body.query,60)||!['ecity','delhi','mumbai','bengaluru','indiranagar','church'].includes(body.area))return message('Choose a neighbourhood and one search term.');
        return ok(await s.client.search({area:body.area,query:body.query.trim()}));
      }
      if(page==='/api/slots') {
        if(!validText(body.id)||!/^\d{4}-\d{2}-\d{2}$/.test(body.date)|| !Number.isFinite(Date.parse(body.date)) ||
            indiaDate(Date.parse(body.date))!==body.date || body.date<indiaDate())return message('Choose a restaurant and valid date in India.');
        return ok(await s.client.slots({id:body.id,date:body.date}));
      }
      return message('Unknown request.',404);
    } catch {
      return message('Swiggy could not complete this request. Check the network or reconnect.',502);
    }
  }
  return {handle,prune};
}
