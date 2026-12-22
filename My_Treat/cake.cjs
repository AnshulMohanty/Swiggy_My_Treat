'use strict';
// Both browser views and the local invitation service use these demo fulfilment rules.
// Distances are illustrative route lengths to a particular restaurant, in menu.js order.
const Cakes=(()=>{
  const areas=['Koramangala','Koramangala','Indiranagar','Koramangala','Koramangala','Indiranagar','Indiranagar','Indiranagar','Church Street'];
  const near=[0.7,1.1,0.6,1.3,1.4,0.9,0.8,1.6,0.5];
  const far=[1.6,2.6,1.2,2.1,1.9,2.8,1.4,1.9,1.3];
  // One illustrative Electronic City delivery zone. Real route confirmation requires the restaurant.
  for(let i=0;i<29;i++){areas.push('Electronic City');near.push(0.8);far.push(1.4)}
  const clock=t=>new Date(t).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit',hour12:true,timeZone:'Asia/Kolkata'}).toUpperCase();
  const minute=60000;
  function routes(c,now=Date.now(),delay=0){
    if(!c||!Number.isInteger(c.id)||!areas[c.id]||!Number.isSafeInteger(c.at)||c.at<1||c.at>8e15)return [];
    const lane=areas[c.id],allowOutside=![3,6].includes(c.id);
    const shops=[
      ['house','Chocolate truffle','Restaurant kitchen',0,520,0,15,0],
      ['berry','Strawberry cream','Petal Bakes · '+lane,near[c.id],449,39,18,12],
      ['caramel','Butterscotch','Honey Oven · '+lane,far[c.id],499,49,20,14]
    ];
    return shops.map(([key,name,source,km,price,delivery,prep,travel],photo)=>{
      const external=!!km;
      // Shops dispatch in fixed pickup windows. Include the slow end of the travel estimate.
      const by=c.at-(prep+travel)*minute;
      const minutes=external?Math.ceil(3+km*4)+delay:0;
      const earliest=external?by+(prep+minutes)*minute:c.at;
      const latest=earliest+(external?4:0)*minute;
      // A bakery can hold a finished cake until the booked delivery window opens.
      const from=Math.max(c.at-5*minute,earliest),to=Math.max(from,latest);
      let reason='';
      if(c.strict&&(external||c.id!==0))reason='No verified cake rating';
      else if(external&&!allowOutside)reason='Outside cakes unavailable';
      else if(km>2)reason='Beyond 2 km';
      else if(to>c.at+5*minute)reason='Too late for the meal';
      else if(by<=now)reason='Order cutoff passed';
      return {key,name,source,km,price,delivery,total:price+delivery,external,by,from,to,photo,reason,
        window:from===to?clock(from):clock(from)+' – '+clock(to)};
    });
  }
  const find=(c,key,now,delay)=>routes(c,now,delay).find(x=>x.key===key&&!x.reason);
  return {routes,find,clock};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Cakes;
