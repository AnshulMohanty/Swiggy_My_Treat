'use strict';
const discounts=n=>quote(outlets[0],n,5000,true,false,false).options;
const four=discounts(4),five=discounts(5);
document.getElementById('studyOffers').innerHTML=
  four.map(p=>'<div class="pair">'+p.name+'<b>4 people ₹'+p.discount+' · 5 people ₹'+five.find(x=>x.key===p.key).discount+'</b></div>').reverse().join('');
