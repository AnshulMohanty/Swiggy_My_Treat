'use strict';
const view=(id,html)=>$(id).innerHTML=html,text=(id,val)=>$(id).textContent=val,on=(id,fn)=>$(id).onclick=fn;
const button=(id,label,cls)=>`<button id="${id}" class="${cls}">${label}</button>`;
const formatRow=(label,val)=>`<div class="line"><span>${esc(label)}</span><strong>${esc(val)}</strong></div>`;
const blank=()=>{$('panel').close();view('body','')};
function modal(title,html){
  text('panelTitle',title);view('body',html);
  if(!$('panel').open)$('panel').showModal();
  $('panel').scrollTop=0;
}
let alarm;
function toast(msg){text('toast',msg);$('toast').hidden=false;clearTimeout(alarm);alarm=setTimeout(()=>$('toast').hidden=true,3200)}
view('close',icon('close'));on('close',blank);
$('panel').addEventListener('click',e=>{if(e.target===$('panel')&&e.clientX<$('panel').getBoundingClientRect().left)blank()});
const venues=Treat.venues;
const dayIn=(n=0)=>new Date(Date.now()+19800000+n*86400000).toISOString().slice(0,10);
let date=dayIn(2),time='4:00 PM',venue=null,plan=null;
offerCoords.ecity=[12.8452,77.6602];
const fullDate=()=>new Date(date+'T12:00:00+05:30').toLocaleDateString('en-IN',{day:'numeric',month:'short',timeZone:'Asia/Kolkata'})+' · '+time;
const at=()=>Date.parse(date+'T'+(time==='4:00 PM'?'16:00':'17:30')+':00+05:30');
const act=(a,label,cls='',more='')=>`<button class="${cls}" data-do="${esc(a)}" ${more}>${label}</button>`;
const art=(i,cls='')=>i>=43?`<span aria-hidden="true" class="tile ${cls}"><i class="sideArt" style="background-position:${(i-43)%4*100/3}% ${Math.floor((i-43)/4)*100/3}%"></i></span>`:i>=16?`<span aria-hidden="true" class="tile ${cls}"><i class="variety sheet${Math.floor((i-16)/9)}" style="background-position:${(i-16)%3*50}% ${Math.floor((i-16)%9/3)*50}%"></i></span>`:i<0?`<span class="tile placeholderIcon ${cls}">${icon('food',23)}</span>`:`<span aria-hidden="true" class="tile ${cls}"><i style="background-position:${i%4*100/3}% ${Math.floor(i/4)*100/3}%"></i></span>`;
const diet=d=>d.veg==null?'':`<i class="dietIcon ${d.veg?'leaf':''}" aria-label="${d.veg?'Vegetarian':'Non-vegetarian'}"></i>`;
const tags=d=>`${diet(d)} ${d.rating?`<span class="ratingText">★ ${d.rating.toFixed(1)}</span>`:''}`;
const link=(route,label,cls='')=>`<a class="${cls}" data-go="${route}" href="${href(route)}">${label}</a>`;
const single=document.documentElement.dataset.single==='true';
const href=r=>local?'/'+r:'#/'+r;
const routeNow=()=>local?location.pathname.slice(1):location.hash.replace(/^#\/?/,'');
const classic=hash=>(local?'/':'')+'planner.html'+hash;
const classicLink=(hash,label,cls='')=>(hash==='#ecity'&&!local||single)?act('classic:'+hash,label,cls):`<a class="${cls}" target="_blank" rel="noopener" href="${hash==='#ecity'?'/planner.html?'+new URLSearchParams({q:current?.v.name||'California Burrito',day:date})+hash:classic(hash)}">${label}</a>`;
const ext=(href,label)=>`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`;
const config={n:4,cap:2000,veg:false,strict:false,stars:false,complete:false,dine:false,person:'Anaya'};
let route='',current=null,locked=null,picks=[],added=[],friend=null,outsideKey='',invite='',timer=0,stopMotion=()=>{},savedSeat=false;
let findText='',category='All',menuText='',menuCategory='All',shown=12,connected=false,finished=false;
const names=['You','Riya','Dev','Aarav','Meera','Kabir','Sai','Isha'];
const groups=ids=>[...new Set(ids)].map(i=>[i,Treat.countOf(ids,i)]);
const refreshInput=()=>offerInputs('ecity');
const basePlan=v=>({...config,v,extras:[],cake:null,inputs:refreshInput()});
const ctx=p=>({id:9+p.v.id,at:p.at||at(),strict:p.strict});
const cakes=p=>Cakes.routes(ctx(p)).filter(c=>c.external&&!c.reason);
const cityQuote=p=>Treat.calc(p);
function resetInvite(){
  if(invite&&local)api('end').catch(()=>{});
  clearInterval(timer);tableMode=personalMode='match';invite='';locked=null;friend=null;outsideKey='';savedSeat=false;picks=[];added=[];finished=false;
}
function go(r,replace=false){
  blank();
  if(!local&&location.protocol==='file:'&&location.hash!==href(r)){
    if(replace)location.replace(href(r));else location.hash=href(r);return;
  }
  if(routeNow()!==r)history[replace?'replaceState':'pushState']({},'',href(r));
  loadRoute();
}
function navigation(){
  const guest=route==='friend'&&outsideKey;
  const glyph=`<svg width="40" height="40" class="logoGlyph" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="13" fill="#ff5200"/><g transform="translate(6 6) scale(1.5)" fill="white"><path d="M12 24Q10.3 22 8 18.4c-.55-.9-.85-1.5-.75-1.75.2-.51 3.36-.72 4.32-.32.31.13.31.31.31.46l-.02 1.55a.45.45 0 1 0 .9 0v-2.88q0-.34-.35-.37c-2.54 0-5.62.13-6.08-.17C5.43 14.33 3.9 10.4 3.9 8.1a8.12 8.12 0 0 1 16.2-.91c.09 1-5.3 1.23-6.4.93q-.2-.04-.2-.28V5a.45.45 0 1 0-.9 0v3.86q0 .33.3.33h3.35c2.91 0 3.68.52 3.37 1.97C18.6 16.73 12.24 23.8 12 24Z"/></g></svg><span>My <em>Treat</em></span>`;
  const tab=(r,label)=>link(r,label,(r?route.startsWith(r):route==='')?'active':'');
  view('mast',`<div class="shell topbar">${link('',glyph,'wordmark')}
  <nav>${tab('','Home')}${tab('deck','Pitch Deck')}${guest?'':tab('host','Host')+tab('friend','Friend')}</nav>
  ${guest?'<span class="trust">Private invite</span>':act('connect',icon('pin',16)+'<span>Swiggy MCP</span><i class="lamp '+(foodConnected||connected?'lit':'')+'"></i>','liveBtn','aria-label="Swiggy MCP connections"')}</div>`);
  view('foot',`<div class="shell footline"><span>My Treat &nbsp; / &nbsp; Food for Thought 2.0</span><span>Independent prototype · No orders, reservations or charges</span></div>`);
}
function openClassic(hash){
  if(hash==='#ecity'){
    modal('Connect with the local app','<div class="stack"><p>Start My Treat.command on this Mac. The local server handles Swiggy sign-in and keeps credentials off the invitation.</p><a class="cta" href="http://localhost:42568/planner.html#ecity">Open local Dineout ↗</a></div>');
  }else go('classic');
}
function loadRoute(){
  route=routeNow().replace(/\/+$/,'');
  if(single&&route==='classic'){
    blank();stopMotion();navigation();
    view('main','<iframe id="classic" title="Other Bengaluru neighbourhoods"></iframe>');
    $('classic').srcdoc=window.plannerDoc();
    window.scrollTo(0,0);return;
  }
  if(!/^(host(?:\/(?:\d+|review|invite))?|friend|deck|)$/.test(route))route='';
  if(route==='friend'&&local&&location.hash.startsWith('#invite-')){
    outsideKey=location.hash.slice(8);receive(outsideKey);return;
  }
  if(outsideKey){outsideKey='';friend=null}
  if(/^host\/\d+$/.test(route)){
    const v=venues[Number(route.split('/')[1])];
    if(!v){go('host',true);return}
    if(current?.v!==v){resetInvite();makePlan(v)}
  }
  if(route==='friend'&&friend?.sample&&expired(friend))resetInvite();
  if(route==='friend'&&!friend){
    if(!locked){
      if(at()<=Date.now())date=dayIn(2);
      const sample={...basePlan(venues[0]),n:4,cap:2000,veg:false,strict:false,inputs:pricingInputs('ecity')};
      const samplePlan=Treat.combinations(sample).find(c=>c.title==='Drinks for everyone')||Treat.combinations(sample)[0];
      lock(samplePlan,true);
    }else friend=guestData(locked);
  }
  if((route==='host/invite'||route==='host/review')&&!locked){go('host',true);return}
  if(route==='host/review'&&!savedSeat){go('host/invite',true);return}
  render();window.scrollTo(0,0);
}
window.addEventListener(local?'popstate':'hashchange',loadRoute);
if(local)window.addEventListener('focus',async()=>{
  try{const status=await api('status');foodConnected=status.food;connected=status.connected;navigation()}catch{}
});
function syncRails(){
  if(!window.document)return;
  document.querySelectorAll('.railNav').forEach(nav=>{
    const rail=document.querySelector('.'+nav.dataset.rail);
    if(!rail)return;
    const arrows=nav.querySelectorAll('button');
    const check=()=>{
      const end=rail.scrollWidth-rail.clientWidth;
      nav.hidden=end<=1;
      arrows[0].disabled=rail.scrollLeft<1;
      arrows[1].disabled=rail.scrollLeft>=end-1;
    };
    check();rail.onscroll=check;
  });
}
window.addEventListener('resize',syncRails);
function render(){
  queueMicrotask(syncRails);
  stopMotion();stopMotion=()=>{};navigation();
  document.title=({'':'My Treat','host':'Plan a treat','friend':'Your invitation','deck':'Pitch Deck · My Treat'})[route]||'My Treat · Host';
  if(!route){view('main',homePage());stopMotion=celebrate($('scene'));return}
  if(route==='deck'){stopMotion=mountPitch();return}
  if(route==='host'){view('main',discovery());return}
  if(route==='friend'){view('main',friendPage());return}
  if(route==='host/invite'){view('main',invitePage());return}
  if(route==='host/review'){view('main',reviewPage());return}
  if(current){current.inputs=refreshInput();view('main',menuPage())}
}
function searchBox(id,label,value=''){
  return `<label class="findField">${icon('search',19)}<input id="${id}" value="${esc(value)}" type="search" placeholder="${label}" aria-label="${label}"></label>`;
}
function contextBar(){
  return `<div class="setup">
    ${act('setup',icon('cash')+`<span><small>Host budget</small><b>${money(config.cap)}</b></span>`+icon('edit',15))}
    ${act('setup',icon('seat')+`<span><small>Including you</small><b>${config.n} people</b></span>`+icon('down',15))}
    ${act('setup',icon('clock')+`<span><small>Table time · IST</small><b>${fullDate()}</b></span>`+icon('down',15))}
    ${act('offers',icon('gift')+'<span><small>Dynamic offer</small><b>See savings</b></span>'+icon('forward',15),'seeSpend')}</div>`;
}
function discovery(){
  return `<section class="shell pageTop"><div class="kicker">${icon('pin',16)} Electronic City · Bengaluru</div>
  <div class="row leadTitle"><h1>Where’s the party?</h1>${classicLink('','Other neighbourhoods '+icon('forward',16),'quiet')}</div>
  ${contextBar()}
  <div class="filters">${searchBox('findText','Search restaurants or dishes',findText)}
  ${[['veg','Veg only'],['stars','Restaurants 4.5+'],['strict','Dishes 4.5+'],['complete','Full snapshots'],['dine','Dineout listed']].map(([id,name])=>act('filter:'+id,(config[id]?icon('check',15):'')+name,'chip','aria-pressed="'+config[id]+'"')).join('')}</div>
  <div class="scroller genres">${['All','Burgers','Biryani','Pizza','Café','Desserts','South Indian'].map(k=>act('cat:'+k,k,'pills',`aria-pressed="${category===k}"`)).join('')}</div>
  <div id="grid">${grid()}</div></section>`;
}
const recCache=new Map();
function recommendations(p){
  const key=JSON.stringify([p.v.id,p.n,p.cap,p.person,p.veg,p.strict,p.inputs,p.cake?.key,p.cake?.window,date,time]);
  if(!recCache.has(key)){if(recCache.size>120)recCache.clear();recCache.set(key,Treat.combinations(p))}
  return recCache.get(key);
}
function grid(){
  const pattern=({Burgers:/burger|whopper/i,Biryani:/b[iy]ri?yani|biriyani|andhra/i,Pizza:/pizza/i,Café:/caf|coffee|tea |chai/i,Desserts:/dessert|ice cream|waffle|cake|shake/i,'South Indian':/south indian|dosa|idli/i})[category];
  const rows=[];
  const q=findText.trim().toLowerCase();
  for(const v of venues){
    const p=basePlan(v);
    if(config.stars&&!(v.stars>=4.5)||config.complete&&!v.expected||config.dine&&!v.dineout)continue;
    const matches=d=>Treat.allowed(d,p);
    if(pattern&&!pattern.test(v.cuisine)&&!v.dishes.some(d=>matches(d)&&pattern.test(d.name)))continue;
    if(q&&![v.name,v.cuisine].some(x=>x.toLowerCase().includes(q))&&!v.dishes.some(d=>matches(d)&&d.name.toLowerCase().includes(q)))continue;
    const c=recommendations(p)[0];
    if(!c)continue;
    const offer=c.q.discount;
    rows.push(link('host/'+v.id,`<div class="coverPic">${art(v.photo)}<div class="ribbon">${offer?money(offer)+' off':'Menu prices'}<span>${v.dishes.length} items</span></div></div>
      <div class="venueName"><h3>${esc(v.name)}</h3>${v.stars?`<span class="greenStar">★ ${v.stars.toFixed(1)}</span>`:''}</div>
      <small>${v.cuisine} · ${v.deliveryOnly?'Delivery only':v.expected?'Full snapshot':'Partial menu'}</small>
      <div class="priceSummary"><b>${money(c.q.max)} max</b><small>for ${p.n} ${icon('forward',14)}</small></div>`,'venueCard'));
  }
  return `<div class="row gridHead"><h2>${rows.length} ${rows.length===1?'menu':'menus'} within budget</h2><div class="gridTools">${q||config.dine||config.complete||config.strict||config.veg||config.stars||category!=='All'?act('resetFilters','Clear filters','quiet'):''}${act('sources','How prices work '+icon('help',15),'quiet')}</div></div>
  <small class="note">Electronic City · Sample totals and images · Check availability on Dineout</small>
  <div class="venueGrid">${rows.join('')}</div>${rows.length?'':empty('No matching plans','Try a larger budget, a broader search or fewer filters. Unrated dishes are excluded by the rating filter.',act('resetFilters','Reset filters','cta'))}`;
}
const empty=(title,s,action='')=>`<div class="emptyBlock"><h2>${title}</h2><p>${s}</p>${action}</div>`;
function makePlan(v,cake=null){
  const base={...basePlan(v),cake},chosen=recommendations(base)[0];
  current=chosen?{...chosen,ids:[...chosen.ids],extras:[...chosen.extras]}:{...base,title:'Custom selection',ids:[]};
  menuText='';menuCategory='All';shown=12;
}
function sourceLine(v){
 return `<div class="sourceNote">${ext(v.url,v.channel+' menu')} · ${v.when} · ${v.expected?'All '+v.expected+' published rows':'Partial listing'}<br>Listed base prices. Campus offers and dine-in totals are examples. Photos illustrate the food category.</div>`;
}
function recipe(p){
  if(!p.extras.length)return 'One choice each';
  return groups(p.extras).map(([i,n])=>n+' × '+p.v.dishes[i].name).join(', ');
}
function comboCards(p){
  const options=recommendations(p);
  return `<div class="comboScroll scroller">${options.map((o,i)=>act('bundle:'+i,`<span class="comboTag">${p.title===o.title?icon('check',15):icon(i?'gift':'food',15)} ${o.ids.length} choices</span><b>${o.title}</b><small>${esc(recipe(o))}</small><strong>${money(o.q.max)} max</strong>`,'preset',`aria-pressed="${p.title===o.title}"`)).join('')}</div>`;
}
const railNav=(rail)=>`<div class="railNav" data-rail="${rail}">${[-1,1].map(n=>act('scrollRail:'+rail+','+n,icon(n<0?'back':'arrow',16),'','aria-label="'+(n<0?'Previous':'More')+' suggestions"')).join('')}</div>`;
function pairingOptions(p){
 const list=Treat.pairings(p);
 if(!list.length)return '';
 return `<div class="pairBlock"><div class="row"><div><b>Room for a little more?</b><small>Optional · Fits every guest’s pick</small></div>${railNav('pairRail')}</div>
 <div class="scroller pairRail">${list.map(({d,qty,due,saving,reason})=>act('pair:'+d.id,`${art(d.pic)}<div><small>${reason}</small><b>${qty} × ${esc(d.name)}</b><span>+ ${money(due)}${saving>0?' · Save '+money(saving):''}</span></div>`,'pairChoice')).join('')}</div></div>`;
}
function menuPage(){
  const p=current,v=p.v,q=cityQuote(p);
  return `<section class="shell pageTop">
  ${link('host',icon('back',18)+' All restaurants','quiet')}
  <div class="shopBanner">${art(v.photo)}<div><h1>${esc(v.name)}</h1><p>${v.stars?`<span class="greenStar">★ ${v.stars}</span>`:''} ${v.cuisine} · Electronic City</p><small class="dataStamp">${v.channel} · ${v.when} · ${v.expected?'Full snapshot':'Partial menu'} · Demo offers</small></div>
  <div class="shopLinks"><span class="checks">${act('liveMenu','Check Food','quiet')}${checkSlotAction(v)}</span><div>${ext(v.url,'Source menu')}${v.dineout?' &nbsp; '+ext(v.dineout,'Dineout'):''}</div></div></div>
  ${v.deliveryOnly?`<p class="hintBlock">${ext(v.deliveryOnly,'Delivery only')} · Explore this menu. For a table, choose a dine-in venue.</p>`:''}
  ${contextBar()}
  <div class="cols"><div class="maincol">
    <div class="row"><h2>Choose a starting menu</h2>${railNav('comboScroll')}</div>
    <p>One pick each. Share any extra. ${act('resetPlan','Reset','quiet')}</p>
    ${comboCards(p)}${pairingOptions(p)}
    <div class="row dishTop"><h2>On the menu <span>${v.dishes.length}</span></h2>${act('setup','Filters '+icon('down',15),'quiet')}</div>
    ${searchBox('menuText','Find a dish or section',menuText)}
    <div class="scroller types">${['All','Covered',...new Set(v.dishes.map(d=>d.type))].map(t=>act('type:'+t,t,'chip',`aria-pressed="${t===menuCategory}"`)).join('')}</div>
    <div id="menuResults">${menuResults(p)}</div>${sourceLine(v)}</div>
    <aside class="paper order" id="bill">${checkout(p,q)}</aside>
  </div><div class="pocket">${act('jumpBack',icon('back',16)+' Menu','secondaryCTA')}${act('jumpBill',`<span>${q?money(q.max)+' max':'Choose a dish'}</span>Review plan ${icon('arrow',18)}`,'cta')}</div></section>`;
}
function menuResults(p){
 const needle=menuText.trim().toLowerCase();
 const dishes=p.v.dishes.filter(d=>Treat.allowed(d,p)&&(d.name+' '+d.section).toLowerCase().includes(needle)&&
   (menuCategory==='All'||(menuCategory==='Covered'?p.ids.includes(d.id):menuCategory===d.type)));
 return `<div class="smallbar"><small>${dishes.length} dishes · Select up to 12 choices or share any item</small></div>`+
  (dishes.slice(0,shown).map(d=>itemLine(p,d)).join('')+(shown<dishes.length?act('moreItems','Show more · '+(dishes.length-shown)+' left','outlineBtn wide'):'')||empty('No dishes found','Change your search or dish filters.',act('clearMenu','Clear','quiet')));
}
function itemLine(p,d){
 const selected=p.ids.includes(d.id),n=Treat.countOf(p.extras,d.id);
 return `<article class="foodLine" id="dish${d.id}">${art(d.pic)}<div class="grow"><small>${tags(d)} ${esc(d.section)}</small><b>${esc(d.name)}</b><strong>${money(d.price)}</strong></div>
 <div class="foodActions">${act('toggle:'+d.id,selected?'✓ Covered':'Offer choice','outlineBtn',`aria-pressed="${selected}"`)}
 ${n?counter('shared',d.id,n):act('shared+:'+d.id,'+ For table','textBtn')}</div></article>`;
}
const counter=(key,i,n)=>`<div class="stepper">${act(key+'-:'+i,'−','','aria-label="Remove one"')}<b>${n}</b>${act(key+'+:'+i,'+','','aria-label="Add one"')}</div>`;
function vAction(p,ok){
 return p.v.deliveryOnly?act('dineOnly','See dine-in options '+icon('arrow',18),'cta wide'):act('lock','Create invitation '+icon('arrow',18),'cta wide',ok?'':'disabled');
}
function checkout(p,q){
 const ok=q?.fits;
 return `<div class="row"><h2>Your treat</h2><span class="trust">${icon('lock',13)} Private</span></div>
 <small>${p.n} people · ${p.ids.length} choices each</small>
 <details class="choiceList" ${p.ids.length===0?'open':''}><summary>Review covered choices</summary><div class="selectedList">${p.ids.map(i=>act('toggle:'+i,esc(p.v.dishes[i].name)+icon('close',14),'mini')).join('')||'<small>Offer at least one choice.</small>'}</div></details>
 ${groups(p.extras).map(([i,n])=>`<div class="compact"><span>${esc(p.v.dishes[i].name)}</span>${counter('shared',i,n)}</div>`).join('')}
 ${p.v.deliveryOnly?'':(p.strict?'<small>Outside cakes have no verified rating.</small>':act('hostCake',icon('cake',18)+(p.cake?'Change cake · '+money(p.cake.total):'Add a cake')+icon('forward',15),'cakeBtn'))}
 ${q?`<div class="receipt">${formatRow('Most for '+p.n+' picks',money(paise(q.full-q.shared)))}${q.shared?formatRow('For the table',money(q.shared)):''}${p.cake?formatRow('Cake incl. delivery',money(p.cake.total)):''}
 ${act('offers',icon('gift',17)+' My Treat offer '+icon('help',14)+'<strong>'+(q.discount?'−'+money(q.discount):'No subsidy')+'</strong>','explain')}</div>
 <div class="totalRow"><span>Maximum bill</span><b>${money(q.max)}</b></div>
 <div class="budgetLine"><i style="width:${Math.min(100,q.max/p.cap*100)}%;background:${ok?'#078052':'#b83225'}"></i></div>
 <small class="${ok?'okText':'badText'}">${ok?money(paise(p.cap-q.max))+' left in your '+money(p.cap)+' budget':money(paise(q.max-p.cap))+' over budget. Remove an item or change the budget.'}</small>`:''}
 ${vAction(p,ok)}
 <small>${p.v.deliveryOnly?'Price illustration only. No table or invitations.':'Pay for actual picks. The demo price locks for 15 min. No payment or booking.'}</small>${q?ledger(q.worst,q):''}`;
}
function ledger(f,q){
 return `<details class="ledger"><summary>${q&&'worst' in q?'Check the lowest bill':'See the economics'}</summary>
 <small>Proposed pilot · Contribution per attended group</small>${formatRow('Café funds',money(f.merchant))}${formatRow('Platform funds',money(f.swiggy))}
 ${formatRow('Platform fee · 8%',money(f.fee))}${formatRow('Swiggy contribution',money(f.platform))}${formatRow('Café contribution',money(f.cafe))}
 <small>35% food cost, 1% processing, reserves and displaced trade included. ${q&&!q.marginOK?'Below the promotion floor. List prices only.':''}</small></details>`;
}

function openConfig(){
  const mark=val=>val?'checked':'';
  modal('Plan your treat',`<form class="stack" id="settings">
    <label>Your first name<input name="person" value="${esc(config.person)}" maxlength="20" required></label>
    <div class="offerFields"><label>Budget · ₹<input type="number" name="cap" min="1" max="50000" value="${config.cap}" required></label><label>People including you<select name="n">${[4,5,6,7,8].map(n=>'<option '+(config.n===n?'selected':'')+'>'+n+'</option>').join('')}</select></label></div>
    <div class="offerFields"><label>Date<input required type="date" name="day" min="${dayIn()}" value="${date}"></label><label>Sitting · IST<select name="time">${['4:00 PM','5:30 PM'].map(t=>'<option '+(t===time?'selected':'')+'>'+t+'</option>').join('')}</select></label></div>
    <label class="settingLine">Vegetarian choices only<input type="checkbox" name="veg" ${mark(config.veg)}></label>
    <label class="settingLine">Only dishes rated 4.5+<input type="checkbox" name="strict" ${mark(config.strict)}></label>
    <small>Unverified items are excluded by the relevant filter. Changes rebuild suggestions for your group and clear custom picks.</small>
    <span class="badText" id="formErr"></span><button class="cta wide">Show my options</button></form>`);
  $('settings').onsubmit=e=>{
    e.preventDefault();const data=new FormData(e.target),newDate=data.get('day'),newTime=data.get('time');
    if(!data.get('person').trim()||Date.parse(newDate+'T'+(newTime==='4:00 PM'?'16:00':'17:30')+':00+05:30')<=Date.now()){
      text('formErr','Enter a name and select a future sitting.');return;
    }
    resetInvite();date=newDate;time=newTime;
    Object.assign(config,{person:data.get('person').trim(),n:+data.get('n'),cap:+data.get('cap'),veg:data.has('veg'),strict:data.has('strict')});
    if(current)makePlan(current.v);blank();render();
  };
}
function cityPricing(){
  const p=route==='host'?venues.map(v=>recommendations(basePlan(v))[0]).find(Boolean):current;
  if(!p){toast('Choose a menu that fits your group first.');return}
  window.cityOffer={count:p.n,venue:p.v,medians:Treat.medians,score:inputs=>{
    const fit=Treat.calc(p,inputs);
    return {fit,options:fit?[fit]:[],reason:'Choose at least one dish.'};
  },save:areaInputs=>resumeFood('count',areaInputs)};
  openOffers('ecity');
}
function cakePicker(p){
 modal('A cake for the table',`<div class="stack"><p>One payer per cake. These sample bakery routes arrive within five minutes of your sitting.</p>
 ${cakes(p).map(c=>act('cake:'+c.key,`${art(c.key==='berry'?35:36)}<span><b>${c.name} · ${money(c.total)}</b><small>${c.source} · ${c.km} km<br>${money(c.price)} + ${money(c.delivery)} delivery · ${c.window}</small></span>`,'cakePick')).join('')||'<small>No suitable bakery window.</small>'}
 ${act('cake:none','No cake from me','quiet')}</div>`);
}
function guestData(p){
  return {v:p.v,ids:p.ids,extras:p.extras,veg:p.veg,strict:p.strict,at:p.at,hostCake:!!p.cake,person:p.person,
    pick:null,own:[],gift:null,done:false,expiry:p.expiry,sample:p.sample};
}
function lock(p,sample=false){
  if(!p||p.v.deliveryOnly||!cityQuote(p)?.fits)return;
  if(!sample&&(!freshForecast(p.inputs)||at()<=Date.now()||p.cake&&!Cakes.find(ctx(p),p.cake.key))){
    render();toast('Review the time, cake and forecast before inviting.');return;
  }
  resetInvite();
  locked={...p,at:at(),sample,expiry:Date.now()+900000};
  picks=Array.from({length:p.n},(_,i)=>p.ids[i%p.ids.length]);
  friend=guestData(locked);
  if(!sample)go('host/invite');
}
const expired=p=>p.expiry<=Date.now()||p.at<=Date.now();
const hourLabel=t=>new Date(t).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit',timeZone:'Asia/Kolkata'});
function invitePage(){
  const p=locked,q=cityQuote(p);
  if(expired(p))return empty('Invitation expired','Check your time and offer before inviting again.',act('edit','Review menu','cta'));
  return `<div class="shell pageTop"><div class="centreWrap">
    <div class="kicker">${icon('check')} Menu locked for 15 min</div>
    <h1>Pass the invite.</h1><p>Try one seat as a friend. We’ve filled the other seats with sample choices you can change at review.</p>
    <div class="paper invitePaper"><div class="inviteHeading">${art(p.v.photo)}<div><small>${esc(p.person)}’s treat</small><h2>${esc(p.v.name)}</h2><p>${hourLabel(p.at)} IST · Electronic City</p></div></div>
    ${formatRow('Covered for everyone','1 of '+p.ids.length+' dishes')}
    ${formatRow('Your private maximum',money(q.max))}
    ${savedSeat?link('host/review','Review the picks '+icon('arrow'),'cta wide'):link('friend','Open as a friend '+icon('arrow'),'cta wide')}
    ${local&&!savedSeat?act('share','Create a private local link','outlineBtn wide'):''}
    <div id="inviteLink">${invite&&!savedSeat?linkDisplay():''}</div><small>No need to share your spending limit. Personal extras stay on the friend’s bill.</small></div>
    ${act('edit','Change my menu','quiet')}</div></div>`;
}
const linkDisplay=()=>`<a class="textBtn" href="${esc(invite)}" target="_blank" rel="noopener">Open in another tab ↗</a><small>One reply on this computer · Waiting for a choice…</small>`;
async function share(){
  const p=locked;
  if(!p||expired(p)){toast('This invite expired. Create a fresh one.');return}
  const r=await api('party-share',{id:p.v.id,person:p.person,ids:p.ids,extras:p.extras,veg:p.veg,strict:p.strict,at:p.at,expiry:p.expiry,hostCake:p.cake?.key});
  if(p!==locked)return;
  invite=r.link;clearInterval(timer);render();
  timer=setInterval(async()=>{
    try{
      const value=await api('replies');if(p!==locked)return;
      if(value.expired){clearInterval(timer);invite='';toast('Invite expired. Make a fresh one.');return}
      if(value.answer){clearInterval(timer);saveAnswer(value.answer);if(route==='host/invite')go('host/review');else render()}
    }catch{clearInterval(timer);toast('Connection lost. Create the link again.')}
  },1400);
}
async function receive(key){
  navigation();view('main',empty('Opening your invite…','Checking the table and menu.'));
  try{
    const packet=await api('party-get',{key});
    if(outsideKey!==key)return;
    const v=venues[packet.id];if(!v)throw Error('Menu unavailable.');
    friend={...packet,v,pick:null,own:[],gift:null,done:false};render();
  }catch(e){if(key===outsideKey)view('main',empty('This invitation is unavailable',esc(e.message),link('','Go home','cta')))}
}
function saveAnswer(a){
  if(!locked||!locked.ids.includes(a.pick)||expired(locked))return;
  picks[picks.length-1]=a.pick;savedSeat=true;
  Object.assign(friend,{pick:a.pick,own:a.own,gift:a.gift?Cakes.find(ctx(locked),a.gift):null,done:true});
}
async function confirmPick(){
  const p=friend;
  if(p.done||!p.ids.includes(p.pick))return;
  if(expired(p)||p.gift&&!Cakes.find(ctx(p),p.gift.key)){toast('The time or cake has expired. Ask for a fresh invitation.');return}
  const answer={pick:p.pick,own:p.own,gift:p.gift?.key};
  if(outsideKey||invite){
    const key=outsideKey||invite.split('#invite-')[1];
    await api('party-answer',{key,...answer});
    if(p!==friend)return;
  }
  if(!outsideKey){clearInterval(timer);saveAnswer(answer)}
  p.done=true;render();window.scrollTo(0,0);
}
let tableMode='match',personalMode='match';
function addonRail(p,host=false){
 const selected=host?added:p.own;
 const mode=host?tableMode:personalMode;
 const opts=Treat.suggestions(p,host?picks:[p.pick],selected,host,mode);
 const filters=[['match',host?'For the table':'For my pick'],['value',host?'₹150 or less':'₹100 or less']];
 if(!p.veg&&p.v.dishes.some(d=>d.veg===true&&Treat.allowed(d,p)))filters.push(['veg','Veg only']);
 if(p.v.dishes.some(d=>d.type==='Drinks'&&Treat.allowed(d,p)))filters.push(['drinks','Drinks']);
 if(p.v.dishes.some(d=>d.type==='Sweets'&&Treat.allowed(d,p)))filters.push(['dessert','Desserts']);
 return `<div class="railTitle"><div class="row"><h2>${host?'For the whole table':'Something on the side?'}</h2>${opts.length>2?railNav('picksRail'):''}</div><small>${host?'Each suggestion fits the remaining budget.':'Optional · You pay for these extras.'}</small></div>
 ${opts.length||mode!=='match'?`<div class="extrasFilter">${filters.map(([key,label])=>act('extraType:'+key,label,'chip',`aria-pressed="${mode===key}"`)).join('')}</div>`:''}
 ${selected.length?`<div class="removeList">${selected.map(id=>act('addon:'+id,esc(p.v.dishes[id].name)+' ×','mini')).join('')}</div>`:''}
 ${opts.length?`<div class="scroller picksRail">${opts.map(d=>act('addon:'+d.id,`${art(d.pic)}
   <small>${diet(d)}${d.reason}</small><b>${esc(d.name)}</b><div class="addPrice"><strong>${money(d.due)}${d.due<d.price?` <s>${money(d.price)}</s>`:''}</strong><span>ADD +</span></div>`,'suggestion')).join('')}</div>`:'<p>No other matching extras at this point.</p>'}
 ${host?'':act('showExtras','Browse all personal extras '+icon('forward',16),'quiet')}`;
}
function personalList(){
  const p=friend;
  modal('Extras on your bill',searchBox('extraText','Search this restaurant')+'<div id="personal"></div>');
  const redraw=()=>{
    const needle=$('extraText').value.toLowerCase();
    const rows=p.v.dishes.filter(d=>Treat.allowed(d,p)&&d.id!==p.pick&&d.name.toLowerCase().includes(needle));
    view('personal',rows.map(d=>act('personal:'+d.id,`<span>${tags(d)} ${esc(d.name)}<small>${money(d.price)}</small></span><b>${p.own.includes(d.id)?'Remove':'Add +'}</b>`,'personalLine')).join('')||'<p>No matching dish</p>');
  };
  $('extraText').oninput=redraw;redraw();
}
const personalTotal=p=>paise(Treat.price(p,p.own)+(p.gift?.total||0));
function friendPage(){
 const p=friend;if(!p)return '';
 const amount=personalTotal(p);
 if(expired(p)&&!p.done)return empty('Invitation expired','Get a fresh invite to check the latest choices.',outsideKey?'':act('newSample','Start a fresh example','cta'));
 if(p.done)return `<div class="shell pageTop"><div class="centreWrap">
 <div class="roundCheck">${icon('check',38)}</div><h1>You’re on the list!</h1>
 <div class="paper invitePaper"><h2>${esc(p.v.name)}</h2><p>${hourLabel(p.at)} IST</p>
 ${formatRow(p.v.dishes[p.pick].name,'Covered')}${personalRows(p)}<div class="totalRow"><span>Your share</span><b>${money(amount)}</b></div>
 <small>Choice saved for this demo. No booking or payment.</small></div>
 ${outsideKey?'<p>Your host will see your choice.</p>':link('host/review','See the host’s review '+icon('arrow'),'cta')+act('newSample','Try another invite','quiet')}</div></div>`;
 const routes=cakes(p);
 return `<section class="shell pageTop">
 <div class="friendTop"><div><div class="kicker">${icon('gift',16)} ${p.sample?'Sample invite':'You’re invited'}</div>
 <h1>${esc(p.person)}’s treat</h1><p>${esc(p.v.name)} · Electronic City · ${hourLabel(p.at)} IST</p></div>
 ${!p.hostCake&&routes.length?`<label class="giftSwitch">${icon('cake',22)} Gift a cake <input type="checkbox" id="friendGift" class="switch" ${p.gift?'checked':''}></label>`:''}</div>
 ${p.gift?`<div class="giftBand">${routes.map(c=>act('gift:'+c.key,c.name+' · '+money(c.total),'chip',`aria-pressed="${c.key===p.gift.key}"`)).join('')}<small>${esc(p.gift.source)} · ${p.gift.km} km · ${p.gift.window} IST · ${money(p.gift.delivery)} delivery included. Sample route.</small></div>`:''}
 <div class="cols"><div class="maincol">
 <h2>Pick one. It’s covered.</h2><p>${p.extras.length?'Also included for the group · '+esc(recipe(p)):'Choose your favourite from the host’s menu.'} ${p.hostCake?'Cake is taken care of.':''}</p>
 <div class="guestDishes">${p.ids.map(i=>{
   const d=p.v.dishes[i];return act('pick:'+i,`${art(d.pic)}<div class="grow"><small>${tags(d)}</small><b>${esc(d.name)}</b><small>${p.pick===i?'Your pick':'Included'}</small></div><i class="radio"></i>`,'choosing',`aria-pressed="${p.pick===i}"`)
 }).join('')}</div>
 ${p.pick!=null?addonRail(p):'<div class="hintBlock">Choose a dish to see drinks, sides and desserts you can add for yourself.</div>'}
 </div>
 <aside class="paper order" id="bill"><h2>Your share</h2><p>${p.pick===null?'The first dish is on '+esc(p.person)+'.':esc(p.v.dishes[p.pick].name)+' · Covered'}</p>
 ${personalRows(p)}<div class="totalRow"><span>You pay</span><b>${money(amount)}</b></div>
 ${act('confirm','Confirm my pick'+(amount?' · '+money(amount):'')+icon('arrow',17),'cta wide',p.pick===null?'disabled':'')}
 <small>Only your extras and gift are on your bill. No money is collected in the demo.</small></aside>
 </div><div class="pocket">${act('jumpBack',icon('back',16)+' Menu','secondaryCTA')}${act('jumpBill','Your share · '+money(amount)+' <span>Review '+icon('arrow',16)+'</span>','cta')}</div></section>`;
}
function personalRows(p){
 return p.own.map(i=>formatRow(p.v.dishes[i].name,money(p.v.dishes[i].price))).join('')+
 (p.gift?formatRow('Gift · '+p.gift.name,money(p.gift.price))+formatRow('Bakery delivery',money(p.gift.delivery)):'');
}
function reviewPage(){
 const p=locked,{q,paid,finance,left,extraOff}=Treat.settle(p,picks,added);
 const personal=personalTotal(friend);
 return `<section class="shell pageTop"><div class="kicker">${icon('shield',17)} Host review · ${esc(p.v.name)}</div>
 <h1>${finished?'All set for the party!':'Everyone’s picked.'}</h1><p>${finished?'Café acceptance simulated. No table held or money taken.':'You pay for the actual choices. '+money(paise(q.max-Treat.settle(p,picks).paid))+' released from the original maximum.'}</p>
 <div class="cols"><div class="maincol"><h2>At your table</h2>
 ${picks.map((id,i)=>`<div class="foodLine compactMeal">${art(p.v.dishes[id].pic)}<div class="grow">
 <small>${i===p.n-1?'Invited friend':i===0?'You':names[i]+' · Sample pick'}</small><b>${esc(p.v.dishes[id].name)}</b></div>
 <strong>${money(p.v.dishes[id].price)}</strong>${i<p.n-1&&!finished&&!added.length?act('seat:'+i,icon('edit',17),'quiet','aria-label="Change this pick"'):''}</div>`).join('')}
 ${added.length?'<small>Remove table extras before editing covered picks.</small>':''}
 ${finished?'':addonRail(p,true)}
 <div class="hintBlock"><b>Friend’s own bill · ${money(personal)}</b>${personalRows(friend)||'<small>No personal extras.</small>'}</div></div>
 <aside class="paper order" id="bill"><h2>What you pay</h2><small>${fullDate()} IST · ${p.n} seats</small>${finished?'':checkSlotAction(p.v)}
 ${formatRow('Covered choices',money(Treat.price(p,picks)))}${groups(p.extras).map(([i,n])=>formatRow(n+' × '+p.v.dishes[i].name,money(paise(n*p.v.dishes[i].price)))).join('')}
 ${added.map(i=>formatRow(p.v.dishes[i].name,money(p.v.dishes[i].price))).join('')}
 ${p.cake?formatRow('Cake incl. delivery',money(p.cake.total)):''}
 ${q.discount?formatRow('Locked offer','−'+money(q.discount)):''}${extraOff?formatRow('Table extras offer','−'+money(extraOff)):''}
 <div class="totalRow"><span>Your bill</span><b>${money(paid)}</b></div>
 <div class="trust">${icon('shield',16)} ${money(left)} under budget</div>
 ${finished?act('restart','Plan another treat','cta wide'):act('accept','Simulate café acceptance','cta wide')+act('edit','Edit & invite again','quiet')}
 ${ledger(finance)}<small>Demo only · Separately paid items excluded from the contribution calculation.</small></aside></div>
 <div class="pocket">${act('jumpBack',icon('back',16)+' Menu','secondaryCTA')}${act('jumpBill','Your bill · '+money(paid)+' <span>Review '+icon('arrow',16)+'</span>','cta')}</div></section>`;
}


function redraw(){
 const before=document.querySelector('.comboScroll')?.scrollLeft||0,rail=document.querySelector('.picksRail')?.scrollLeft||0;
 const y=window.scrollY;
 render();
 if(document.querySelector('.comboScroll'))document.querySelector('.comboScroll').scrollLeft=before;
 if(document.querySelector('.picksRail'))document.querySelector('.picksRail').scrollLeft=rail;
 window.scrollTo(0,y);
}
function edit(){
 const p=locked;if(!p)return;
 Object.assign(config,{cap:p.cap,n:p.n,person:p.person,veg:p.veg,strict:p.strict});
 current={...p,sample:false,inputs:refreshInput(),expiry:null,at:null};resetInvite();go('host/'+p.v.id);
}
function modify(action,i){
 const p=current;resetInvite();
 if(action==='toggle'){
   if(p.ids.includes(i))p.ids=p.ids.filter(j=>j!==i);
   else {if(p.ids.length>=12)return toast('Remove a covered choice before adding another.');p.ids.push(i)}
 }else if(action==='shared+'){
   if(p.extras.length>=32||Treat.countOf(p.extras,i)>=p.n)return toast('At most one per person, up to 32 table items.');
   p.extras.push(i);
 }else if(p.extras.includes(i))p.extras.splice(p.extras.indexOf(i),1);
 p.title='Custom menu';redraw();
 const q=cityQuote(p);toast(q?money(q.max)+' maximum · '+(q.fits?money(paise(p.cap-q.max))+' left':'Over budget'):'Choose a dish to continue.');
}
function resumeFood(task,areaInputs=priceOverrides.get(slotKey('ecity'))){
 sessionStorage.setItem('cityReturn',JSON.stringify({task,date,time,config,areaInputs,route,completed90,accountSource,
   plan:current&&{id:current.v.id,ids:current.ids,extras:current.extras,title:current.title,cake:current.cake?.key}}));
}
function checkSlotAction(v){
  if(v.deliveryOnly)return '';
  return v.dineout?act('checkSlot','Check table time '+icon('clock',15),'quiet'):classicLink('#ecity','Search Dineout ↗','quiet');
}
async function checkSitting(){
  const p=route==='host/review'?locked:current;
  if(!p?.v.dineout||!local)return mcpInfo();
  const v=p.v,when=p.at||at(),day=new Date(when+19800000).toISOString().slice(0,10);
  if(!connected){
    const login=locked?classicLink('#ecity','Open Dineout in another tab ↗','cta'):act('loginDine','Connect Swiggy Dineout','cta');
    return modal('Check the sitting',`<div class="stack"><p>Check ${esc(v.name)} for ${esc(hourLabel(when))} IST using Swiggy Dineout. Your picks, spending limit and simulated offer stay here.</p>${login}<small>Read only. The restaurant must still confirm seats and menu prices.</small></div>`);
  }
  const id=v.dineout.match(/-(\d+)\/dineout/)[1];
  modal('Swiggy Dineout','<div id="slotCheck" class="stack">Checking outlet and sitting…</div>');
  const target=$('slotCheck');
  try{
    const {restaurants}=await api('search',{area:'ecity',query:v.name});
    if(!target.isConnected)return;
    const r=restaurants.find(r=>r.id===id);
    if(!r){
      target.innerHTML='<p>The listed outlet did not appear in this search. We could not confirm this sitting.</p>'+classicLink('#ecity','Search Dineout ↗','outlineBtn');return;
    }
    const result=await api('slots',{id:r.id,date:day});
    if(!target.isConnected)return;
    const slots=result.slots.filter(s=>s.date===day);
    const match=slots.filter(s=>s.startsAt===when);
    const deals=match.flatMap(s=>s.deals);
    const exact=deals.some(d=>d.type==='free'&&!d.one);
    const alternatives=[...new Set(slots.filter(s=>s.startsAt!==when).sort((a,b)=>Math.abs(when-a.startsAt)-Math.abs(when-b.startsAt)).map(s=>s.time))].slice(0,4);
    target.innerHTML=`<h3>${esc(r.name)}</h3><small>${esc(r.locality)} · ${esc(hourLabel(when))} IST · Checked ${timeIST(result.checked)} IST</small>
    <div class="hintBlock"><b>${exact?'No reservation fee shown':deals.length?'Check fees and eligibility':'Requested time not returned'}</b>
    <small>Seats for ${p.n} still need confirmation. No reservation made. ₹0 applied to the sample bill.</small></div>
    ${deals.map(d=>formatRow(d.title+(d.one?' · One only':''),d.type==='free'?'No reservation fee':d.fee||'Check terms')).join('')}
    ${alternatives.length?'<small>Other times that day · '+esc(alternatives.join(' · '))+'</small>':''}
    ${(result.details?.deals||[]).map(d=>`<div><b>${esc(d.title)}</b><small>${esc([d.description,...d.terms,d.cover?'Cover '+money(d.cover):''].filter(Boolean).join(' · '))}</small></div>`).join('')}
    ${ext(v.dineout,'Check branch and conditions')}${act('checkSlot','Refresh availability','outlineBtn')}`;
  }catch(e){target.textContent=e.message+' No sitting confirmed.'}
}
function mcpInfo(){
 modal('Connect to Swiggy',`<div class="stack">
 <div class="hintBlock"><b>${local?'Local server connected':'Standalone demo'}</b>
 <small>${local?'Dineout '+(connected?'connected':'disconnected')+' · Food '+(foodConnected?'connected':'disconnected'):'Start My Treat.command opens the connected version on localhost. The sample party works offline.'}</small></div>
 <h3>Check a real sitting</h3><p>See restaurant deals, cover charges and availability. A free reservation still has a meal bill.</p>
 ${classicLink('#ecity','Open Swiggy Dineout '+icon('arrow',16),'cta wide')}
 <h3>Check an outlet menu</h3><p>Use Swiggy Food with the Electronic City map centre. Compare available items with dated menu prices. Results do not change your locked bill.</p>
 ${act('liveMenu','Browse Swiggy Food','outlineBtn wide',local?'':'disabled')}
 <small>Account history is a separate, optional action under See savings. No booking, order or payment tools.</small>
 ${foodConnected||connected?act('disconnect','Disconnect both services','quiet'):''}</div>`);
}
let lookupToken=0;
async function browseLive(query=current?.v.name||'California Burrito'){
 if(!local){mcpInfo();return}
 if(!foodConnected&&locked){
    modal('Keep your invite open','<div class="stack"><p>Sign in from another tab to keep this invitation and the current picks intact.</p><a href="/host/'+locked.v.id+'" target="_blank" rel="noopener" class="cta">Open a fresh menu ↗</a></div>');return;
 }
 if(!foodConnected){
    modal('Swiggy Food',`<div class="stack"><p>Sign in on Swiggy to look up a current menu. Only the public area centre and search term are sent for this lookup.</p>${act('login','Connect Swiggy Food','cta')}</div>`);return;
 }
 modal('Swiggy Food · Electronic City',`<div class="stack"><form class="row" id="liveSearch"><input type="search" maxlength="80" required aria-label="Restaurant" value="${esc(query)}"><button class="cta">Search</button></form><small>Delivery menu only · Choose the exact outlet. Live offers and stock can change.</small><div id="hits"></div></div>`);
 $('liveSearch').onsubmit=async e=>{
    e.preventDefault();const token=++lookupToken;const target=$('hits');target.textContent='Searching Swiggy…';
    try{const r=await api('food-search',{query:e.target.elements[0].value.trim()});
      if(!target.isConnected||lookupToken!==token)return;
      target.innerHTML=r.venues.map(v=>act('result:'+v.key,`<span>${esc(v.name)} <small>${esc(v.area)} ${v.linked?'· Listed outlet ID matches':''}</small></span>${icon('forward')}`,'personalLine')).join('')||'<p>No matching restaurants returned.</p>';
    }catch(e){target.textContent=e.message}
 };
 $('liveSearch').requestSubmit();
}
function liveItem(d,snapshot){
  const matches=snapshot?.dishes.filter(x=>x.name.toLowerCase()===d.name.toLowerCase());
  const old=matches?.length===1?matches[0].price:null;
  const label=d.name+(d.stock===0?' · Sold out':'')+(d.custom?' · Options available':'');
  const diff=old!=null&&d.price!=null?paise(d.price-old):null;
  return formatRow(label,d.price==null?'Check price':money(d.price))+
    (diff==null?'':`<small class="${diff?'badText':'okText'}">${diff?'Snapshot '+money(old)+' · '+money(Math.abs(diff))+(diff>0?' higher now':' lower now'):'Matches snapshot'} · ${snapshot.when}</small>`);
}
async function menuLookup(key,page=1,query='',offset=0){
 const target=$('hits'),token=++lookupToken;
 if(!target)return;target.textContent='Getting prices…';
 try{
 const r=await api('food-menu',{key,page,query,offset});
 if(!target.isConnected||token!==lookupToken)return;
 target.innerHTML=`<h3>${esc(r.name)}</h3><small>${esc(r.area)} · ${timeIST(r.checked)} IST · ${r.open===false?'Closed · ':''}Delivery prices before customisations. Confirm at checkout.</small>
 <form id="searchItem" class="row"><input type="search" placeholder="Search dishes" aria-label="Search dishes" value="${esc(query)}" maxlength="80"><button class="outlineBtn">Find</button></form>
 ${r.categories.map(c=>`<h3>${esc(c.name)}</h3>${c.items.map(d=>liveItem(d,venues[r.snapshot])).join('')}${c.truncated?'<small>More dishes in this section. Use the dish search above.</small>':''}`).join('')||'<p>No matches.</p>'}
 <div class="row"><button class="quiet" id="prevLive">${query?'All sections':page===1?'Restaurants':'Previous'}</button>${r.more?'<button class="quiet" id="moreLive">Next page →</button>':''}</div>`;
 $('searchItem').onsubmit=e=>{e.preventDefault();menuLookup(key,1,e.target.elements[0].value.trim())};
 on('prevLive',()=>query?menuLookup(key):page>1?menuLookup(key,page-1):$('liveSearch').requestSubmit());
 if(r.more)on('moreLive',()=>menuLookup(key,page+1,query,r.next||0));
 $('panel').scrollTop=0;
 }catch(e){target.textContent=e.message}
}
async function dispatch(action,b){
 const [k,a]=action.split(':'),i=+a;
 switch(k){
 case 'classic':return openClassic(a);
 case 'connect':return mcpInfo();
 case 'liveMenu':return browseLive();
 case 'checkSlot':return checkSitting();
 case 'loginDine':{
   const {url}=await api('login');
   if(new URL(url).origin!=='https://mcp.swiggy.com')throw Error('Unexpected sign-in address.');
   resumeFood('sitting');location.assign(url);return;
 }
 case 'result':return menuLookup(a);
 case 'login':{
   const {url}=await api('food-login');
   if(new URL(url).origin!=='https://mcp.swiggy.com')throw Error('Unexpected sign-in address.');
   resumeFood('menu');location.assign(url);return;
 }
 case 'disconnect':await api('disconnect');connected=foodConnected=false;completed90=0;accountSource='Manual';render();return mcpInfo();
 case 'setup':return openConfig();
 case 'sources':return modal('How prices work',`<div class="stack"><p>${venues.length} Electronic City outlets. “Full snapshots” means every priced row in the cited listing was captured. Each menu links to its source and date. Some Swiggy listings are partial.</p><p>Stars refer to Swiggy Food snapshots. Dineout listed means a same-brand Electronic City listing exists. Check the address and a live slot before planning a visit.</p><p>Food delivery and directory prices can differ from dine-in prices. Taxes, customisations and stock can change. This demo treats listed prices as all-in for modelling.</p><p>Only Swiggy snapshots supply ratings. Unverified diets and ratings are hidden by their filters. Check allergies with the restaurant.</p>${act('connect','Check Swiggy','cta')}</div>`);
 case 'filter':resetInvite();current=null;config[a]=!config[a];return render();
 case 'dineOnly':config.dine=true;config.complete=false;category='All';findText='';current=null;return go('host');
 case 'cat':category=a;return render();
 case 'resetFilters':resetInvite();current=null;Object.assign(config,{stars:false,strict:false,veg:false,complete:false,dine:false});category='All';findText='';return render();
 case 'offers':return cityPricing();
 case 'toggle':case 'shared+':case 'shared-':return modify(k,i);
 case 'hostCake':return cakePicker(current);
 case 'cake':resetInvite();current.cake=cakes(current).find(c=>c.key===a)||null;blank();return redraw();
 case 'scrollRail':{
   const [rail,direction]=a.split(','),el=document.querySelector('.'+rail);
   el?.scrollBy({left:Math.max(el.clientWidth*.72,165)*Number(direction),behavior:'smooth'});return;
 }
 case 'jumpBack':return document.querySelector('.maincol')?.scrollIntoView({behavior:'smooth'});
 case 'jumpBill':return $('bill')?.scrollIntoView({block:'start',behavior:'smooth'});
 case 'moreItems':shown+=18;view('menuResults',menuResults(current));return;
 case 'type':shown=12;menuCategory=a;return redraw();
 case 'clearMenu':menuCategory='All';menuText='';return redraw();
 case 'resetPlan':resetInvite();makePlan(current.v);return redraw();
 case 'bundle':{
   const o=recommendations(current)[i];resetInvite();current={...o,ids:[...o.ids],extras:[...o.extras],cake:current.cake};
   menuCategory='All';menuText='';return redraw();
 }
 case 'pair':{
   const match=Treat.pairings(current).find(m=>m.d.id===i);
   if(!match)return toast('This pairing no longer fits.');
   resetInvite();current.extras=match.extras;current.title='Custom menu';redraw();
   return toast(match.qty+' added for the table · '+money(match.q.max)+' maximum');
 }
 case 'lock':return lock(current);
 case 'share':return share();
 case 'edit':return edit();
 case 'newSample':resetInvite();return go('friend');
 case 'pick':friend.pick=i;friend.own=friend.own.filter(id=>id!==i);return redraw();
 case 'gift':friend.gift=cakes(friend).find(c=>c.key===a);return redraw();
 case 'confirm':return confirmPick();
 case 'extraType':{
   if(route==='friend')personalMode=a;else tableMode=a;
   redraw();const rail=document.querySelector('.picksRail');if(rail)rail.scrollLeft=0;return;
 }
 case 'showExtras':return personalList();
 case 'personal':case 'addon':{
   const list=route==='friend'?friend.own:added;
   if(list.includes(i))list.splice(list.indexOf(i),1);
   else {if(list.length>=12)return toast('Up to 12 different extras.');list.push(i)}
   if(k==='personal')blank();return redraw()
 }
 case 'seat':return modal('Change this pick',locked.ids.map(id=>act('replace:'+id,esc(locked.v.dishes[id].name)+' · '+money(locked.v.dishes[id].price),'personalLine','data-seat="'+i+'"')).join(''));
 case 'replace':picks[+b.dataset.seat]=i;blank();return redraw();
 case 'accept':{
   const cake=friend.gift||locked.cake;
   if(expired(locked)||cake&&!Cakes.find(ctx(locked),cake.key))return modal('Quote expired',act('edit','Review a fresh menu','cta'));
   finished=true;render();window.scrollTo(0,0);return;
 }
 case 'restart':resetInvite();current=null;return go('host');
 default:return storyAction(k,a);
 }
}
document.querySelector('.skipLink').onclick=e=>{e.preventDefault();$('main').focus()};
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-do],[data-go]');
 if(!b||b.disabled||e.ctrlKey||e.metaKey||e.shiftKey)return;
 e.preventDefault();if(b.dataset.go!=null){go(b.dataset.go);return}
 b.disabled=true;
 try{await dispatch(b.dataset.do,b)}catch(err){toast(err.message)}finally{b.disabled=false}
});
document.addEventListener('input',e=>{
 if(e.target.id==='findText'){findText=e.target.value;view('grid',grid())}
 if(e.target.id==='menuText'){shown=12;menuText=e.target.value;view('menuResults',menuResults(current))}
});
document.addEventListener('change',e=>{
 if(e.target.id==='friendGift'){friend.gift=e.target.checked?cakes(friend)[0]:null;redraw()}
});
async function initStudio(){
 const hash=location.hash;
 if(local&&['#connected','#signin-failed','#food-connected','#food-failed'].includes(hash)&&!sessionStorage.getItem('cityReturn')){
   location.replace('/planner.html'+hash);return;
 }
 if(local&&sessionStorage.getItem('cityReturn')&&['#food-connected','#connected','#food-failed','#signin-failed'].includes(hash)){
    const saved=JSON.parse(sessionStorage.getItem('cityReturn')||'{}');sessionStorage.removeItem('cityReturn');
    Object.assign(config,saved.config);date=saved.date;time=saved.time;
    completed90=saved.completed90||0;accountSource=saved.accountSource||'Manual';
    if(saved.areaInputs)priceOverrides.set(slotKey('ecity'),saved.areaInputs);
    if(saved.plan){const p=saved.plan;current={...basePlan(venues[p.id]),...p,cake:null};current.cake=cakes(current).find(c=>c.key===p.cake)||null}
    history.replaceState({},'',href(saved.route||''));
    loadRoute();
    try{const status=await api('status');foodConnected=status.food;connected=status.connected;navigation()}catch{}
    if(saved.task==='sitting'){
      if(connected)await checkSitting();else toast('Dineout sign-in incomplete. No availability confirmed.');
      return;
    }
    if(!foodConnected){toast('Sign-in incomplete. Sample menus are still available.');return}
    if(saved.task==='count'){cityPricing();if($('accountPanel'))$('accountPanel').open=true}else browseLive();return;
 }
 loadRoute();
 if(local)try{const status=await api('status');foodConnected=status.food;connected=status.connected;navigation()}catch{}
}
initStudio();
