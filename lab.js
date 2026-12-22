'use strict';
const $=id=>document.getElementById(id);
const money=n=>(n<0?'−':'')+'₹'+Math.abs(n).toLocaleString('en-IN',{maximumFractionDigits:2});
const row=(a,b)=>'<div class="pair"><span>'+a+'</span><b>'+b+'</b></div>';
function view(page){
  for(const id of ['proof','finance'])$(id).hidden=id!==page;
  document.querySelectorAll('[data-page]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.page===page)));
  
}
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>view(b.dataset.page));
view(location.hash==='#finance'?'finance':'proof');
function research(){
  const rows=LISTINGS.filter(v=>v.city===$('market').value).sort((a,b)=>a.cost-b.cost);
  $('research').innerHTML='<h3>With ₹2,000 in total</h3><small>Venues at or under a rough per-person screening threshold</small>'+
    [4,5,6,8].map(n=>row(n+' people',rows.filter(r=>r.cost*n<=4000).length+' of '+rows.length)).join('');
  $('links').replaceChildren();
  for(const r of rows){
    const a=document.createElement('a');a.href=r.url;a.target='_blank';a.rel='noopener noreferrer';
    a.className='pair';a.textContent=r.name+' · '+money(r.cost)+' for two';$('links').appendChild(a);
  }
}
$('market').onchange=research;research();
function calculate(){
  const [n,c,l,g,d,f,t]=['attended','platform','lost','venue','regular','fee','feeTax'].map(id=>$(id).valueAsNumber);
  if(!Number.isInteger(n)||n<1||![c,l,g,d,f,t].every(Number.isFinite)||Math.min(c,l,d,f,t)<0||t>100){
    $('range').innerHTML='<b>Awaiting measured inputs</b><small>Fee must exceed platform costs plus displaced contribution per attended table, and stay below the restaurant’s incremental contribution per table. No assumed Swiggy commission.</small>';return;
  }
  const multiplier=1+t/100,swiggy=n*f-c-l,partner=g-d-n*f*multiplier;
  $('range').innerHTML='<b>'+(g-d<=(c+l)*multiplier?'No mutually profitable fee at these inputs':swiggy>0&&partner>0?'Both parties gain at this fee':'Revisit the quoted fee')+'</b>'+
    row('Swiggy needs more than (approx.)',money((c+l)/n))+
    row('Café can pay less than (approx.)',money((g-d)/(n*multiplier)))+
    '<hr>'+row('Swiggy net for period',money(swiggy))+row('Café net for period',money(partner))+
    '<small>Contribution after local pilot costs. Include central costs in the input to test full recovery. Avoid deducting displacement twice.</small>';
}
$('finance').oninput=calculate;calculate();

function illustrate(){
  const ids=['rate','tableFee','room','show','displaced','opportunity'];
  const out=$('illustration');
  if(ids.some(id=>!$(id).value||!$(id).validity.valid||!Number.isFinite($(id).valueAsNumber))){out.textContent='Check the assumption fields.';return}
  const [rate,fee,allowance,show,loss,opportunity]=ids.map(id=>$(id).valueAsNumber);
  const settings={costRate:rate/100,allowance,attendance:show/100,loss,opportunity};
  const b={...offerTerms(outlets[0],4,bundles[0],offerSignal('bengaluru')),fee};
  const decision=allocate(b,2100,1940,770,settings);
  const before=economics(2040,740,b,false,settings);
  const after=economics(2040,740,decision.funded,false,settings);
  out.innerHTML='<div class="'+(decision.enabled?'ok':'bad')+'"><b>'+(decision.enabled?'Offer allowed':'Suppress the offer')+'</b></div>'+
    row('Swiggy before adjustment',money(before.platform))+
    row('Extra café funding required',money(decision.shift))+
    row('Authorised headroom',money(allowance))+
    (!decision.enabled?'<p>Margin floor or funding limit failed. Show another eligible combo before inviting guests. Never increase a confirmed price.</p>':
      row('Café / Swiggy discounts',money(after.merchant)+' / '+money(after.swiggy))+
      row('Lowest Swiggy contribution',money(decision.worst.platform))+
      row('Conservative café minimum',money(decision.minCafe))+
      '<hr><b>For the selected meals</b>'+row('Host pays',money(after.paid))+row('Venue invoice',money(after.invoice))+
      row('Fee including assumed tax',money(after.invoiceFee))+row('Payment handling',money(after.processing))+
      row('Swiggy contribution',money(after.platform))+row('Café contribution',money(after.cafe))+
      '<small>Before fixed costs. Gateway, tax treatment, margins and fees are model inputs. The host price stays the same.</small>');
}
$('controls').oninput=illustrate;
$('publicCost').onclick=()=>{$('rate').value=2.36;illustrate()};
$('decline').onclick=()=>{$('room').value=0;illustrate()};
$('restoreLab').onclick=()=>{for(const input of $('controls').querySelectorAll('input'))input.value=input.defaultValue;illustrate()};
illustrate();
