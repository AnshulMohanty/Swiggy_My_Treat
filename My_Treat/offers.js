'use strict';
// Demo inputs are ephemeral. A neighbourhood is a public map centre, never a device location.
const offerCoords={bengaluru:[12.9352,77.6245],indiranagar:[12.9784,77.6408],church:[12.9755,77.6048]};
const priceOverrides=new Map();
const studyRun=location.hash==='#study';
let completed90=0,foodConnected=false,accountSource='Manual';
function slotKey(area){return [area,date,time].join('|')}
const freshForecast=x=>x.weatherSource!=='Open-Meteo'||(Number.isFinite(x.checked)&&Date.now()-x.checked<1800000&&Date.now()>=x.checked);
function offerInputs(area){
  const saved=priceOverrides.get(slotKey(area));
  const context={...pricingInputs(area,time==='5:30 PM'),...saved,account:completed90};
  if(!freshForecast(context))Object.assign(context,{rain:null,weatherSource:'Expired'});
  return context;
}
function parseFourWeeks(raw){
  const weeks=raw.split(',').map(x=>x.trim());
  if(![1,4].includes(weeks.length)||weeks.some(x=>!/^\d{1,5}$/.test(x)))return null;
  const avg=weeks.reduce((s,x)=>s+Number(x),0)/weeks.length;
  return avg>=1?avg:null;
}
// One row per comparable sitting. Process the file locally, retaining just five counts.
function readLocalCounts(csv,area,day,slot){
  const header='area,date_ist,time_ist,lead_hours,orders';
  const [first,...lines]=csv.replace(/^\uFEFF/,'').trim().split(/\r?\n/);
  if(first!==header||lines.length>1500)throw Error('Use the five columns shown and at most 1,500 rows.');
  const target=Date.parse(day+'T00:00:00Z'),hour=slot==='4:00 PM'?'16:00':'17:30';
  const counts=Array(5).fill(null);
  let lead=null;
  for(const row of lines){
    const [key,dateKey,timeKey,hours,value,...rest]=row.split(',').map(s=>s.trim());
    if(!Object.hasOwn(offerCoords,key)||!/^\d{4}-\d\d-\d\d$/.test(dateKey)||!Number.isFinite(Date.parse(dateKey))||
       new Date(dateKey).toISOString().slice(0,10)!==dateKey||!['16:00','17:30'].includes(timeKey)||
       !/^\d{1,4}$/.test(hours)||!/^\d{1,5}$/.test(value)||rest.length)throw Error('Check the dates, area codes, times and whole counts.');
    const week=(target-Date.parse(dateKey))/604800000;
    if(key!==area||hour!==timeKey||!Number.isInteger(week)||week<0||week>4)continue;
    if(counts[week]!==null||lead!==null&&lead!==+hours)throw Error('Use one count per week at the same booking lead time.');
    counts[week]=+value;lead=+hours;
  }
  if(counts.includes(null))throw Error('Include this sitting and all four preceding weeks for the same area and time.');
  if(counts.some(n=>n<10))throw Error('Small group suppressed. Use area aggregates of at least 10 orders per week.');
  return {recent:counts[0],weeks:counts.slice(1).join(','),lead};
}
async function fetchForecast(area,day,slot){
  const [latitude,longitude]=offerCoords[area];
  const hour=slot==='4:00 PM'?'16:00':'18:00';
  const query=new URLSearchParams({latitude,longitude,timezone:'Asia/Kolkata',hourly:'precipitation_probability,precipitation',start_date:day,end_date:day});
  const response=await fetch('https://api.open-meteo.com/v1/forecast?'+query,{
    credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8000)
  });
  if(!response.ok)throw Error('No forecast.');
  const data=await response.json();
  const pos=data.hourly?.time?.indexOf(day+'T'+hour);
  const rain=data.hourly?.precipitation_probability?.[pos];
  if(data.utc_offset_seconds!==19800||!(pos>=0)||data.hourly_units?.precipitation_probability!=='%'||
     !Number.isFinite(rain)||rain<0||rain>100)throw Error('Forecast is incomplete.');
  const mm=data.hourly.precipitation?.[pos];
  return {rain,mm:Number.isFinite(mm)&&mm>=0?mm:null,weatherSource:'Open-Meteo',checked:Date.now(),hour};
}
const timeIST=t=>new Date(t).toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'});
const asPercent=n=>Number((n/100).toFixed(2))+'%';
const effect=n=>(n>0?'+':'')+Number((n/100).toFixed(2))+' pp';
function weatherLabel(x){
  if(x.weatherSource==='Open-Meteo')return 'Open-Meteo • Hour ending '+x.hour+' IST'+(x.mm===null?'':' • '+x.mm+' mm')+' • fetched '+timeIST(x.checked);
  if(x.weatherSource==='Expired')return 'Forecast expired. No weather adjustment until refreshed.';
  return x.rain===null?'No forecast used. Leave blank for a neutral adjustment.':'Manual rain scenario • no live forecast';
}
function openOffers(area=venue?.area||(areaKey!=='all'?areaKey:'bengaluru')){
  const bridge=area==='ecity'?window.cityOffer:null;
  if(venue?.live||studyRun)return;
  const base=offerInputs(area);
  let wx={...base},revision=0,source=accountSource;
  const example=bridge?.venue||venue||outlets.find(x=>x.area===area);
  const current=bridge?bridge.score(base):scoreFor(example);
  const target=bridge?current.fit:plan||current.fit||current.options[0];
  const field=(id,title,val,max,min=0)=>'<label>'+title+'<input type="number" inputmode="numeric" min="'+min+'" max="'+max+'" step="1" id="'+id+'" value="'+esc(val??'')+'"></label>';
  modal('How your offer works','<form class="stack offerForm" id="offerForm">'+
    '<div class="row areaOffer">'+(venue||bridge?'<b>'+esc(bridge?'Electronic City':areas[area][0])+'</b>':'<select id="offerArea" aria-label="Offer area">'+options(Object.fromEntries(Object.entries(areas).map(([k,a])=>[k,a[0]])),area)+'</select>')+
    '<small>'+esc(fullDate())+' IST</small></div>'+
    '<div class="offerReceipt" id="offerReceipt" aria-live="polite"></div>'+
    '<div><b>Local orders</b><small id="pulseLabel">'+esc(base.origin)+' counts • same area, hour and booking lead time</small></div>'+
    '<div class="offerFields">'+field('recentOrders','Latest count',base.recent,99999)+
    '<label>Usual count<input id="normalOrders" value="'+esc(base.weeks||base.normal)+'" maxlength="30"></label></div>'+
    '<small>Enter an average or four weekly counts, separated by commas. Averages below 10 have no effect.</small>'+
    '<details class="calculation"><summary>Import area counts</summary><small>Choose a CSV with five weekly rows for '+esc(area)+' at '+(time==='4:00 PM'?'16:00':'17:30')+' IST, ending '+esc(date)+'. Same lead time, at least 10 orders per row. Aggregates only. File stays here.</small>'+
    '<small>area,date_ist,time_ist,lead_hours,orders</small><input id="areaCounts" type="file" accept=".csv,text/csv" aria-label="Weekly area counts"><small id="importState" role="status"></small></details>'+
    '<div class="offerFields">'+field('account90','My orders · 90 days',base.account,9999)+field('campusMeal','Campus meal · ₹',base.benchmark,5000,1)+'</div>'+
    '<small>Use 0 to skip history. The campus meal estimate is shared. Your income and budget stay out of the rate.</small>'+
    (local?'<details class="calculation" id="accountPanel"><summary>Import recent orders · Swiggy Food</summary>'+
      '<small>Optional. Read saved location labels and up to 15 recent orders across all addresses. Only the count is used. No items, names or addresses are saved.</small>'+
      '<div id="foodImport"></div><small id="foodNotice" role="status"></small></details>':'')+
    '<div class="offerFields weatherFields">'+field('rainChance','Rain chance · %',base.rain,100)+button('forecast','Check forecast','secondary')+'</div>'+
    '<small id="weatherState" role="status"></small><small>Forecast for the area centre and day by <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo ↗</a>.</small>'+
    '<details class="calculation"><summary>See the calculation</summary><div id="offerMath"></div></details>'+
    '<div class="row offerAction">'+button('resetOffers','Reset','ghost')+'<button id="applyOffer" class="primary">Update offers</button></div>'+
    '<small>Prototype rates apply to this sitting. Order count stays in this tab. No coupon stacking.</small></form>');
  const form=$('offerForm');
  let demandSource=base.origin;
  const number=id=>$(id).valueAsNumber;
  for(const id of ['forecast','resetOffers'])$(id).type='button';
  if($('offerArea'))$('offerArea').onchange=()=>openOffers($('offerArea').value);
  const problem=msg=>{text('offerReceipt',msg);text('offerMath','');$('applyOffer').disabled=true};
  function recalc(){
    const normal=parseFourWeeks($('normalOrders').value);
    const recent=number('recentOrders'),benchmark=number('campusMeal'),account=number('account90');
    const rain=$('rainChance').value===''?null:number('rainChance');
    if(!normal||![recent,benchmark,account].every(Number.isInteger)||!form.checkValidity())return problem('Check the counts, benchmark and rain percentage.');
    const values={recent,normal,benchmark,account,rain,weeks:$('normalOrders').value,
      weatherSource:wx.weatherSource,checked:wx.checked,hour:wx.hour,mm:wx.mm,origin:demandSource};
    if(!freshForecast(values))return problem('Refresh the weather or clear the rain field.');
    text('pulseLabel',values.origin+' • '+normal+' usual • '+(source==='Food'?'at least ':'')+(source==='Food'?(Math.floor(account/3*10)/10).toFixed(1):(account/3).toFixed(1))+' orders/month ('+(source==='Food'?'Food sample':'self-report')+')');
    text('weatherState',weatherLabel(values));
    const x=offerSignal(area,values,bridge?.medians);
    const q=bridge?bridge.score(values):quote(example,count,limit(),$('cake').checked,active('veg'),active('itemRating'),venue?blocked:[],{inputs:values,route:selectedCake(example)});
    const result=q.options.find(o=>o.key===target?.key)||q.fit||q.options[0];
    const old=current.options.find(o=>o.key===result?.key);
    view('offerReceipt',result?'<div class="row"><strong>'+(result.discount?money(result.discount)+' off':'List prices')+'</strong><b>'+money(result.max)+' max</b></div>'+
        '<small>'+esc(example.name)+' · '+esc(result.name)+' · '+(bridge?bridge.count:count)+' people</small>'+
        '<small>'+(old&&old.discount!==result.discount?'Was '+money(old.discount)+' off • ':'')+money(result.merchant)+' café + '+money(result.swiggy)+' platform'+(result.fits?'':' • Over budget')+'</small>':
        esc(example.name)+' • '+esc(q.reason||'Adjust your choices.'));
    view('offerMath',formatRow('Starting rate','7.5%')+
      formatRow('Local orders vs usual',effect(x.demand))+formatRow('Order frequency',effect(x.repeat))+
      formatRow('Meal affordability',effect(x.access))+formatRow('Rain reserve',effect(x.weather))+
      formatRow('Rate after 12% limit',asPercent(x.rate))+
      '<small>pp = percentage points. Median for one is '+money(x.median)+' across '+x.pool+(x.cityPool?' city':' local')+' listings. No individual income estimate.</small>'+
      (result?formatRow('Eligible meal base',money(result.eligibleBase))+formatRow('Before margin checks',money(result.desired))+
        formatRow('Final saving',money(result.discount))+'<small>'+(bridge?'Cheapest covered choice per diner plus table extras.':'Lowest menu main per diner plus included drinks and sides.')+' Cake and delivery excluded. Capped at ₹45 per seat, rounded down to ₹5. Both businesses must clear their minimum contribution.</small>':''));
    $('applyOffer').disabled=false;
    return values;
  }
  $('areaCounts').onchange=async e=>{
    const file=e.target.files?.[0];if(!file)return;
    const key=slotKey(area);
    try{
      if(file.size>100000)throw Error('Limit the CSV to 100 KB.');
      const csv=await file.text();
      if(!form.isConnected||key!==slotKey(area)||file!==e.target.files[0])return;
      const parsed=readLocalCounts(csv,area,date,time);
      $('recentOrders').value=parsed.recent;$('normalOrders').value=parsed.weeks;
      demandSource='CSV · '+parsed.lead+'h ahead';
      text('importState','Five weeks matched. Review and update offers.');recalc();
    }catch(err){if(form.isConnected)text('importState',err.message+' Counts unchanged.')}
    finally{e.target.value=''}
  };
  form.oninput=e=>{
    if(['normalOrders','recentOrders'].includes(e.target.id)){demandSource='Entered';text('importState','')}
    if(e.target.id==='account90')source='Manual';
    if(e.target.id==='rainChance'){revision++;wx={weatherSource:e.target.value?'Manual':'None'};$('forecast').disabled=false;$('forecast').textContent='Check forecast'}
    recalc();
  };
  on('forecast',async()=>{
    const rev=++revision;
    const b=$('forecast');b.disabled=true;b.textContent='Checking…';
    try{
      const forecast=await fetchForecast(area,date,time);
      if(!form.isConnected||revision!==rev)return;
      wx=forecast;$('rainChance').value=wx.rain;recalc();
    } catch {
      if(!form.isConnected||revision!==rev)return;
      wx={weatherSource:'None'};$('rainChance').value='';recalc();
      text('weatherState','Forecast unavailable. No weather adjustment. Retry or enter a scenario.');
    } finally{if(form.isConnected&&revision===rev){b.disabled=false;b.textContent='Check forecast'}}
  });
  if(local)foodControls(form,area,recalc,amount=>{
    source='Food';$('account90').value=amount;recalc();
  });
  on('resetOffers',()=>{completed90=0;accountSource='Manual';priceOverrides.delete(slotKey(area));render();openOffers(area)});
  form.onsubmit=e=>{
    e.preventDefault();
    const values=recalc();if(!values)return;
    completed90=values.account;accountSource=source;
    const {account,...areaOnly}=values;
    priceOverrides.set(slotKey(area),areaOnly);
    if(!venue&&!bridge)areaKey=area;
    blank();render();
  };
  recalc();
}

// Food is a separate, opt-in authorization. Connecting Dineout never requests Food data.
function foodControls(form,area,recalc,onCount){
  const root=$('foodImport'),notice=$('foodNotice');
  let request=0;
  const action=(id,label)=>'<button type="button" class="ghost" id="'+id+'">'+esc(label)+'</button>';
  function show(){
    if(!form.isConnected)return;
    root.innerHTML=foodConnected?action('showSaved','Choose saved location')+action('foodStop','Disconnect Food'):action('foodLogin','Connect Swiggy Food');
    if(!foodConnected){
      on('foodLogin',async()=>{
        const values=recalc();if(!values)return;
        const {account,...areaInputs}=values;
        const btn=$('foodLogin');btn.disabled=true;
        try{
          const {url}=await api('food-login');
          if(!btn.isConnected)return;
          if(new URL(url).origin!=='https://mcp.swiggy.com')throw Error('Check connection.');
          if(area==='ecity')window.cityOffer.save(areaInputs);
          else sessionStorage.setItem('resume',JSON.stringify({area,areaInputs,date,time,count,cap:limit(),host,venueId:venue?.id,
            cake:$('cake').checked,cakeChoice,veg:active('veg'),stars:active('rating'),strict:active('itemRating'),selectedBundle,blocked}));
          location.assign(url);
        }catch(e){notice.textContent=e.message;btn.disabled=false}
      });
      return;
    }
    on('foodStop',async()=>{
      try{await api('food-close');foodConnected=false;show();notice.textContent='Food session closed.'}
      catch(e){notice.textContent=e.message}
    });
    on('showSaved',()=>pick(1));
  }
  async function pick(page){
    const id=++request;
    notice.textContent='Checking saved locations…';
    try{
      const r=await api('food-options',{page});
      if(!form.isConnected||request!==id)return;
      root.innerHTML=r.options.map((o,i)=>action('location'+i,o.label)).join('')+(page>1?action('prevPage','Previous'):'')+
        (r.more?action('nextPage','More locations'):'')+action('cancelFood','Back');
      notice.textContent=r.options.length?'Choose one to request a count across all addresses. Location is required by Food MCP.':'No saved location here. Use a manual count instead.';
      if(r.more)on('nextPage',()=>pick(page+1));
      if(page>1)on('prevPage',()=>pick(page-1));
      on('cancelFood',show);
      r.options.forEach((item,i)=>on('location'+i,async()=>{
        root.replaceChildren();notice.textContent='Counting completed orders…';
        try{
          const result=await api('food-count',{key:item.key});
          foodConnected=false;
          if(!form.isConnected)return;
          if(!Number.isInteger(result.completed)||result.completed<0||result.completed>15)throw Error('Unusable count.');
          notice.textContent=result.completed+' confirmed within 90 days out of '+result.examined+' recent records. Lower bound only. '+result.skipped+' excluded. Food session closed.';
          onCount(result.completed);
        }catch(e){foodConnected=false;notice.textContent=e.message}finally{show()}
      }));
    }catch(e){if(form.isConnected&&id===request)notice.textContent=e.message}
  }
  show();
}
