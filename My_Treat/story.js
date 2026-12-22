'use strict';
let demoSeats=4,demoStep=0;
const feastPhoto=(local?'/':'')+'assets/feast.png';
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
 <img class="feast" alt="A birthday spread with a burger, shake, brownie and fries" src="${feastPhoto}">
 <div class="floatLabel">${icon('shield',17)} Budget protected</div>
 <div class="sceneTicket"><span><small>${money(2000)} budget</small><b id="perSeat">${money(Math.floor(2000/demoSeats))} per seat</b></span>
 <div class="stepper">${act('seats:-1','−','','aria-label="Fewer people"')}<b id="demoSeats">${demoSeats}</b>${act('seats:1','+','','aria-label="More people"')}</div></div>
 </div></div></section>
 <section class="shell explainArea"><div class="kicker">Take the 30-second tour</div>
 <div class="row explainerHead"><h2>How a treat works</h2>${link('deck','Explore the pitch '+icon('arrow',17),'quiet')}</div>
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
// The pitch has its own sandbox. No interaction here changes an actual invitation.
const birthdayPhoto=(local?'/':'')+'assets/birthday.png';
const pitchChapters=['The catch','How it works','The math','Swiggy MCP','The pilot'];
const pitchSpark=`<svg viewBox="0 0 32 32" aria-hidden="true" class="pitchSpark"><path d="M16 0v32M0 16h32M4.7 4.7l22.6 22.6m0-22.6L4.7 27.3" stroke="currentColor" stroke-width="5"/></svg>`;
const pitchLabel=i=>`<div class="pcLabel">${pitchSpark} 0${i} &nbsp;/&nbsp; ${pitchChapters[i-1]}</div>`;
const jumpTo=(i,label,cls='')=>`<button type="button" class="${cls}" ${i===0?'aria-label="Back to top"':''} data-jump="${i}">${label}</button>`;
function pitchOptions(key,labels,selected,name){
 return `<div class="pcOptions" role="group" aria-label="${name}">${labels.map((label,i)=>
   `<button type="button" data-${key}="${i}" aria-pressed="${i===selected}">${label}</button>`).join('')}</div>`;
}

function pitchCover(){
 const tape=['One host','Four friends','Six choices','One private budget'].map(t=>`<span>${t}</span>${pitchSpark}`).join('');
 return `<div class="pcIntro"><canvas class="pc3d" aria-hidden="true"></canvas>
  <div class="shell pcCover">
   <div class="pcCopy">
    <div class="pcLabel">${pitchSpark} Team Clarity <span>/</span> Food for Thought 2.0</div>
    <h1>Big birthday.<br><em>Small budget.<svg viewBox="0 0 345 23" preserveAspectRatio="none" aria-hidden="true"><path d="M4 20Q129 -3 339 9Q210 5 65 21" fill="none" stroke="currentColor" stroke-width="4.6" stroke-linecap="round"/></svg></em></h1>
    <p>Friends pick the food. You see the most you’ll pay before the invite hits the group chat.</p>
    <div class="pcButtons">${jumpTo(1,'Explore the pitch '+icon('down',19),'pcPill')}${link('host','Try the demo '+icon('arrow',18),'pcText')}</div>
   </div>
   <div class="pcCollage">
    <div class="pcPrint">
      <img src="${birthdayPhoto}" alt="A birthday cake with lit candles, pizza and a burger on an orange table" fetchpriority="high">
      <div class="pcCaption">Anaya’s 21st <svg aria-hidden="true" viewBox="0 0 54 45"><path d="M26 40C15 30-1 16 6 8Q18-3 27 17C40-12 68 10 26 40Z" stroke="currentColor" stroke-width="3.5" fill="none"/></svg><span>Electronic City, BLR</span></div>
    </div>
    <div class="pcSeal"><small>Host budget</small><strong>₹2,000</strong><span>For the table</span></div>
    <div class="pcBubble"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="17" fill="#ffe569"/><path d="M12 12v4m11-4v4M9 21q9 12 18-1" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>can I bring a +1?</div>
    <svg class="pcMarks" viewBox="0 0 70 66" aria-hidden="true"><path d="m47 29-9-25m-5 33L8 21m20 31L5 55" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="7"/></svg>
   </div>
  </div>
  <div class="pcRibbon" aria-hidden="true"><div>${tape.repeat(4)}</div></div>
 </div>`;
}

function capacityExample(scenario){
 const n=scenario===0?5:6, size=scenario===2?'Mini':'Regular';
 const {dishes}=venues[0], soda=dishes.find(d=>d.name==='Fanta Can').price;
 const totals=dishes.filter(d=>['Burrito Bowls','Cali Burritos'].includes(d.section)&&d.name.includes('('+size+')'))
   .map(d=>paise(n*(d.price+soda))).sort((a,b)=>a-b);
 const fits=totals.filter(v=>v<=2000).length;
 return `<div class="pcCount"><strong>${fits}<span> / ${totals.length}</span></strong><span>${size} options<br>within ₹2,000</span></div>
 <div class="pcCells" aria-hidden="true">${totals.map((v,i)=>`<i style="--order:${i}" class="${v<=2000?'pcFit':''}"></i>`).join('')}</div>
 <p>${fits?`The priciest mix of those ${fits} choices comes to <strong>${money(totals[fits-1])}</strong> for ${n}.`:
  `Even the cheapest six cost <strong>${money(totals[0])}</strong>. That’s ${money(totals[0]-2000)} over budget.`}</p>`;
}

// Price every state with the same menu, funding and settlement functions as the demo.
function pitchBill(examples,count,busy=false,nachos=false){
 const {p}=examples[+busy][+nachos];
 const ordered=[...p.ids].sort((a,b)=>p.v.dishes[a].price-p.v.dishes[b].price);
 const picks=Array.from({length:p.n},(_,i)=>i<count?ordered[ordered.length-1]:ordered[0]);
 return Treat.settle(p,picks);
}

function pitchMenu(state){
 const {q,paid}=pitchBill(state.examples,state.count);
 const low=(q.eligibleBase-q.shared)/4,high=(q.full-q.shared)/4;
 return `<div class="pcDishes" aria-hidden="true">${Array.from({length:4},(_,i)=>
   `<div>${art(i<state.count?4:0)}<strong>${money(i<state.count?high:low)}</strong></div>`).join('')}</div>
 <div class="pcReceiptRows">${formatRow('Four mains',money(paise(paid+q.discount-q.shared)))}
 ${formatRow('Four drinks',money(q.shared))}${formatRow('Locked offer','−'+money(q.discount))}</div>
 <div class="pcTotal">Host pays <strong>${money(paid)}</strong></div>
 <small>${paid===q.max?'At the quoted maximum':money(paise(q.max-paid))+' below the maximum'} · ${money(paise(2000-paid))} left</small>`;
}

function pitchEconomics({examples,count,busy,nachos}){
 const base=pitchBill(examples,count,busy),side=pitchBill(examples,count,busy,true);
 const {finance:f,q}=nachos?side:base,other=pitchBill(examples,count,!busy,nachos).finance;
 const gain=k=>money(paise(side.finance[k]-base.finance[k]));
 const [large,small]=[f,other].sort((a,b)=>(b.merchant+b.swiggy)-(a.merchant+a.swiggy));
 const hurdle=small.platform/large.platform;
 const cost=paise(f.processing+f.failure+f.support+f.loss);
 return {
   delta:['paid','platform','cafe'].map((key,i)=>`<span>${['Host','Swiggy','Café'][i]} +${gain(key)}</span>`).join(''),
   bill:`<div class="pcLabel">Swiggy contribution per table</div><strong class="pcProfit">${money(f.platform)}</strong>
    <div class="pcOrderNote">${busy?'60':'30'} local orders vs 40 usual · ${money(q.discount)} off</div>
    ${formatRow('Menu total',money(f.list))}
    ${formatRow('Café + Swiggy discount',money(f.merchant)+' + '+money(f.swiggy))}
    ${formatRow('Host pays',money(f.paid))}
    <div class="pcDivider"></div>
    ${formatRow('Swiggy fee (8%)',money(f.fee))}
    ${formatRow('Swiggy funding','−'+money(f.swiggy))}
    ${formatRow('Other platform costs','−'+money(cost))}
    ${formatRow('Café contribution',money(f.cafe))}`,
   compare:`<strong>${hurdle.toFixed(2)}×</strong> as many groups must show up for the ${money(large.merchant+large.swiggy)} offer to earn Swiggy as much as ${money(small.merchant+small.swiggy)} off.`
 };
}

function deckPage(state){
 const base=state.examples[0][0],q=base.q,eco=pitchEconomics(state);
 const pilot=paise(24*base.finance.platform);
 const brandMatches=venues.filter(v=>v.dineout).length;
 return `<article class="pitch" id="pitch">
 ${pitchCover()}
 <div class="pcIndex" role="navigation" aria-label="Pitch chapters">
   <div class="shell">${pitchChapters.map((title,i)=>jumpTo(i+1,`<span>0${i+1}</span> ${title}`)).join('')}
     ${jumpTo(0,'<span>Back to top</span>'+icon('arrow',18),'pcTop')}</div>
   <i aria-hidden="true"></i>
 </div>

 <section class="pcChapter pcCatch" id="pc1" tabindex="-1" aria-labelledby="pcTitle1">
  <div class="shell pcSplit">
   <div data-reveal>${pitchLabel(1)}
    <h2 id="pcTitle1">One more friend.<br><em>Now what?</em></h2>
    <p>At California Burrito, ₹2,000 covers five regular bowls or burritos with a ₹66.50 drink each. Add one friend and even the cheapest six go over budget.</p>
    <p>Switch to minis and four choices fit again. My Treat uses your guest count and budget to find them.</p>
    <small>Electronic City, Bengaluru · ${ext(venues[0].url,'Menu prices')}<br>${esc(venues[0].when)} delivery snapshot, before offers. Dine-in prices may vary.</small>
   </div>
   <div class="pcTest" data-reveal>
    <div class="pcRestaurant">${art(0)}<div><h3>California Burrito</h3><small>One main + one drink each</small></div></div>
    ${pitchOptions('scenario',['5 people','6 people','6 with minis'],1,'Compare group sizes and portions')}
    <div id="pcCapacity" aria-live="polite">${capacityExample(1)}</div>
   </div>
  </div>
 </section>
 <section class="pcChapter pcPlan" id="pc2" tabindex="-1" aria-labelledby="pcTitle2">
  <div class="shell pcSplit">
   <div data-reveal>${pitchLabel(2)}
    <h2 id="pcTitle2">Your limit stays<br><em>off the chat.</em></h2>
    <p>Dinner for four, six choices each. Only Anaya sees her ₹2,000 limit.</p>
    <ol class="pcSteps">
     <li>${icon('lock',22)}<div><h3>Lock the maximum</h3><p>Four ₹329 mains and drinks come to ${money(q.max)} after the ${money(q.discount)} offer. The quote lasts 15 minutes.</p></div></li>
     <li>${icon('gift',22)}<div><h3>Let friends pick</h3><p>A covered meal costs them ₹0. If a friend sends a ₹488 birthday cake, they pay for it separately.</p></div></li>
     <li>${icon('cash',22)}<div><h3>Pay for the actual picks</h3><p>Mix the ₹279 and ₹329 dishes to see how the host’s bill changes. The cap stays put.</p></div></li>
    </ol>
   </div>
   <div class="pcReceipt" data-reveal>
    <div class="pcLabel">${pitchSpark} Anaya’s table <span>Party of 4</span></div>
    <label for="pcMix">How many ₹329 mains? <output id="pcQuantity" for="pcMix">2 of 4</output></label>
    <input type="range" id="pcMix" min="0" max="4" step="1" value="2" aria-valuetext="2 of 4 mains at ₹329">
    <div id="pcQuote" aria-live="polite">${pitchMenu(state)}</div>
   </div>
  </div>
 </section>

 <section class="pcChapter pcMath" id="pc3" tabindex="-1" aria-labelledby="pcTitle3"><canvas class="pcPulse" aria-hidden="true"></canvas>
  <div class="shell pcSplit">
   <div data-reveal>${pitchLabel(3)}
    <h2 id="pcTitle3">Who pays for<br><em>the deal?</em></h2>
    <p>The café and Swiggy split the discount. A quiet slot gets a bigger offer only if the cheapest basket still leaves at least ₹15 for Swiggy and ₹100 for the café.</p>
    <div class="pcLab">${pitchOptions('busy',['Quiet sitting','Busy sitting'],0,'Simulated local demand')}
     <button class="pcSide" type="button" data-side aria-pressed="false">
      ${art(43)}<span><strong>Add plain nachos</strong><small id="pcGain">${eco.delta}</small></span>
      <i aria-hidden="true">+</i>
     </button>
    </div>
    <p class="pcRingKey" aria-hidden="true"><i></i>Each dot is one local order. The ring is a usual sitting of 40.</p>
    <p class="pcModelNote">The model uses your four picks above. Add a side before the invite to see who earns what. ${act('assumptions','Model assumptions ↗','pcText')}</p>
   </div>
   <div class="pcLedger" data-reveal>
    <div id="pcFinance" aria-live="polite">${eco.bill}</div>
    <p id="pcHurdle">${eco.compare}</p>
   </div>
  </div>
 </section>

 <section class="pcChapter pcMCP" id="pc4" tabindex="-1" aria-labelledby="pcTitle4">
  <div class="shell">
   <div data-reveal>${pitchLabel(4)}
    <h2 id="pcTitle4">A menu isn’t <em>a table.</em></h2>
    <p>Swiggy Food can find the dishes. Dineout can check the seats. My Treat needs both before a café can confirm a group price.</p>
   </div>
   <div class="pcChecks">
    <div data-reveal><strong>${venues.length}</strong><h3>Menus in Electronic City</h3><p>${venues.reduce((n,v)=>n+v.dishes.length,0).toLocaleString('en-IN')} priced items, including partial menus. The Food connector checks the outlet ID and current listing.</p></div>
    <div data-reveal><strong>${brandMatches}</strong><h3>Nearby Dineout matches</h3><p>A brand match is a starting point. Check the exact branch, date, time, fees and offer terms.</p></div>
    <div data-reveal><strong>${venues.filter(v=>v.deliveryOnly).length}</strong><h3>Delivery-only outlets</h3><p>The app blocks invites for both. Even at a sit-down venue, the café still has to confirm prices and stock.</p></div>
   </div>
   <div class="pcCheckNote">${act('connect','Explore Swiggy MCP '+icon('arrow',18),'pcText')}<small>GitHub Pages uses saved menus. The local app supports read-only checks with consent. No bookings or charges.</small></div>
  </div>
 </section>

 <section class="pcChapter pcPilot" id="pc5" tabindex="-1" aria-labelledby="pcTitle5">
  <div class="shell pcSplit">
   <div data-reveal>${pitchLabel(5)}
    <h2 id="pcTitle5">Would they have<br><em>come anyway?</em></h2>
    <p>Reach student hosts through Student Rewards. Offer weekday tables when cafés usually have seats to spare.</p>
    <p>Pair similar times at each café. Randomly offer My Treat in 12 slots and regular Dineout in 12. Compare extra contribution per eligible host, including no-shows and lost sales.</p>
    <small>Proposed Electronic City pilot. Campus results and venue agreements are pending.</small>
   </div>
   <div class="pcPilotNote" data-reveal>
    <div class="pcLabel">${pitchSpark} The campus test</div><h3>3 cafés. 4 weeks.</h3>
    ${formatRow('12 offer slots × 2 groups','24 parties')}
    ${formatRow('Staff time · 32 hours × ₹500','₹16,000')}
    ${formatRow('24 quiet tables × '+money(base.finance.platform),money(pilot))}
    <div class="pcTotal">Net pilot cost <strong>${money(paise(16000-pilot))}</strong></div>
    <p>The estimate includes discounts. Expand only if the trial adds contribution, all bill disputes are resolved and two cafés renew.</p>
   </div>
  </div>
 </section>

 <div class="pcEnd">
  <div class="shell" data-reveal>
   <div><div class="pcLabel">${pitchSpark} Team Clarity</div>
    <h2>Your <em>treat?</em></h2>
    <p>We check two bills before the invite goes out. The cheapest protects the café and Swiggy. The priciest protects your budget. Your friends get to choose.</p>
    <div class="pcButtons">${link('host','Host a treat '+icon('arrow',19),'pcPill')}${link('friend','Join as a friend','pcText')}</div>
   </div>
   <div class="pcEncore" aria-hidden="true">
    <canvas></canvas><img src="${feastPhoto}" loading="lazy" alt="">
   </div>
  </div>
  <div class="shell pcCredits"><span>Ishan Ganguly · Anshul Mohanty · Divija Arjun</span>${act('references','Sources & limits ↗','pcText')}</div>
 </div></article>`;
}

function mountPitch(){
 const examples=[false,true].map(busy=>[liveExample(4,busy),liveExample(4,busy,true)]);
 const state={examples,count:2,busy:false,nachos:false};
 view('main',deckPage(state));
 const root=$('pitch'),worlds=pitchWorlds(root),index=root.querySelector('.pcIndex'),sections=[...root.querySelectorAll('.pcChapter')];
 const tabs=[...index.querySelectorAll('[data-jump]')];
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 let stopConfetti=()=>{};
 const mix=$('pcMix');
 const updateBill=()=>{
   const eco=pitchEconomics(state);
   view('pcFinance',eco.bill);view('pcHurdle',eco.compare);view('pcGain',eco.delta);
 };
 mix.oninput=()=>{
   state.count=mix.valueAsNumber;
   const label=state.count+' of 4';
   text('pcQuantity',label);
   mix.setAttribute('aria-valuetext',label+' mains at ₹329');
   mix.style.setProperty('--mix',state.count*25+'%');
   view('pcQuote',pitchMenu(state));updateBill();
 };
 root.onclick=e=>{
   const b=e.target.closest('button');
   if(!b)return;
   const {jump,scenario,busy,side}=b.dataset;
   if(jump!=null){
     const target=+jump?sections[+jump-1]:$('main');
     target.focus({preventScroll:true});
     const top=+jump?target.getBoundingClientRect().top+window.scrollY-index.offsetHeight:0;
     window.scrollTo({top,behavior:reduced?.matches?'auto':'smooth'});
   }
   if(scenario!=null||busy!=null){
     for(const control of b.parentElement.children)control.setAttribute('aria-pressed',String(control===b));
     if(scenario!=null)view('pcCapacity',capacityExample(+scenario));
     if(busy!=null){state.busy=!!+busy;updateBill();worlds.demand(state.busy)}
   }
   if(side!=null){
     state.nachos=!state.nachos;
     b.setAttribute('aria-pressed',String(state.nachos));
     b.querySelector('strong').textContent=state.nachos?'Remove plain nachos':'Add plain nachos';
     b.lastElementChild.textContent=state.nachos?'−':'+';
     updateBill();worlds.pulse();
   }
 };

 // Natural document scrolling. Content remains visible without observers or animation.
 let observer;
 if(window.IntersectionObserver&&!reduced?.matches){
   observer=new IntersectionObserver(entries=>{
     for(const entry of entries)if(entry.isIntersecting){
       entry.target.classList.add('pcArrived');observer.unobserve(entry.target);
       const confetti=entry.target.querySelector('.pcEncore');
       if(confetti)stopConfetti=celebrate(confetti);
     }
   },{rootMargin:'0px 0px -4% 0px'});
   root.querySelectorAll('[data-reveal]').forEach(node=>observer.observe(node));
 }
 let frame=0,active=-1;
 const intro=root.querySelector('.pcIntro');
 const draw=()=>{
   frame=0;
   const anchor=Math.max(index.offsetHeight+4,window.innerHeight*.3);
   const selected=sections.reduce((at,s,i)=>s.getBoundingClientRect().top<=anchor?i:at,0);
   const length=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
   const y=Math.max(window.scrollY,0),range=intro.offsetHeight;
   if(active!==selected){
     tabs.forEach((b,i)=>i===selected?b.setAttribute('aria-current','location'):b.removeAttribute('aria-current'));
     active=selected;
   }
   index.style.setProperty('--read',Math.min(1,y/length));
   if(!reduced?.matches){const d=Math.min(1,y/Math.max(1,range));intro.style.setProperty('--drift',d);worlds.drift(d)}
 };
 const schedule=()=>{if(!frame)frame=window.requestAnimationFrame(draw)};
 draw();
 if(window.requestAnimationFrame){
   window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
 }
 return ()=>{
   stopConfetti();worlds.stop();observer?.disconnect();if(frame)window.cancelAnimationFrame(frame);
   window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);
 };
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
 if(k==='references')modal('Sources & limitations',`<div class="stack">${ext('https://www.foodforthoughtchallenge.in/','Food for Thought 2.0 brief')}${ext(venues[0].url,'California Burrito · Electronic City')}${ext(venues[0].dineout,'Dineout listing')}${ext('https://blog.swiggy.com/swiggy-catalyst/sign-up-for-the-swiggy-student-rewards-program-with-your-college-id-card-now/','Student Rewards')}${ext('https://www.reddit.com/r/delhi/comments/1t1zt4u/birthday_treat_location/','Student birthday example · Delhi')}${ext('https://mcp.swiggy.com/builders/docs/reference/dineout/','Dineout MCP')}${ext('https://mcp.swiggy.com/builders/docs/reference/food/get_restaurant_menu/','Food menu MCP')}<p>Prices are public menu snapshots. The proposal models these as all-in group prices. Food cost, fees, displacement, demand and conversion are hypotheses. The demo simulates booking, the cake delivery and payment.</p>${act('assumptions','Inspect the model','quiet')}</div>`);
 if(k==='assumptions')modal('Electronic City model',`<div class="stack"><p>The sample starts at 7.5% for 40 orders. At 30 orders it rises to 9%. At 60 it drops to 4.5%. Apply the rate to the cheapest combination, cap it at ₹45 per seat and round down to a multiple of ₹5.</p>
 <p>Per attended party, the platform receives 8% of list price and pays its offer share, 1% of host payment, ₹10 support, ₹5 failed-booking reserve and ₹25 displaced contribution.</p>
 <p>The café earns its invoice net of an assumed 5% tax. Deduct 35% of list for food, ₹80 labour, ₹5 failed bookings, the fee with 18% assumed tax and ₹250 displaced trade.</p>
 <p>Discounts must leave ₹15 for Swiggy and ₹100 for the café even at the cheapest combination. Below the threshold, show menu prices and flag the pilot risk. Unapproved terms cannot be redeemed.</p></div>`);
}
