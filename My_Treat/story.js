'use strict';
let demoSeats=4,demoStep=0,deckBusy=false,deckNachos=false;
const cuts=['Set the limit','Send the menu','Settle the bill'];
function liveExample(n=demoSeats,busy=false,withNachos=false){
 const p={person:config.person,v:venues[0],cap:2000,n,veg:false,strict:false,cake:null,inputs:{...pricingInputs('ecity'),recent:busy?60:30}};
 const combos=Treat.combinations(p);
 const plan=combos.find(c=>c.title==='Drinks for everyone')||combos[0];
 if(withNachos)plan.extras=[...plan.extras,plan.v.dishes.find(d=>d.name==='Plain Nachos').id];
 const seats=Array.from({length:n},(_,i)=>plan.ids[i%plan.ids.length]);
 return {p:plan,picks:seats,...Treat.settle(plan,seats)};
}
function homePage(){
 return `<section class="sunrise"><div class="shell opener">
 <div class="titleCopy"><div class="kicker"><i class="sparkStar">✳</i> Swiggy Dineout <span>/</span> Food for Thought 2.0</div>
 <h1>Your treat.<br><em>Their pick.<svg viewBox="0 0 380 20" aria-hidden="true"><path fill="currentColor" d="M1 16Q119 -11 372 9Q383 11 371 13Q136 5 8 20Z"/></svg></em></h1>
 <p>Set one budget for the whole table. Let friends choose what they love, and know the most you’ll pay before you invite them.</p>
 <div class="roleLinks">${link('host','Host a treat '+icon('arrow',19),'cta')}${link('friend',icon('gift',19)+' Join as a friend','secondaryCTA')}</div>
 <div class="tiny">${icon('pin',16)} Electronic City, Bengaluru <span></span> 4–8 people</div></div>
 <div class="scene" id="scene"><div class="glow"></div><div class="halo"></div><canvas aria-hidden="true"></canvas>
 <img class="feast" alt="A birthday spread with a burger, shake, brownie and fries" src="${local?'/':''}assets/feast.png">
 <div class="floatLabel">${icon('shield',17)} Budget protected</div>
 <div class="sceneTicket"><span><small>${money(2000)} budget</small><b id="perSeat">${money(Math.floor(2000/demoSeats))} per seat</b></span>
 <div class="stepper">${act('seats:-1','−','','aria-label="Fewer people"')}<b id="demoSeats">${demoSeats}</b>${act('seats:1','+','','aria-label="More people"')}</div></div>
 </div></div></section>
 <section class="shell explainArea"><div class="kicker">Take the 30-second tour</div>
 <div class="row explainerHead"><h2>How a treat works</h2>${link('deck','See the business case '+icon('arrow',17),'quiet')}</div>
 <div id="tour">${tour()}</div></section>
 <section class="connectBand"><div class="shell whyMCP"><div>
 <div class="kicker">Inside the prototype</div><h2>Where Swiggy<br>comes in.</h2>
 <p>With your permission, the planner uses the Model Context Protocol (MCP) to check Swiggy’s menus and table times before you invite friends.</p>
 ${act('connect','Explore the connection '+icon('arrow',18),'cta')}</div>
 <div class="plugList">
 <div>${icon('pin',25)}<div><h3>Find the right outlet</h3><p>Swiggy Food can search nearby restaurants and browse their menu pages. The offline demo uses dated price snapshots.</p></div></div>
 <div>${icon('clock',25)}<div><h3>Check the sitting</h3><p>Food delivery listings can include kitchens without tables. Dineout checks the venue, reservation fees, deals and time slots. Only verified terms count.</p></div></div>
 <div>${icon('lock',25)}<div><h3>Keep the promise private</h3><p>The planner calculates the limit locally. A separate opt-in can count recent Food orders. No booking or charge is made.</p></div></div></div></div></section>`;
}
function tour(){
 const {p,picks,q,paid}=liveExample(),sample=p.v.dishes[picks[0]];
 const copy=[
  `Start as the host. Set ₹2,000 for ${demoSeats} people and choose a restaurant. Every combination on your invite must fit.`,
  `Open the same plan as a friend. Choose one covered dish. Personal extras and a surprise cake go on your own bill.`,
  `Return to the host. Review actual picks and any money left. You decide whether to add a shared extra.`];
 return `<div class="tourGrid"><div class="walkSteps">${cuts.map((name,i)=>act('step:'+i,`<span>0${i+1}</span><div><h3>${name}</h3>${i===demoStep?'<p>'+copy[i]+'</p>':''}</div>${icon('forward',18)}`,'walkStep',`aria-pressed="${i===demoStep}"`)).join('')}</div>
 <div class="ticketWell"><div class="ticket">
 <div class="row"><b>${demoStep===1?'Your invitation':'California Burrito'}</b><small>${demoSeats} people</small></div>
 ${demoStep===0?formatRow('Host budget','₹2,000')+formatRow(p.title,money(q.full))+formatRow('Group offer','−'+money(q.discount)):
   demoStep===1?`<div class="inviteHeading">${art(sample.pic)}<div><b>${esc(sample.name)}</b><small>1 of ${p.ids.length} covered choices</small></div></div>`:
   formatRow('Promised maximum',money(q.max))+formatRow('Left in budget',money(paise(2000-paid)))}
 <div class="totalRow"><span>${['At most','You pay','Actual bill'][demoStep]}</span><b>${money([q.max,0,paid][demoStep])}</b></div>
 ${act(demoStep<2?'step:'+(demoStep+1):'startTour',demoStep<2?'Next step →':'Try this plan →','textBtn')}</div></div></div>`;
}
function deckPage(i){
 const x=liveExample(4,i===3&&deckBusy,i===3&&deckNachos),f=x.finance;
 const previous=liveExample(4,!deckBusy,deckNachos);
 const plain=liveExample(4,deckBusy),paired=liveExample(4,deckBusy,true);
 const lift=key=>money(paise(paired.finance[key]-plain.finance[key]));
 const regular=venues[0].dishes.filter(d=>['Burrito Bowls','Cali Burritos'].includes(d.section)&&d.name.includes('(Regular)'));
 const drink=venues[0].dishes.find(d=>d.name==='Fanta Can').price;
 const fits=n=>regular.filter(d=>(d.price+drink)*n<=2000).length;
 const headings=['The birthday host','A menu that fits','The Swiggy connection','What one table earns','The campus pilot'];
 const slides=[
 `<div><h1>“What if everyone orders the most expensive dish?”</h1><p>One student offers to treat the group. A per-person estimate leaves the host guessing, and asking friends to order less feels awkward.</p>
 <div class="dataHint">${ext('https://www.reddit.com/r/delhi/comments/1t1zt4u/birthday_treat_location/','A public student example')} · A research lead from Delhi. Campus validation is outstanding.</div></div>
 <div class="stageBox warm"><small>California Burrito · Electronic City</small><h2>₹2,000. One more friend.</h2><p>How many regular bowls or burritos fit with a ${money(drink)} drink each?</p>${[4,5,6].map(n=>`<div class="capacity"><b>${n} diners</b><div><i style="width:${100*fits(n)/regular.length}%"></i></div><strong>${fits(n)} / ${regular.length}</strong></div>`).join('')}<p>At five, even the priciest picks fit. At six, the cheapest combination is ${money(6*(Math.min(...regular.map(d=>d.price))+drink))}. Before offers, at listed prices.</p></div>`,
 `<div><h1>Promise a choice before the invite.</h1><p>Give each guest a private menu. Only offer a group price if even the costliest combination fits. Freeze the offer for 15 minutes.</p>${link('host/0','Try the host journey '+icon('arrow'),'cta')}</div>
 <div class="stageBox"><div class="inviteHeading">${art(0)}<div><h3>California Burrito</h3><small>Four people · Electronic City</small></div></div>
 ${formatRow('4 × highest covered dish',money(paise(x.q.full-x.q.shared)))}${formatRow(recipe(x.p),money(x.q.shared))}${formatRow('Locked saving','−'+money(x.q.discount))}
 <div class="totalRow"><span>Worst case</span><b>${money(x.q.max)}</b></div><p>After picks, the host can spend less or add a shared extra. Personal upgrades stay separate.</p></div>`,
 `<div><h1>Fill a quiet table without buying a busy one.</h1><p>Demand influences the offer before the host commits. Check both margins, keep cashback separate and decline unverified deals.</p>
 ${act('connect','Inspect Swiggy MCP '+icon('arrow'),'cta')}<div class="dataHint">${ext(venues[0].dineout,'California Burrito on Dineout')} lists payment offers. We count ₹0 of unverified cashback toward the host’s limit.</div></div>
 <div class="stageBox stack">${[['Swiggy Food','Search the outlet and check delivery prices.'],['Swiggy Dineout','Check the deal, fee, slot and availability again.'],['Campus pilot','Agree menu prices, hold stock and reconcile the bill with the café.']].map(([n,s],j)=>`<div class="flowRow"><i>0${j+1}</i><div><h3>${n}</h3><p>${s}</p></div></div>`).join('')}<small>Only the first two have read-only MCP integrations. The merchant workflow is simulated.</small></div>`,
 `<div><h1>${money(f.platform)} for Swiggy per attended party.</h1>
 <p>At ${deckBusy?'60':'30'} orders against a usual 40, this sample receives ${money(x.q.discount)} off. Try a different sitting or add one shared side.</p>
 <div class="scroller">${[false,true].map(b=>act('busy:'+Number(b),b?'Busy sitting':'Quiet sitting','chip',`aria-pressed="${b===deckBusy}"`)).join('')}</div>
 <div class="sideTest">${act('nachos',art(43)+`<span><strong>${deckNachos?'Remove':'Add'} plain nachos</strong><small>Host +${lift('paid')} · Swiggy +${lift('platform')}<br>Café +${lift('cafe')} contribution</small></span>`,'sideCompare',`aria-pressed="${deckNachos}"`)}</div>
 <div class="dataHint">Illustrative 8% fee and 35% food cost. ${act('assumptions','Inspect assumptions ↗','quiet')}</div></div>
 <div class="stageBox">${formatRow('Listed meal total',money(f.list))}${formatRow('Café + platform funding',money(f.merchant)+' + '+money(f.swiggy))}${formatRow('Host pays',money(f.paid))}${formatRow('Platform fee',money(f.fee))}${formatRow('Platform costs beyond subsidy',money(paise(f.processing+f.failure+f.support+f.loss)))}${formatRow('Café contribution',money(f.cafe))}
 <div class="totalRow"><span>Swiggy contribution</span><b>${money(f.platform)}</b></div>
 <small>At equal exposure, the larger award needs ${(Math.max(f.platform,previous.finance.platform)/Math.min(f.platform,previous.finance.platform)).toFixed(2)}× attended conversion to match the smaller one. Model only.</small></div>`,
 `<div><h1>Prove the extra visit.</h1><p>First, test the same menu and prices with and without the planner on campus. Record whether hosts can state their maximum and would send the invite.</p><div class="dataHint">No survey results or venue agreements yet. Record the finding that changes the design before submission.</div></div>
 <div class="stageBox warm"><div class="kicker">Proposed pilot</div><h2>3 cafés · 4 weeks</h2><p>24 weekday windows. Randomly offer the product in 12. Compare contribution per eligible host after displaced sales, including non-buyers.</p>
 ${formatRow('Staff · 32 hours × ₹500','₹16,000')+formatRow('Cap · 2 parties per offer window','24 parties')+formatRow('Quiet case, no extra',money(paise(24*liveExample(4).finance.platform)))}<p>Budget this as research. Expand only with positive incremental economics, zero unresolved overruns and two renewing cafés.</p></div>`];
 return `<section class="shell pageTop deck"><div class="row"><div class="kicker">Business case &nbsp; / &nbsp; ${headings[i]}</div><small>0${i+1} / 05</small></div>
 <div class="deckProgress">${headings.map((h,j)=>act('slide:'+j,'',j<=i?'done':'',`aria-label="${h}"`)).join('')}</div>
 <div class="slide" aria-live="polite">${slides[i]}</div>
 <div class="row deckNav">${act('slide:'+Math.max(0,i-1),icon('back',18)+' Previous','quiet',i?'':'disabled')}${act('references','Sources & limits','quiet')}${i===4?link('host','Try the demo '+icon('arrow',16),'cta'):act('slide:'+(i+1),'Next '+icon('arrow',16),'cta')}</div></section>`;
}
function storyAction(k,a){
 if(k==='seats'){
   demoSeats=Math.max(4,Math.min(8,demoSeats+Number(a)));
   if(!locked){config.n=demoSeats;config.cap=2000;current=null}
   text('demoSeats',demoSeats);text('perSeat',money(Math.floor(2000/demoSeats))+' per seat');view('tour',tour());
 }
 if(k==='step'){demoStep=+a;view('tour',tour())}
 if(k==='startTour'){
   resetInvite();Object.assign(config,{n:demoSeats,cap:2000,veg:false,strict:false,stars:false});time='4:00 PM';date=dayIn(2);current=liveExample().p;
   priceOverrides.delete(slotKey('ecity'));completed90=0;accountSource='Manual';go('host/0');
 }
 if(k==='slide'){slide=+a;render();window.scrollTo(0,0)}
 if(k==='nachos'){deckNachos=!deckNachos;render()}
 if(k==='busy'){deckBusy=!!+a;render()}
 if(k==='references')modal('Sources & limitations',`<div class="stack">${ext('https://www.foodforthoughtchallenge.in/','Food for Thought 2.0 brief')}${ext(venues[0].url,'California Burrito · Electronic City')}${ext('https://mcp.swiggy.com/builders/docs/reference/dineout/','Dineout MCP')}${ext('https://mcp.swiggy.com/builders/docs/reference/food/get_restaurant_menu/','Food menu MCP')}<p>Prices are public menu snapshots. The proposal models these as all-in group prices. Food cost, fees, displacement, demand and conversion are hypotheses. The prototype does not claim a real deal or confirmed reservation.</p>${act('assumptions','Inspect the model','quiet')}</div>`);
 if(k==='assumptions')modal('Electronic City model',`<div class="stack"><p>Per attended party, the platform receives 8% of list price and pays its offer share, 1% of host payment, ₹10 support, ₹5 failed-booking reserve and ₹25 displaced contribution.</p>
 <p>The café earns its invoice net of an assumed 5% tax. Deduct 35% of list for food, ₹80 labour, ₹5 failed bookings, the fee with 18% assumed tax and ₹250 displaced trade.</p>
 <p>Discounts must leave ₹15 for Swiggy and ₹100 for the café even at the cheapest combination. Below the threshold, show menu prices and flag the pilot risk. Unapproved terms cannot be redeemed.</p></div>`);
}
window.addEventListener('keydown',e=>{
 if(route!=='deck'||$('panel').open||!['ArrowLeft','ArrowRight'].includes(e.key))return;
 storyAction('slide',Math.max(0,Math.min(4,slide+(e.key==='ArrowRight'?1:-1))));
})
