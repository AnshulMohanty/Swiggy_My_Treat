'use strict';
const $=id=>document.getElementById(id);
const money=value=>'₹'+value.toLocaleString('en-IN',Number.isInteger(value)?{}:{minimumFractionDigits:2,maximumFractionDigits:2});
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shapes={
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  down:'m6 9 6 6 6-6', forward:'m9 6 6 6-6 6', arrow:'M4 12h16m-6-6 6 6-6 6',
  back:'M20 12H4m6 6-6-6 6-6', close:'m6 6 12 12M6 18 18 6',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 0 1 6 0c0 3-3 2.5-3 5m0 3v.2',
  gift:'M4 11v10h16V11M2 7h20v4H2ZM12 7v14m0-14C12-2 1 2 6 6q1 1 6 1C12-2 23 2 18 6q-1 1-6 1Z',
  search:'M17 10A7 7 0 1 1 3 10a7 7 0 0 1 14 0Zm-2 5 6 6',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',
  seat:'M11 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0ZM1 20a6.5 6 0 0 1 13 0M15 5a3.5 3.5 0 0 1 0 7m2 3q5 0 5 5',
  cash:'M19 8V4L4 6a2 2 0 0 0-1 2v10a2 2 0 0 0 2 2h16V8H4m17 4h-4a2 2 0 0 0 0 4h4',
  cake:'M3 20V10h18v10M2 20h20M3 14q2 4 5 0 4 4 8 0 3 4 5 0M7 10V7m5 3V7m5 3V7M7 4V3m5 1V2m5 2V3',
  food:'M3 3v5q0 3 4 3t4-3V3M7 3v18m13 0V3q-5 3-5 10h5',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Zm-10-6v6l4 2',
  check:'m4 12 5 5L20 6', shield:'M12 2 3 6v5c0 5 4 9 9 11 5-2 9-6 9-11V6ZM8 12l3 3 5-6',
  edit:'m4 16 12-12q2-2 4 0t0 4L8 20l-5 1ZM14 6l4 4'
};
const icon=(name,size=21)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+shapes[name]+'"/></svg>';
const local=location.protocol==='http:' && location.hostname==='localhost';
async function api(path,body={}){
  if(!local) throw Error('Start the local app with npm start to use Swiggy and invitation links.');
  let result;
  try {
    result=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(30000)});
  } catch {throw Error('The local server did not respond. Check that npm start is running.')}
  const json=await result.json();
  if(!result.ok) throw Error(json.error||'Please try again.');
  return json;
}
function dish(d,i,guest=false) {
  const photo=d.photo<0?'<span class="photo placeholder">'+icon('food',32)+'</span>':'<span class="photo '+(d.photo<9?'placePic':d.photo<18?'mainPic':'')+' photo'+(d.photo%9)+'"></span>';
  const content=photo+'<span class="dishInfo"><span class="diet '+(d.veg?'veg':'meat')+'" role="img" aria-label="'+(d.veg?'Vegetarian':'Chicken')+'"></span><b>'+esc(d.name)+'</b></span><span class="price">'+(guest?'Included':money(d.price)+(d.rating?' <em>★ '+d.rating+'</em>':''))+'</span>';
  return guest?'<button class="dish" data-choice="'+i+'" aria-pressed="false">'+content+'</button>':'<div class="dish">'+content+'</div>';
}
const extraPic=photo=>'<span class="photo extraPic photo'+photo+'" aria-hidden="true"></span>';
function routeLabel(cake){
  return cake.external?cake.source+' • '+cake.km+' km • '+money(cake.price)+' + '+money(cake.delivery)+' delivery':'Made here • 0 km • No delivery fee';
}
function cakeCards(routes,selected){
  return '<div class="cakeList">'+routes.map(r=>
    '<button type="button" data-cake="'+r.key+'" class="cakeOption" aria-pressed="'+(r.key===selected)+'" '+(r.reason?'disabled':'')+'>'+
    extraPic(r.photo)+'<span class="grow"><span class="row"><b>'+esc(r.name)+'</b><strong>'+money(r.total)+'</strong></span>'+
    '<small>'+esc(routeLabel(r))+'</small><small class="'+(r.reason?'late':'onTime')+'">'+esc(r.reason||'At table '+r.window+' • Order by '+Cakes.clock(r.by))+'</small></span></button>'
  ).join('')+'</div>';
}
function cakeNote(ctx){
  return '<small class="cakeNote">Meal at '+Cakes.clock(ctx.at)+' IST • ½ kg each. Demo bakeries within 2 km must arrive within 5 minutes of service. Prices include all charges.</small>';
}
function guestView(root,menu,onSave) {
  const routes=Cakes.routes(menu.giftContext),available=routes.filter(r=>!r.reason);
  const canGift=available.length>0;
  const cheapest=available.slice().sort((a,b)=>a.total-b.total)[0];
  const toggle=canGift?'<label class="giftSwitch">'+icon('cake',19)+' Gift a cake <input type="checkbox" class="switch" id="giftCake" aria-controls="giftPicker"></label>':'';
  root.innerHTML='<article class="guestTicket"><div class="partyPhoto"></div><div class="ticketText"><span class="eyebrow">YOU’RE INVITED</span><h1>'+esc(menu.host)+'’s treat!</h1><p>'+esc(menu.place)+'</p><small>'+esc(menu.slot)+'</small></div></article>'+
    '<article class="box guestMenu"><div class="row guestTop"><h2>Choose a main</h2>'+toggle+'</div><p>'+esc(menu.includes)+'</p>'+
    (canGift?'<div id="giftPicker" hidden><div class="giftLead"><b>For '+esc(menu.host)+' • You pay separately</b>'+cakeNote(menu.giftContext)+'</div><div id="giftCards"></div></div>':
      (routes.length?'<small class="cakeNote">No cake meets this meal’s timing and rating requirements.</small>':''))+
    '<div class="dishes">'+menu.dishes.map((d,i)=>dish(d,i,true)).join('')+'</div>'+
    (menu.canExtra===false?'':'<label class="side row"><span><b>Small fries on my own bill</b><small>Optional · I’ll pay '+money(menu.extra)+' separately</small></span><input type="checkbox" id="side"></label>')+
    '<button class="primary full" id="pick" disabled>Choose a dish</button><small class="error" role="alert" id="pickError"></small></article>';
  let choice,cake;
  const update=()=>{
    $('pick').disabled=choice===undefined;
    const due=($('side')?.checked?menu.extra:0)+(cake?.total||0);
    $('pick').textContent=choice===undefined?'Choose a dish'+(due?' · I pay '+money(due):''):'Confirm my pick · I pay '+money(due);
  };
  function chooseGift(next){
    cake=next;
    $('giftPicker').hidden=!cake;
    $('giftCards').innerHTML=cake?cakeCards(routes,cake.key):'';
    root.querySelectorAll('[data-cake]').forEach(b=>b.onclick=()=>chooseGift(available.find(r=>r.key===b.dataset.cake)));
    update();
  }
  if(canGift)$('giftCake').onchange=()=>chooseGift($('giftCake').checked?cheapest:null);
  root.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{
    choice=Number(b.dataset.choice);
    root.querySelectorAll('[data-choice]').forEach(el=>el.setAttribute('aria-pressed',el===b?'true':'false'));
    update();
  });
  if($('side'))$('side').onchange=update;
  $('pick').onclick=async()=>{
    const side=!!$('side')?.checked;
    if(cake&&!Cakes.find(menu.giftContext,cake.key)){
      $('pickError').textContent='Cake cutoff passed. Pick another or turn off Gift a cake.';return;
    }
    const controls=root.querySelectorAll('input:enabled,button:enabled');
    controls.forEach(e=>e.disabled=true);
    try { await onSave({choice,side,...(cake?{gift:cake.key}:{})},cake) }
    catch (e){controls.forEach(el=>el.disabled=false);$('pickError').textContent=e.message}
  };
}
