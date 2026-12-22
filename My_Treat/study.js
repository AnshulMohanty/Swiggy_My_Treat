'use strict';
const $=id=>document.getElementById(id);
const rows=[],arms=[];
let running=false,arm,start,seconds,timeout,interval,dirty=false;
const labels={ordinary:'Plain menu',treat:'My Treat'};
const columns=['anonymous_id','campus','arm','budget_INR','confirmed_max_INR','answer_key_INR','seconds','all_guests_served','extras_understood','would_send','last_occasion','last_channel','reason'];
const run=Date.now().toString(36);
function assign(){
  if(!arms.length)arms.push('ordinary','ordinary','treat','treat');
  return arms.splice(Math.floor(Math.random()*arms.length),1)[0];
}
function report(){
  $('summary').replaceChildren();
  if(!rows.length)$('summary').textContent='No participants yet.';
  else for(const [key,name] of Object.entries(labels)){
    const group=rows.filter(r=>r.arm===key);
    const correct=group.filter(r=>r.confirmed_max_INR==='1855'&&r.seconds<=180);
    const success=correct.filter(r=>r.all_guests_served&&r.extras_understood&&r.would_send);
    const item=document.createElement('div');
    item.className='stack tight';
    const title=document.createElement('b');
    title.textContent=name+' • '+(group.length?success.length+' of '+group.length+' successful':'awaiting responses');
    item.append(title);
    if(group.length){
      const detail=document.createElement('small');
      detail.textContent=correct.length+' correct maximum • '+group.filter(r=>r.extras_understood).length+' understood extras • '+group.filter(r=>r.would_send).length+' would send • '+group.filter(r=>r.timeout).length+' timed out';
      item.append(detail);
    }
    $('summary').append(item);
  }
  $('person').textContent='Participant '+(rows.length+1);
  $('download').disabled=!rows.length;
}
function updateClock(){
  const left=Math.max(0,180-Math.floor((Date.now()-start)/1000));
  $('clock').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
  if(!left)finish();
}
function finish(){
  if(!running)return;
  clearInterval(interval);running=false;
  seconds=Math.max(1,Math.ceil((Date.now()-start)/1000));
  timeout=Date.now()-start>=180000;
  if(timeout)seconds=180;
  $('stop').hidden=true;$('score').hidden=false;
  $('armTitle').textContent=labels[arm]+' • Result';
  $('elapsed').textContent=timeout?'Time expired. Record as incomplete.':seconds+' seconds. Check each condition that was met.';
  $('cue').textContent='Close the student menu before scoring here.';
  $('maximum').disabled=timeout;
  if(timeout)$('clock').textContent='0:00';
  $('score').scrollIntoView?.({block:'nearest'});
}
$('begin').onclick=()=>{
  if(running||!$('score').hidden)return;
  const code=$('campusCode').value.trim();
  if(!/^[a-zA-Z][a-zA-Z0-9]{0,24}$/.test(code)){
    $('cue').textContent='Start the code with a letter. Use only letters and numbers.';return;
  }
  arm=assign();
  const tab=window.open(arm==='treat'?'planner.html#study':'ordinary.html','_blank');
  if(!tab){arms.push(arm);$('cue').textContent='Allow a new tab for the menu. The timer has not started.';return}
  tab.opener=null;
  $('campusCode').value=code;$('campusCode').disabled=true;
  $('begin').hidden=true;$('stop').hidden=false;
  $('cue').textContent='Timing the '+labels[arm]+' session. Do not coach or show the answer.';
  start=Date.now();running=true;updateClock();interval=setInterval(updateClock,250);
};
$('stop').onclick=finish;
$('score').onsubmit=e=>{
  e.preventDefault();
  if(running||$('score').hidden)return;
  const value=$('maximum').value;
  rows.push({anonymous_id:run+'-'+(rows.length+1),campus:$('campusCode').value,arm,budget_INR:2000,
    timeout,confirmed_max_INR:timeout||!value?'':String(Number(value)),answer_key_INR:1855,seconds,
    all_guests_served:Number($('covered').checked),extras_understood:Number($('extras').checked),
    would_send:Number($('send').checked),reason:$('observation').value});
  dirty=true;$('score').reset();$('score').hidden=true;$('begin').hidden=false;
  $('clock').textContent='3:00';$('cue').textContent='Saved in this tab. Use a new participant for the next test.';
  $('save').textContent='Download the latest results before closing this tab.';report();
};
function csv(){
  return [columns.join(','),...rows.map(r=>columns.map(k=>'"'+String(r[k]??'').replaceAll('"','""')+'"').join(','))].join('\r\n')+'\r\n';
}
$('download').onclick=()=>{
  const u=URL.createObjectURL(new Blob([csv()],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');link.href=u;link.download='campus-'+run+'.csv';link.click();
  setTimeout(()=>URL.revokeObjectURL(u),5000);dirty=false;
  $('save').textContent='Check that the file downloaded. Export again after further tests.';
};
window.addEventListener('beforeunload',e=>{if(dirty||running||!$('score').hidden){e.preventDefault();e.returnValue=true}});
report();
