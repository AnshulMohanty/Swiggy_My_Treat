'use strict';
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const today=(offset=0)=>new Date(Date.now()+19800000+offset*86400000).toISOString().slice(0,10);
const shortDate=date=>new Date(date+'T12:00:00+05:30').toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',timeZone:'Asia/Kolkata'});
const options=(dict,selected)=>Object.entries(dict).map(([key,value])=>'<option value="'+key+'" '+(key===selected?'selected':'')+'>'+esc(value)+'</option>').join('');
const text=(id,value)=>{$(id).textContent=value};
const on=(id,fn)=>{$(id).onclick=fn};
const view=(id,value)=>{$(id).innerHTML=value};
const formatRow=(label,value)=>'<div class="line"><span>'+esc(label)+'</span><strong>'+esc(value)+'</strong></div>';
const button=(id,label,style='secondary')=>'<button id="'+id+'" class="'+style+'">'+label+'</button>';
const blank=()=>{view('body','');$('panel').close()};
function modal(title,html){
  text('panelTitle',title);view('body',html);
  if(!$('panel').open)$('panel').showModal();
  $('panel').scrollTop=0;
}
on('close',blank);
$('panel').addEventListener('click',e=>{if(e.target===$('panel')&&e.clientX<$('panel').getBoundingClientRect().left)blank()});
function limit(){
  const value=$('budget').value.trim();
  return /^(?:[0-9]+|[0-9]{1,2},[0-9]{3})$/.test(value)?Number(value.replaceAll(',','')):NaN;
}
let venue=null,count=4,host='Anaya',connected=false,plan=null,scene='host',inviteLink='',pendingPoll,version=0;
let areaKey='all',date=today(2),time='4:00 PM',sortBy='match',selectedBundle='',blocked=[],validUntil=0;
const active=id=>$(id).getAttribute('aria-pressed')==='true';
const placeName=v=>v.locality||(v.area==='ecity'?'Electronic City':areas[v.area][0]);
const caption=()=>[placeName(venue),shortDate(date),time].join(' · ');
const disclosure=()=>venue?.live?'Live Dineout time • Sample package only. No table held.':'Demo prices and offers • No table held.';
const fullDate=()=>shortDate(date)+' · '+time;
const sourceLink=(url,title)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(title)+' ↗</a>';
const ratingTag=value=>value?'<span class="rating">★ '+esc(value)+'</span>':'';
let cakeChoice='house';
function demoContext(v) {
  if(!v||v.live)return null;
  const at=Date.parse(date+'T'+(time==='4:00 PM'?'16:00:00':'17:30:00')+'+05:30');
  return {id:v.id,at,strict:active('itemRating')};
}
function selectedCake(v){
  if(!$('cake').checked)return null;
  return Cakes.routes(demoContext(v)).find(r=>r.key===cakeChoice)||
    {reason:'No confirmed cake pickup and delivery window for this live restaurant.'};
}
const scoreFor=(v,cake=$('cake').checked)=>quote(v,count,limit(),cake,active('veg'),active('itemRating'),venue?blocked:[],
  {route:cake?selectedCake(v):null,inputs:v.live?undefined:offerInputs(v.area)});
on('offers',()=>openOffers());
function switchCake(key){
  cakeChoice=key||'house';
  $('cake').checked=!!key;
  render();
}
function cakeBar(){
  const enabled=$('cake').checked;
  $('cakeInfo').hidden=!enabled;
  if(!enabled){view('cakeInfo','');return}
  if(!venue){
    view('cakeInfo','<small>Includes a cake from each restaurant. Pick a place to compare nearby bakeries.</small>');return;
  }
  const ctx=demoContext(venue),r=selectedCake(venue);
  if(!ctx){view('cakeInfo','<small>Only demo restaurants have cake timing data.</small>');return}
  view('cakeInfo','<div class="cakeBar">'+extraPic(r.photo)+'<div class="grow"><b>'+esc(r.name)+' · '+money(r.total)+'</b>'+
    '<small>'+esc(routeLabel(r))+'</small><small class="'+(r.reason?'late':'onTime')+'">'+esc(r.reason||'At '+venue.name+' '+r.window+' • Meal '+Cakes.clock(ctx.at)+' IST')+'</small></div>'+
    button('cakeSource','Change cake','ghost')+'</div>');
  if(studyRun)$('cakeSource').hidden=true;
  on('cakeSource',()=>{
    const routes=Cakes.routes(ctx);
    modal('Choose your cake','<div class="stack"><div><b>To '+esc(venue.name)+' · '+esc(placeName(venue))+'</b>'+cakeNote(ctx)+'</div>'+
      cakeCards(routes,cakeChoice)+button('removeCake','Skip cake','ghost')+'</div>');
    $('body').querySelectorAll('[data-cake]').forEach(b=>b.onclick=()=>{blank();switchCake(b.dataset.cake)});
    on('removeCake',()=>{blank();switchCake(null)});
  });
}
const valid=()=>Number.isInteger(limit())&&limit()>0&&limit()<=50000;
const pinQuote=v=>v.live?{...v,live:true}:{...v,live:false};
function browse(){
  if(venue?.live){time='4:00 PM';if(pastDemoSlot(date,time))date=today(1)}
  if(cakeChoice!=='house')$('cake').checked=false;
  cakeChoice='house';venue=null;selectedBundle='';blocked=[];home();
}
function select(v,chosen=''){
  cakeChoice='house';venue=pinQuote(v);selectedBundle=chosen;blocked=[];home();
}
function sources(v){
  modal('What the ratings mean','<div class="stack"><p>Restaurant stars and “for two” prices come from indexed Swiggy Dineout listings, checked 22 Dec 2026. These are snapshots and can change.</p><p>Dish stars come from Swiggy delivery at the same outlet. Dishes 4.5+ removes unrated items and checks the cake, drinks and sides too. The special offers, menus and food photos are examples.</p>'+
    (v?'<h3>'+esc(v.name)+'</h3>'+sourceLink(v.url,'Dineout · '+v.rating+' from '+v.votes+' ratings')+
      (v.food?sourceLink(v.food,'Swiggy delivery dish ratings')+v.dishes.map(d=>formatRow(d.name,d.rating?'★ '+d.rating+' · '+d.votes:'No rating')).join(''):'<small>No verified dish ratings in this sample.</small>')+
      (v.id===0?'<small>Included examples use the Dutch Truffle Cake ½ kg (4.7), Green Apple Granita (4.7), Cheesy Wedges (4.7) and Classic Fries (4.5). The optional small guest portion is excluded in strict mode.</small>':''):
      outlets.map(r=>sourceLink(r.url,r.name+' · '+r.rating)).join(''))+'</div>');
}
function clearFilters(){
  for(const k of ['veg','itemRating','rating'])$(k).setAttribute('aria-pressed','false');
  $('lookup').value='';sortBy='match';selectedBundle='';blocked=[];render();
}
function filters(){
  text('area',areaKey==='all'?'Bengaluru':areas[areaKey][0]);text('city',areaKey==='all'?'All areas':'Bengaluru');
  text('profile',host[0].toUpperCase());
  text('count',count);text('when',fullDate());
  $('less').disabled=count===4;$('more').disabled=count===8;
  $('budget').setAttribute('aria-invalid',!valid());
  $('offers').hidden=studyRun||!!venue?.live;
  $('offers').classList.toggle('applied',!!completed90||Object.keys(areas).some(key=>(areaKey==='all'||key===areaKey)&&priceOverrides.has(slotKey(key))));
  $('sort').hidden=$('rating').hidden=!!venue;
  $('resetFilter').hidden=!(active('itemRating')||active('veg')||active('rating')||sortBy!=='match'||$('lookup').value);
  view('sort',({match:'Sort by',price:'Lowest total',rating:'Top rated'})[sortBy]+icon('down',16));
}
function render(){
  plan=null;filters();cakeBar();
  $('browse').hidden=$('discovery').hidden=!!venue;
  $('selected').hidden=$('detail').hidden=!venue;
  const hint=active('itemRating')?'Dishes 4.5+ uses same-outlet delivery ratings for every included item. Unrated items are excluded.':'';
  view('warning',!valid()?'<div class="error">Enter a whole budget between ₹1 and ₹50,000.</div>':hint?'<small class="filterHint">'+hint+'</small>':'');
  if(venue){
    view('resultsGrid','');showPackage();
    if(studyRun)for(const id of ['allPlaces','skip','backGrid'])if($(id))$(id).disabled=true;
    return;
  }
  view('detail','');view('selected','');
  const q=$('lookup').value.trim().toLowerCase().replace(/[’']/g,'');
  const matches=outlets.filter(v=>(areaKey==='all'||v.area===areaKey)&&(!active('rating')||v.rating>=4.5)&&
    [v.name,v.cuisine,placeName(v),...scoreFor(v).dishes.map(d=>d.name)].join(' ').toLowerCase().replace(/[’']/g,'').includes(q));
  const list=matches.map(v=>({v,offer:scoreFor(v)})).filter(x=>!!x.offer.fit&&valid());
  const bundleFor=o=>sortBy==='price'?o.options.find(p=>p.max===o.floor):o.fit;
  const complexity=o=>Number(!!o.fit.drink)+Number(!!o.fit.side);
  list.sort((a,b)=>sortBy==='price'?a.offer.floor-b.offer.floor:sortBy==='rating'?b.v.rating-a.v.rating:complexity(b.offer)-complexity(a.offer)||b.v.rating-a.v.rating||a.v.id-b.v.id);
  text('resultTitle',list.length+' '+(list.length===1?'restaurant':'restaurants')+' for your treat');
  text('scopeText','For '+count+' including you'+($('cake').checked?' • Cake included':'')+' • Modelled offers for this sitting');
  const floors=matches.map(v=>scoreFor(v).floor).filter(Boolean);
  const low=floors.length?Math.min(...floors):null;
  const noFit=valid()&&low&&low>limit()?'The lowest maximum is '+money(low)+', '+money(low-limit())+' above budget.':'Try another area or change a filter.';
  const noCake=valid()&&$('cake').checked&&matches.some(v=>scoreFor(v,false).fit);
  view('resultsGrid',list.map(({v,offer})=>{
    const best=bundleFor(offer);
    return '<button class="listing" id="restCard'+v.id+'"><span class="cover photo'+v.id+'"><span class="coverInfo"><strong>'+esc(v.name)+'</strong>'+ratingTag(v.rating)+'</span></span>'+
      '<span class="listingText"><span class="row meta"><span>'+esc(v.cuisine)+'</span><span>'+esc(placeName(v))+'</span></span>'+
      '<span class="row"><b>'+money(best.max)+' max</b><span class="type">'+best.name+icon('forward',14)+'</span></span>'+
      '<span class="deal">'+icon('gift',17)+(best.discount?money(best.discount)+' off at '+esc(time):'No offer this sitting')+'</span></span></button>';
  }).join('')+(list.length?'':'<div class="stack emptyResult"><h3>No matching treats</h3><p>'+esc(valid()?noFit:'Check your total budget above.')+'</p>'+
    (noCake?button('skip','Try without cake'):'')+button('clearAll','Show all Bengaluru restaurants','ghost')+'</div>'));
  list.forEach(({v,offer})=>on('restCard'+v.id,()=>select(v,bundleFor(offer).key)));
  const others=matches.map(v=>({v,o:scoreFor(v)})).filter(x=>x.o.floor>limit());
  if(list.length && others.length){
    $('resultsGrid').insertAdjacentHTML('beforeend','<details class="tooHigh"><summary>'+others.length+' more above budget</summary>'+
      others.map(({v,o})=>formatRow(v.name+' · '+placeName(v),'From '+money(o.floor)+' (+'+money(o.floor-limit())+')')).join('')+'</details>');
  }
  if($('skip'))on('skip',()=>switchCake(null));
  if($('clearAll'))on('clearAll',()=>{areaKey='all';clearFilters()});
}
function showPackage(){
  const v=venue,rec=scoreFor(v),fit=rec.fit;
  view('selected',button('allPlaces',icon('back',18)+' All restaurants','back')+
    '<div class="row placeTitle"><div><h2>'+esc(v.name)+' '+ratingTag(v.rating)+'</h2><small>'+esc(placeName(v))+' • '+(v.live?'Dineout slot':money(v.forTwo)+' for two on Dineout')+' • Demo menu</small></div>'+
    (v.live?'':button('whyStars','Rating sources','ghost'))+'</div>');
  on('allPlaces',browse);if($('whyStars'))on('whyStars',()=>sources(v));
  if(v.live&&(!fit||!valid()))$('selected').insertAdjacentHTML('beforeend',liveSavings(v));
  if(!fit||!valid()){
    const canSkip=$('cake').checked&&scoreFor(v,false).fit;
    const reason=rec.reason||'The lowest maximum is '+money(rec.floor||0)+'. Increase your budget by '+money(Math.max(0,rec.floor-limit()))+' or adjust the menu.';
    view('detail','<div class="box stack"><h2>No treat fits these choices</h2><p>'+esc(valid()?reason:'Check the budget and try again.')+'</p>'+
      (canSkip?button('skip','Keep everyone and skip cake'):'')+button('backGrid','Browse other restaurants','primary')+'</div>');
    if($('skip'))on('skip',()=>switchCake(null));
    on('backGrid',browse);return;
  }
  const options=rec.options.filter(p=>p.fits);
  plan=options.find(p=>p.key===selectedBundle)||fit;
  const p=plan;
  if(!selectedBundle)selectedBundle=p.key;
  const earlier=rec.options.find(x=>x.key===selectedBundle);
  const change=earlier&&!earlier.fits?'The previous combo would cost up to '+money(earlier.max)+'. Review this smaller combo before inviting anyone.':'';
  
  const canGift=!p.route&&Cakes.routes(demoContext(v)).some(r=>!r.reason);
  const choices=p.dishes.map((d,i)=>dish(d,i)).join('');
  const upsells=options.map(o=>{
    const diff=o.max-p.max,more=o.discount-p.discount;
    const delta=diff===0?'Selected':(diff>0?'+':'−')+money(Math.abs(diff));
    return '<button class="offerChoice" data-tier="'+o.key+'" aria-pressed="'+(p.key===o.key)+'"><span class="row"><b>'+o.name+'</b><strong>'+money(o.max)+'</strong></span>'+
      '<small>'+esc(o.desc)+'</small><span class="row dealLine"><span>'+(o.discount?money(o.discount)+' off':'List price')+(more>0?' • '+money(more)+' more off':'')+'</span><strong>'+delta+'</strong></span></button>';
  }).join('');
  view('detail',(change?'<div class="notice">'+change+'</div>':'')+
    '<div class="layout packages"><article class="box"><div class="row"><h2>Choose a combo</h2>'+button('editPicks','Edit mains','ghost')+'</div>'+
    '<small>Each guest chooses one main. Prices cover all '+count+($('cake').checked?' and the cake.':'.')+'</small>'+
    '<div class="comboGrid">'+upsells+'</div><h3>Pick any of these</h3><div class="dishes">'+choices+'</div>'+
    '<small>'+(p.dishes.some(d=>d.rating)?'★ Swiggy delivery ratings • ':'')+esc(disclosure())+'</small></article>'+
    '<article class="box totals"><h2>Your maximum bill</h2><small>Only you see this</small>'+
    formatRow(count+' mains at up to '+money(p.highest),money(count*p.highest))+
    (p.drink?formatRow(count+' coolers',money(p.drink)):'')+(p.side?formatRow('Shared cheesy wedges',money(p.side)):'')+(p.dessert?formatRow('Chocolate truffle cake',money(p.dessert)):'')+
    (p.outside?formatRow(p.route.name+' cake',money(p.route.price))+formatRow('Bakery delivery',money(p.route.delivery)):'')+
    (v.live?liveSavings(v):'<div class="saving">'+formatRow('My Treat offer','−'+money(p.discount))+
      (studyRun?'':button('whyOffer','How this was calculated '+icon('forward',14),'ghost explanation'))+'</div>')+
    '<div class="math">'+icon('shield',18)+'<span>Any mix fits. Pay only for actual picks. All fees included.</span></div>'+
    '<div class="checkout"><div class="grow"><small>At most</small><strong id="maximum">'+money(p.max)+'</strong></div>'+button('preview','Preview invite '+icon('arrow',18),'primary')+'</div>'+
    (v.live?'<small class="detailNote">Sample package at list price. No local promotion applied.</small>':
      '<small class="detailNote">Modelled • '+money(p.merchant)+' café + '+money(p.swiggy)+' platform. Locked for 15 min on invite. No stacking.</small>')+
    (canGift?'<small class="giftHint">'+icon('gift',16)+' Your guest can gift a cake on a separate bill.</small>':'')+'</article></div>');
  document.querySelectorAll('[data-tier]').forEach(b=>b.onclick=()=>{selectedBundle=b.dataset.tier;render()});
  if($('whyOffer'))on('whyOffer',()=>openOffers());
  on('preview',preview);
  if(studyRun)$('editPicks').hidden=true;
  on('editPicks',()=>{
    modal('Choose included mains','<form id="choices" class="stack"><p>Remove a dish to change the highest possible bill. Filters still apply.</p>'+
      v.dishes.map((d,i)=>'<label class="foodOption"><input id="dishCheck'+i+'" type="checkbox" '+(blocked.includes(i)?'':'checked')+
        ((active('veg')&&!d.veg)||(active('itemRating')&&!(d.rating>=4.5))?' disabled':'')+'><span>'+esc(d.name)+'</span><b>'+money(d.price)+'</b></label>').join('')+
      '<div class="error" id="choiceErr"></div><button class="primary">Update suggestions</button></form>');
    $('choices').onsubmit=e=>{
      e.preventDefault();
      if(!document.querySelector('#choices input:checked:not(:disabled)')){text('choiceErr','Keep one qualifying main.');return}
      blocked=v.dishes.map((_,i)=>i).filter(i=>!$('dishCheck'+i).checked);blank();render();
    };
  });
}
for(const key of ['rating','itemRating','veg'])on(key,()=>{
  $(key).setAttribute('aria-pressed',String(!active(key)));blocked=[];render();
});
$('lookup').oninput=render;
on('resetFilter',clearFilters);on('sources',()=>sources(null));
on('sort',()=>{
  modal('Sort restaurants','<div class="stack">'+['Best combo first','Lowest available total','Highest restaurant rating'].map((n,i)=>button('s'+i,n,'option')).join('')+'</div>');
  ['match','price','rating'].forEach((s,i)=>on('s'+i,()=>{blank();sortBy=s;render()}));
});
on('location',()=>{
  modal('Where are you treating?','<div class="stack">'+button('allCity','All Bengaluru','option')+Object.entries(areas).map(([k,[n]])=>button(k,n,'option')).join('')+'</div>');
  for(const key of ['allCity',...Object.keys(areas)])on(key,()=>{areaKey=key==='allCity'?'all':key;blank();$('lookup').value='';browse()});
});
function pastDemoSlot(day,hour){
  const clock=hour==='4:00 PM'?'16:00':hour==='5:30 PM'?'17:30':'';
  return !clock||!day||Date.parse(day+'T'+clock+':00+05:30')<=Date.now();
}
function staleSlot(s){
  const now=Date.now();
  return !Number.isFinite(s.checked)||s.checked>now||now-s.checked>=300000||!Number.isFinite(s.startsAt)||s.startsAt<=now;
}
function staleQuote(){
  return venue.live ? date<today()||staleSlot(venue) : pastDemoSlot(date,time);
}
on('slot',()=>{
  if(venue?.live){finder(true,venue.area,date);return}
  modal('Choose a demo time','<form class="stack" id="timeForm"><label>Date<input type="date" min="'+today()+'" required value="'+date+'" id="day"></label><label>Sample sitting<select id="hour">'+options({'4:00 PM':'4:00 PM','5:30 PM':'5:30 PM'},time)+'</select></label><small>Demo hours in India. Live Dineout has separate availability.</small><small id="timeError" class="error" role="alert"></small><button class="primary">Apply time</button></form>');
  $('timeForm').onsubmit=e=>{e.preventDefault();
    if(pastDemoSlot($('day').value,$('hour').value)){text('timeError','Choose a later date or time in India.');return}
    date=$('day').value;time=$('hour').value;blank();render()};
});
$('budget').onfocus=()=>{$('budget').value=$('budget').value.replaceAll(',','');$('budget').select()};
$('budget').oninput=render;
$('budget').onblur=()=>{if(limit()>0&&limit()<=50000)$('budget').value=limit().toLocaleString('en-IN')};
$('cake').onchange=()=>switchCake($('cake').checked?'house':null);
on('less',()=>{if(count>4)count--;render()});
on('more',()=>{if(count<8)count++;render()});

function endLink(){
  version++;clearInterval(pendingPoll);
  if(inviteLink){inviteLink='';api('end').catch(()=>{})}
}
function home(){
  endLink();scene='host';$('planner').hidden=false;$('journey').hidden=true;view('journey','');render();window.scrollTo(0,0);
}
function stage(name,title,html){
  scene=name;$('planner').hidden=true;$('journey').hidden=false;
  view('journey',button('back',icon('back')+title,'back')+html);
  on('back',home);window.scrollTo(0,0);
}
on('home',browse);on('treat',browse);
on('help',()=>{
  modal('How My Treat works','<div class="stack"><p>Set a total for 4–8 people including yourself. Any mix of included dishes fits. Pay for actual picks. The guest link hides your budget and asks guests to approve their own extras.</p>'+
    '<h3>Try a demo</h3><small>Each example starts a new plan and closes the current guest link.</small>'+
    button('giftDemo','A friend brings the cake<small>Try Gift a cake on the guest menu. Compare bakeries and bills.</small>','option')+
    button('fourDemo','₹2,000 • Four at Truffles<small>Pick the chicken burger, then check what fits.</small>','option')+
    button('fiveDemo','₹2,000 • A fifth friend joins<small>Keep the cake. Compare smaller combos.</small>','option')+
    button('ratedDemo','4.5+ • Restaurant and dishes<small>See which burgers still qualify in Koramangala.</small>','option')+
    button('vegDemo','₹3,000 • Six vegetarians<small>Find a meal in Indiranagar without a cake.</small>','option')+
    '<small>Live Dineout can check times after sign-in. Sample menus and My Treat savings are simulations. No booking or charge.</small><a href="lab.html">Open team research and business tools</a></div>');
  function demo(people,area,stars=false,veg=false){
    priceOverrides.clear();completed90=0;accountSource='Manual';blank();count=people;areaKey=area;date=today(2);time='4:00 PM';
    $('budget').value=veg?'3,000':'2,000';$('cake').checked=!veg;
    $('lookup').value='';sortBy='match';
    for(const key of ['itemRating','rating','veg'])$(key).setAttribute('aria-pressed',String(key==='veg'?veg:stars));
    venue=null;
    if(veg)browse();else select(outlets[0],'party');
  }
  on('giftDemo',()=>{demo(4,'all');switchCake(null);preview()});
  on('fourDemo',()=>demo(4,'all'));on('fiveDemo',()=>demo(5,'all'));
  on('ratedDemo',()=>demo(4,'bengaluru',true));on('vegDemo',()=>demo(6,'indiranagar',false,true));
});
on('profile',()=>{
  modal('Your invitation name','<form class="stack" id="hostForm"><label>First name<input id="name" maxlength="22" required value="'+esc(host)+'"></label><small>This appears on your local demo invitation. Use a nickname. Changing it resets the invitation.</small><button class="primary">Save name</button></form>');
  $('hostForm').onsubmit=e=>{e.preventDefault();if(!$('name').value.trim())return;host=$('name').value.trim();blank();home()};
});

function invitation(){
  const cakeContext=demoContext(venue);
  return {cakeContext,hostCake:plan.route?.key,giftContext:plan.route?null:cakeContext,place:venue.name,slot:caption()+' · Demo',
    host,includes:'One main'+(plan.drink?' and a cooler':'')+' each.'+(plan.side?' Shared wedges.':'')+(plan.route?' Cake covered by the host.':'')+' Pick a dish.',
    dishes:plan.dishes.map(({name,veg,photo})=>({name,veg,photo})),extra:venue.extra,canExtra:!plan.strict};
}
// The saveable unit is the exact deal in the selected slot, not an offer with a similar title.
async function refreshLive(v){
  const current=await api('slots',{id:v.id,date:v.date});
  const slot=current.slots.find(s=>s.date===v.date&&s.startsAt===v.startsAt&&s.time===v.time);
  const matches=slot?.deals.filter(d=>canChoose(d)&&['itemId','ticketId','slotId','type','title','category','one','fee','percent']
    .every(key=>d[key]===v.deal[key]));
  if(staleSlot({checked:current.checked,startsAt:v.startsAt})||matches?.length!==1||
    JSON.stringify(current.details??null)!==JSON.stringify(v.details??null))return false;
  v.checked=current.checked;
  return true;
}
async function preview(){
  if(!plan)return;
  if(!freshForecast(plan.signal)){
    home();modal('Forecast expired','<p>Review the recalculated offer without weather before inviting your guests.</p>');return;
  }
  if(plan.route&&!Cakes.find(demoContext(venue),plan.route.key)){home();return}
  if(staleQuote()){
    modal('Choose a fresh time','<p>This time has expired. Pick a new slot before creating an invitation.</p>');return;
  }
  if(venue.live){
    const existing=plan,b=$('preview');b.disabled=true;b.textContent='Checking…';
    const verified=await refreshLive(venue).catch(()=>false);
    if(plan!==existing||!b.isConnected||$('panel').open){b.disabled=false;b.textContent='Preview invite';return}
    if(!verified){
      venue.checked=0;render();
      modal('Recheck this offer','<p>Swiggy could not confirm the same offer and time. No invitation was sent.</p>'+button('reopen','Review available times','primary'));
      on('reopen',()=>finder(true,venue.area,date,venue.name));return;
    }
  }
  validUntil=Date.now()+900000;
  const data=invitation();
  stage('guest','Edit treat','<div class="row steps"><h2>Guest preview</h2>'+
    (local?button('share','Create local invite link','ghost'):'<small>Demo invite</small>')+'</div><div id="linkInfo" role="status"></div>'+
    '<div class="pair" id="guest"></div><small class="stage">Pick for one friend. We’ll fill the other '+(count-1)+' seats with sample choices, including yours.</small>');
  guestView($('guest'),data,finishGuest);
  if(!local)return;
  on('share',async()=>{
    const current=version;$('share').disabled=true;
    try{
      const {link}=await api('share',data);
      if(current!==version)return;
      inviteLink=link;
      view('linkInfo','<a target="_blank" rel="noopener" href="'+esc(link)+'">Open guest menu in another tab ↗</a> &nbsp; '+button('copy','Copy link','ghost')+
        '<small id="progress">Waiting for one pick on this computer · Valid for 15 min. Budget hidden.</small>');
      on('copy',async()=>{try{await navigator.clipboard.writeText(link);text('copy','Copied!')}catch{text('copy','Use the link above')}});
      pendingPoll=setInterval(async()=>{
        try{
          const {answer,expired}=await api('replies');
          if(current!==version)return;
          if(answer) finishGuest(answer);
          else if(expired){endLink();text('linkInfo','Invite expired. Create a new one.');$('share').disabled=false}
        } catch {if(current===version)text('progress','Waiting for the local server…')}
      },1600);
    }catch(e){if(current===version){text('linkInfo',e.message);$('share').disabled=false}}
  });
}
function finishGuest(answer){
  if(scene!=='guest')return;
  endLink();
  const picks=Array.from({length:count-1},(_,i)=>({choice:i%plan.dishes.length,side:false}));
  picks.push(answer);
  review(picks);
}
function review(picks,added=[],keepScroll=false){
  const oldTop=$('extras')?.getBoundingClientRect().top;
  const {rows,total,finance,items,extras,basic}=bill(plan,picks,venue.extra,added);
  const giftKey=picks.at(-1).gift;
  const ctx=demoContext(venue);
  const gift=giftKey?Cakes.routes(ctx,0).find(r=>r.key===giftKey):null;
  if(giftKey&&(!gift||plan.route))throw Error('Invalid cake selection.');
  const cake=gift||plan.route;
  const smallFries=extras.reduce((sum,e)=>sum+e.price,0);
  const guestTotal=smallFries+(gift?.total||0);
  const locked=items.length>0,remaining=plan.limit-total;
  const available=suggestions(plan,picks,venue.extra,added);
  const included=(plan.drink?formatRow(count+' coolers',money(plan.drink)):'')+(plan.side?formatRow('Cheesy wedges',money(plan.side)):'')+
    (plan.dessert?formatRow('Chocolate truffle cake',money(plan.dessert)):'')+
    items.map(item=>formatRow(item.name,money(item.list))).join('');
  const cakeLine=cake?'<div class="cakeBar">'+extraPic(cake.photo)+'<div class="grow"><b>'+esc(cake.name)+' • '+(gift?'Guest pays':'You pay')+' '+money(cake.total)+'</b>'+
    '<small>'+esc(routeLabel(cake))+'</small><small class="onTime">'+esc(venue.name)+' • '+esc(cake.window)+' IST</small></div></div>':'';
  const shown=plan.addons.filter(item=>items.includes(item)||available.includes(item));
  const picksHtml=shown.map(item=>{
    const selected=added.includes(item.key);
    const id=item.key==='fries'?'addOn':'add-'+item.key;
    return '<button class="snack" id="'+id+'" data-snack="'+item.key+'" aria-pressed="'+selected+'" aria-label="'+(selected?'Remove ':'Add ')+item.name+' for '+money(item.price)+'">'+
      extraPic(item.photo)+'<span class="snackInfo"><b>'+item.name+'</b><small>'+item.portion+'</small><strong>'+money(item.price)+(item.price<item.list?' <s>'+money(item.list)+'</s>':'')+'</strong></span>'+
      '<span class="addAction">'+(selected?'Remove':'ADD +')+'</span></button>';
  }).join('');
  const offer=picksHtml?'<section class="addSection" id="extras"><div class="row snackHeader"><h3>For the table</h3><strong id="roomLeft" aria-live="polite">'+money(total)+' • '+money(remaining)+' left</strong></div>'+
    '<small>'+(locked?'Remove extras to edit mains.':'Adding an extra locks the mains. Remove it to edit.')+' Only items that fit are shown.</small>'+
    '<div class="snacks">'+picksHtml+'</div></section>':'';
  stage('review','Edit treat','<div class="pair"><article class="box stack"><div class="row"><h2>Your bill</h2><span class="private">'+icon('lock',15)+' Only you</span></div>'+
    '<div><b>'+esc(venue.name)+'</b><small>'+esc(caption())+'</small></div><div>'+
    rows.map(r=>formatRow(r.n+' × '+r.name,money(r.n*r.price))).join('')+included+
    (venue.live?liveSavings(venue):'<div class="saving">'+formatRow('Café discount','−'+money(finance.merchant))+(finance.swiggy?formatRow('Platform offer','−'+money(finance.swiggy)):'')+'</div>')+
    (plan.outside?formatRow('Cake from bakery',money(plan.route.price))+formatRow('Bakery delivery',money(plan.route.delivery)):'')+'</div>'+
    '<div class="summary" aria-live="polite"><div><b>Your total</b><small>Includes all charges</small></div><strong id="actual">'+money(total)+'</strong></div>'+
    '<small>Original menu maximum '+money(plan.max)+' • Actual picks '+money(basic.paid+plan.outside)+(locked?' + '+money(total-basic.paid-plan.outside)+' approved extras':'')+'.</small>'+
    (picksHtml?button('jumpExtras','<span class="peekPhotos">'+shown.slice(0,3).map(i=>extraPic(i.photo)).join('')+'</span><span class="grow">'+(locked?'Manage shared extras':'See '+available.length+' optional extra'+(available.length===1?'':'s'))+'</span>'+icon('forward',18),'peek'):'')+
    cakeLine+'</article><article class="box stack"><h2>Check the selections</h2><p>One guest picked. Edit the other sample choices here.</p><div id="seats">'+
    picks.map((p,i)=>'<button class="line full" data-seat="'+i+'" '+(locked?'disabled':'')+'><b>'+(i===0?'You':i===count-1?'Invited guest':'Guest '+i)+'</b><span>'+esc(plan.dishes[p.choice].name)+' '+icon('forward',15)+'</span></button>').join('')+
    '</div>'+formatRow('Separate guest bill'+(gift?' · Cake':'')+(smallFries?' · Small fries':''),money(guestTotal))+offer+
    button('staff','Review café checks '+icon('arrow'),'primary')+'</article></div>');
  if($('jumpExtras'))on('jumpExtras',()=>$('extras').scrollIntoView({block:'start'}));
  if(keepScroll&&$('extras'))window.scrollTo(0,window.scrollY+$('extras').getBoundingClientRect().top-oldTop);
  document.querySelectorAll('[data-snack]').forEach(b=>b.onclick=()=>{
    const key=b.dataset.snack;
    review(picks,added.includes(key)?added.filter(k=>k!==key):[...added,key],true);
    $(b.id)?.focus({preventScroll:true});
  });
  document.querySelectorAll('[data-seat]').forEach(b=>b.onclick=()=>{
    const i=Number(b.dataset.seat);
    if(i===count-1){
      modal('Guest’s selection','<div class="stack"><p>Only the guest can approve a separate bill. Preview again to change their selection.</p>'+button('again','Preview again')+'</div>');
      on('again',()=>{blank();preview()});return;
    }
    modal('Change sample dish','<div class="stack">'+plan.dishes.map((d,j)=>button('dish'+j,esc(d.name)+' · '+money(d.price),'option')).join('')+'</div>');
    plan.dishes.forEach((_,j)=>on('dish'+j,()=>{picks[i].choice=j;blank();review(picks)}));
  });
  on('staff',()=>{
    stage('staff','Back to host bill','<div class="pair"><article class="box stack"><div class="eyebrow accent">Café view · Simulation</div><h2>'+esc(venue.name)+'</h2><p>'+esc(caption())+' · '+count+' covers</p><div>'+
      rows.map(r=>formatRow(r.name,'× '+r.n)).join('')+included+(gift&&!gift.external?formatRow('Cake · guest pays',money(gift.total)):'')+(smallFries?formatRow('Small fries · guest pays',money(smallFries)):'')+'</div>'+
      (cake?'<div class="notice"><b>'+(cake.external?'Accept bakery handoff':'Prepare one cake')+'</b><small>'+esc(cake.name)+' • '+esc(cake.source)+' • '+esc(cake.window)+' IST</small></div>':'')+'</article>'+
      '<article class="box stack"><h2>Separate checks</h2><div>'+formatRow('Host · Café',money(finance.paid))+formatRow('Guest · Café',money(smallFries+(gift&&!gift.external?gift.total:0)))+
      (cake?.external?formatRow((gift?'Guest':'Host')+' · Bakery incl. delivery',money(cake.total)):'')+
      '</div><p>Check the table, prices, timing and stock before serving.</p><div id="decision" class="stack">'+
      button('confirm','Simulate café acceptance','primary')+(cake?.external?button('delay','Simulate a 12 min bakery delay'):'')+button('expire','Simulate expired quote')+button('stock','Simulate unavailable dish')+'</div>'+
      '<small>'+esc(disclosure())+'</small><details class="ledger"><summary>Demo economics per attended table</summary>'+
      formatRow('Fee before tax',money(finance.fee))+formatRow('Swiggy contribution',money(finance.platform))+formatRow('Café contribution',money(finance.cafe))+
      '<small>Modelled after displacement. Excludes fixed costs, guest extras and third-party bakery sales. See the financial report.</small></details></article></div>');
    on('back',()=>review(picks,added));
    function close(message){
      view('decision','<div role="status" class="'+(!message?'math':'error')+'">'+(message||'Demo accepted · TREAT 04. No actual booking or charge.')+'</div>'+button('reset','Back to planner'));
      on('reset',home);on('back',home);view('back',icon('back')+'Back to planner');
    }
    const expired='Quote expired. No reservation or charge. Recheck the menu.';
    async function accept(delay=0){
      if(Date.now()>=validUntil||staleQuote())return close(expired);
      if(venue.live){
        const btn=$('confirm');btn.disabled=true;btn.textContent='Checking with Swiggy…';
        const ok=await refreshLive(venue).catch(()=>false);
        if(!btn.isConnected)return;
        if(!ok||Date.now()>=validUntil||staleQuote())return close('The same offer and slot could not be confirmed. Check Dineout again. Nothing charged.');
      }
      if(cake&&!Cakes.find(ctx,cake.key,Date.now(),delay))return close('Cake timing no longer fits. Nothing charged. Choose a fresh window or continue without cake.');
      close();
    }
    on('confirm',()=>accept());
    if($('delay'))on('delay',()=>accept(12));
    on('expire',()=>close(expired));
    on('stock',()=>close('A dish is unavailable. Nothing was substituted or charged. Edit the mains and collect fresh choices.'));
  });
}
function dealLabel(d){
  const price=d.type==='free'?(canChoose(d)||d.one?'Free reservation':'Unconfirmed reservation'):d.type==='paid'?'Paid cover '+d.fee:'Check cover';
  return [d.title,price,d.one?'One membership required':'',d.percent?d.percent+'% advertised':''].filter(Boolean).join(' · ');
}
function canChoose(d){return d.type==='free'&&!d.one&&!!d.ticketId&&!!d.itemId&&Number.isSafeInteger(d.slotId)}
function liveSavings(v){
  const stale=staleSlot(v);
  return '<div class="liveDeal"><b>'+esc(stale?'Dineout slot expired':dealLabel(v.deal))+'</b>'+
    '<small>'+esc(stale?'Refresh the sitting to proceed.':'Swiggy Dineout • Checked '+timeIST(v.checked)+' IST. Eligibility and the final bill require confirmation. ₹0 counted toward your budget.')+'</small></div>';
}
function termsFor(r,details){
  const lines=[...(r.offers||[]),...(r.bank||[]).map(t=>'Bank • '+t),...(r.deals||[]).map(t=>'Listing • '+t),
    ...(details?.deals||[]).map(d=>[d.title,d.description,d.percent?d.percent+'% advertised':'',d.category,d.cover>0?'Cover ₹'+d.cover:'',...(d.terms||[])].filter(Boolean).join(' · '))];
  return (details?.timings?'<small>'+esc(details.timings)+'</small>':'')+
    (lines.length?'<details><summary>Restaurant & payment offers ('+lines.length+')</summary>'+lines.map(t=>'<small>'+esc(t)+'</small>').join('')+
      '<small>Check eligibility with Swiggy. No bank cashback or listing discounts deducted here.</small></details>':'');
}
function choosePlace(next){
  date=next.date;time=next.time;areaKey=next.area==='ecity'?'all':next.area;
  const record=outlets.find(v=>v.url.includes('-'+next.id+'/dineout'));
  const unverified={...outlets[0],id:-1,food:'',scores:{},dishes:outlets[0].dishes.map((d,i)=>({...d,name:['Paneer burger','Veg burger','Chicken burger'][i],rating:null}))};
  blank();select({...record||unverified,...next});
}
function finder(live=true,area=venue?.area||(areaKey==='all'?'bengaluru':areaKey),date=today(2),query='cafe'){
  const cities=Object.fromEntries(Object.entries(areas).map(([key,[a,b]])=>[key,a+', '+b]));
  cities.ecity='Electronic City, Bengaluru';
  modal('Find a table','<div class="stack"><div class="tabs">'+
    '<button id="demoTab" aria-pressed="'+!live+'">Demo cafés</button><button id="liveTab" aria-pressed="'+live+'">Swiggy MCP</button></div>'+
    '<label>Neighbourhood<select id="neighbourhood">'+options(cities,area)+'</select></label>'+
    '<label>Starting date · IST<input type="date" min="'+today()+'" id="date" value="'+esc(date)+'"></label>'+
    '<div id="finderMain" class="stack"></div><div class="error" id="findError" role="alert"></div><div id="results" class="stack" aria-live="polite"></div></div>');
  const values=()=>[$('neighbourhood').value,$('date').value||today()];
  on('demoTab',()=>{if(values()[0]==='ecity'){location.assign('/host');return}areaKey=values()[0];blank();browse()});
  on('liveTab',()=>finder(true,...values()));
  function checkDate(){
    if(!$('date').value||!$('date').validity.valid||$('date').value<today()){text('findError','Choose today or later in India.');return false}
    text('findError','');return true;
  }

  if(!local){
    view('finderMain','<p>Live Dineout discovery needs the local app. Run <b>npm start</b> in My_Treat and open <a href="http://localhost:42568/">localhost:42568</a>.</p><small>You can still try the complete sample menu under Demo cafés.</small>');return;
  }
  if(!connected){
    view('finderMain','<p>Check Swiggy’s restaurant offers, cover charges and available times. Sign in on Swiggy. Dineout does not request Food history.</p>'+
      button('login','Connect Swiggy','primary')+'<small>No reservation, cart or payment. Your private budget stays here.</small>');
    on('login',async()=>{
      if(!checkDate())return;
      const b=$('login');b.disabled=true;b.textContent='Opening Swiggy…';
      try{
        const {url}=await api('login');
        if(!b.isConnected)return;
        if(new URL(url).origin!=='https://mcp.swiggy.com')throw Error('Unexpected sign-in service.');
        sessionStorage.setItem('resume',JSON.stringify({query,area:values()[0],date:values()[1],count,cap:limit(),cake:$('cake').checked,veg:active('veg'),stars:active('rating'),strict:active('itemRating'),host}));
        location.assign(url);
      }catch(e){if(b.isConnected){text('findError',e.message);b.disabled=false;b.textContent='Try connecting again'}}
    });
    return;
  }
  view('finderMain','<div class="row"><span class="status">Dineout MCP connected</span>'+button('logout','Disconnect','ghost')+
    '</div><form class="stack" id="searchForm"><label>Restaurant, cuisine or vibe<input id="query" required maxlength="60" value="'+esc(query)+'" placeholder="Try Italian or rooftop"></label>'+
    '<button class="primary" id="searchBtn">Search Dineout '+icon('search')+'</button></form>');
  on('logout',async()=>{
    try{
      await api('disconnect');connected=false;foodConnected=false;completed90=0;accountSource='Manual';render();
      if(venue?.live)browse()
      finder(true,...values());
    }catch(e){text('findError',e.message)}
  });
  let request=0;
  function clear(){request++;text('findError','');view('results','');$('searchBtn').disabled=false}
  $('neighbourhood').onchange=$('date').onchange=$('query').oninput=clear;
  const form=$('searchForm');
  form.onsubmit=async e=>{
    e.preventDefault();clear();if(!checkDate())return;
    const [a,d]=values(),q=$('query').value.trim(),token=request;
    if(!q){text('findError','Enter one search term.');return}
    const current=()=>form.isConnected&&request===token;
    $('searchBtn').disabled=true;
    text('results','Looking for places on Dineout…');
    try{
      let {restaurants}=await api('search',{area:a,query:q});
      if(active('rating'))restaurants=restaurants.filter(r=>Number(r.rating)>=4.5);
      if(!current())return;
      const showResults=()=>{
        view('results',restaurants.length?'<small>Choose a restaurant for times. Dish ratings and sample package checks follow selection.</small>'+
          restaurants.map((r,i)=>button('rest'+i,'<b>'+esc(r.name)+'</b>'+(r.rating?' · ★ '+esc(r.rating):'')+
            '<small>'+[r.locality,r.distance,r.cuisine].filter(Boolean).map(esc).join(' · ')+'</small><small>'+esc(r.cost)+
            (r.cost&&!/for two/i.test(r.cost)?' for two':'')+'</small>'+
            (r.offers?.[0]?'<small class="liveBadge">'+esc(r.offers[0])+' • Check terms</small>':''),'option')).join(''):'<small>No matches. Try another term or neighbourhood.</small>');
        restaurants.forEach((r,i)=>on('rest'+i,async()=>{
          text('findError','');text('results','Checking offers and times for '+r.name+'…');
          try{
            const result=await api('slots',{id:r.id,date:d});
            if(!current())return;
            const dates=[...new Set(result.slots.map(s=>s.date))].sort();
            const draw=day=>{
              const times=result.slots.filter(s=>s.date===day).flatMap(s=>s.deals.map(deal=>({...s,deal})));
              view('results',button('return','← Restaurants','ghost')+'<h3>'+esc(r.name)+'</h3>'+
                termsFor(r,result.details)+'<small>Dineout · Checked '+new Date(result.checked).toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata'})+' IST. Group size still needs confirmation.</small>'+
                '<div class="timebar">'+dates.map((v,j)=>'<button id="day'+j+'" aria-pressed="'+(v===day)+'">'+esc(shortDate(v))+'</button>').join('')+'</div>'+
                (times.length?'<small>Pick a free, unrestricted reservation to model a menu. Paid, One and unconfirmed covers are shown for reference.</small>':'<p>No available times returned for this period.</p>')+
                times.map((s,j)=>{
                  const canUse=canChoose(s.deal);
                  return '<button id="opt'+j+'" class="option" '+(canUse?'':'disabled')+'><b>'+esc(s.time)+' · '+esc(s.meal)+'</b>'+
                    '<small>'+esc(dealLabel(s.deal))+'</small></button>';
                }).join(''));
              on('return',showResults);
              dates.forEach((v,j)=>on('day'+j,()=>draw(v)));
              times.forEach((s,j)=>on('opt'+j,()=>{
                if(staleSlot({checked:result.checked,startsAt:s.startsAt})){text('findError','These times are stale. Select the restaurant again.');showResults();return}
                if(canChoose(s.deal))choosePlace({deal:s.deal,details:result.details,area:a,name:r.name,locality:r.locality,date:day,time:s.time,live:true,startsAt:s.startsAt,checked:result.checked,id:r.id,rating:r.rating});
              }));
            };
            draw(dates[0]);
          }catch(err){if(current()){text('findError',err.message);showResults()}}
        }));
      };
      showResults();
    } catch(err){if(current()){text('results','');text('findError',err.message)}}
    finally{if(current())$('searchBtn').disabled=false}
  };
}
on('find',()=>finder(true));
async function start(){
  if(studyRun){
    $('cake').checked=true;
    for(const id of ['slot','cake','location','find','help','treat','home','itemRating','veg','budget'])$(id).disabled=true;
    select(outlets[0],'party');return
  }
  render();
  if(!local)return;
  const hash=location.hash;
  const foodReturn=['#food-connected','#food-failed'].includes(hash);
  const callback=foodReturn||['#connected','#signin-failed'].includes(hash);
  const saved=callback?JSON.parse(sessionStorage.getItem('resume')||'{}'):{};
  if(callback){
    history.replaceState(null,'','/planner.html');
    sessionStorage.removeItem('resume');
    if(saved.count){
      count=saved.count;host=saved.host;
      $('budget').value=saved.cap?.toLocaleString('en-IN')??'';$('cake').checked=saved.cake;$('veg').setAttribute('aria-pressed',String(!!saved.veg));$('rating').setAttribute('aria-pressed',String(!!saved.stars));$('itemRating').setAttribute('aria-pressed',String(!!saved.strict));render();
    }
  }
  try {const status=await api('status');connected=!!status.connected;foodConnected=!!status.food}catch{}
  if(foodReturn){
    const v=outlets.find(x=>x.id===saved.venueId);
    areaKey=areas[saved.area]?saved.area:'bengaluru';
    date=saved.date||today(2);time=saved.time||'4:00 PM';
    if(saved.areaInputs)priceOverrides.set(slotKey(areaKey),saved.areaInputs);
    if(v){select(v,saved.selectedBundle);blocked=saved.blocked||[];cakeChoice=saved.cakeChoice||'house'}
    render();openOffers(areaKey);$('accountPanel').open=true;
    text('foodNotice',foodConnected?'Food connected. Select a saved location to count orders.':'Sign-in incomplete. Reconnect or enter a count manually.');
    return;
  }
  if(callback||hash==='#find'||hash==='#ecity'){
    const fromMenu=new URLSearchParams(location.search);
    const day=fromMenu.get('day');
    const preferred=hash==='#ecity'&&/^\d{4}-\d{2}-\d{2}$/.test(day)&&day>=today()?day:saved.date;
    finder(true,hash==='#ecity'?'ecity':saved.area,preferred,saved.query||fromMenu.get('q')?.slice(0,60)||'cafe');
    if(callback&&!connected)text('findError','Swiggy sign-in was not completed. Please reconnect.');
  }
}
start();
