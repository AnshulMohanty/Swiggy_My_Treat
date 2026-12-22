'use strict';
// Prices come from the selected listing. Party terms and the cost model are a proposed pilot.
const Treat=(()=>{
  const median=values=>{const s=[...values].sort((a,b)=>a-b);return paise((s[Math.floor(s.length/2)]+s[Math.floor((s.length-1)/2)])/2)};
  const total=values=>paise(values.reduce((a,b)=>a+b,0));
  function kind(name,cat){
    const s=name+' '+cat;
    if(/combo|bucket|family|feast|meal for|thali|party pack/i.test(name))return 'Meals';
    if(/cake|waffle|ice cream|sundae|dessert|brownie|pastry|kulfi|truffle|cheese cake|fudge|jamun|mousse|rasmalai|tres leches|sweet|kheer|panna cotta|choco pie|halwa|caramel custard|pudding|churro/i.test(name)&&!/shake|coffee/i.test(name))return 'Sweets';
    if(/shake|coffee|kaapi|\blatte\b|\blassi\b|chai\b|\btea\b|milk\b|mocktail|juice|drink|smoothie|soda|coke|pepsi|fanta|sprite|water |mojito|beverage|lemonade|thums|cooler|chiller|jamaica|cold brew/i.test(s)&&!/tikka|dosa|rice|chicken|paneer|roll|biryani|momo|burger|sandwich|fries|pizza|waffle|meal|sundae|platter|pasta|samosa/i.test(name)&&!/sundae|scoops|platters/i.test(cat))return 'Drinks';
    if(/dip\b|ketchup|sauce\b|podi -|sprinkl|masala packet|chutney|add on|salsa|sour cream|accompaniments|retail range|premix|toppings|extra cheese|jalapeno|dressing/i.test(s)&&!/burger|salad|pizza|pasta|waffle|spaghetti|sandwich/i.test(name))return 'Dips & more';
    if(/wing|nugget|fries|wedges|popcorn|nachos|tostada|starter|snacks|garlic bread|samosa|chilli potato|tikki|munchies|sides|chaat|soup|pakoda|pakora|parotta|naan|roti\b|kulcha|papad/i.test(s)&&!/burger|pizza|sandwich|roll|parotta with/i.test(name))return 'Sides';
    if(/cake|ice cream|dessert|sweet|sundae|pastry|muffin|bakery|chocolate|waffles/i.test(cat))return 'Sweets';
    return 'Mains';
  }
  function visual(name,type,v,id){
    if(/plain nachos/i.test(name))return 43;
    if(/nachos/i.test(name))return 44;
    if(/taco\b|tacos\b/i.test(name))return /chicken/i.test(name)?46:45;
    if(/iced tea|ice tea/i.test(name))return 47;
    if(/fanta|mirinda/i.test(name))return 48;
    if(/pepsi|thums|coke|cola\b/i.test(name))return 49;
    if(/water bottle|bottled water|mineral water/i.test(name))return 50;
    if(/popcorn mushroom|popcorn potato|potato bites/i.test(name))return 51;
    if(/guacamole|tostada/i.test(name)&&!/(taco|bowl|burrito|salad)/i.test(name))return 52;
    if(/paratha|parotta|naan|roti\b/i.test(name))return 53;
    if(/thali|andhra meals/i.test(name))return 54;
    if(/(chai\b|\btea\b)/i.test(name)&&type==='Drinks')return 55;
    if(/filter coffee|kaapi|hot coffee/i.test(name))return 56;
    if(/samosa/i.test(name))return 57;
    if(/gulab jamun/i.test(name))return 58;
    if(/dip|ketchup|salsa|chutney|sour cream/i.test(name)&&type==='Dips & more')return 41;
    if(/garlic bread/i.test(name))return 38;
    if(/paneer tikka|kebab|kab[a]?b|tandoori chicken/i.test(name))return 42;
    if(/brownie/i.test(name))return 39;
    if(/fries/i.test(name)&&id%2)return 37;
    if(/biryani|biriyani/i.test(name))return [1,19,20,21][id%4];
    if(/salad/i.test(name))return 26;
    if(/burger|whopper/i.test(name))return /veg|paneer|mushroom/i.test(name)?[16,17][id%2]:[3,18,30][id%3];
    if(/burrito(?! bowl)/i.test(name)&&id%2===0)return 29;
    if(/bowl/i.test(name)&&id%2===0)return 28;
    if(/pizza|margherita/i.test(name))return [11,22,23,24][id%4];
    if(/lemonade|mojito/i.test(name))return 40;
    for(const [re,p] of [[/milkshake|shake|coffee|\blatte\b|frappe|kaapi/i,2],[/biryani|biriyani|pulao|fried rice/i,1],[/burger|whopper|zinger/i,3],[/burrito(?! bowl)|wrap|roll|shawarma/i,4],[/fries|wedges/i,5],[/momo|dimsum/i,6],[/waffle/i,7],[/fried chicken|wings|popcorn|nugget|crispy chicken|chicken strip/i,8],[/noodle|spaghetti|chowmein|pasta/i,10],[/pizza|margherita/i,11],[/dosa|dose|uttapam/i,12],[/sundae|ice cream|gelato/i,13],[/cake|brownie|pastry|fudge/i,15],[/bowl|burrito|salad/i,0]])if(re.test(name))return p;
    return ({'Drinks':14,'Sweets':13,'Dips & more':-1,'Sides':-1})[type]??v.photo;
  }
  const venues=ECITY.map(v=>{
    const dishes=v.items.map(([name,price,veg,rating,section],id)=>{
      const type=kind(name,section);
      return {id,name,price,veg,rating,section:section||type,type,pic:visual(name,type,v,id)};
    });
    const primary=({2:'Drinks',7:'Sweets',17:'Drinks',18:'Sides',20:'Sweets',23:'Drinks',24:'Sweets',28:'Drinks'})[v.id]||'Mains';
    const basis=dishes.filter(d=>d.type===primary&&d.price>=50);
    const midpoint=median((basis.length?basis:dishes).map(d=>d.price));
    return {...v,photo:({17:56,19:55,22:54,23:55,25:53,28:47})[v.id]??v.photo,dishes,primary,midpoint};
  });
  const medians=venues.map(v=>v.midpoint);
  const allowed=(d,p)=>(!p.veg||d.veg===true)&&(!p.strict||d.rating>=4.5);
  const price=(p,ids)=>total(ids.map(id=>p.v.dishes[id].price));
  const countOf=(ids,id)=>ids.filter(n=>n===id).length;
  function contribution(list,merchant,swiggy){
    return economics(list,paise(.35*list),{fee:paise(.08*list),merchant,swiggy});
  }
  function calc(p,inputs=p.inputs){
    const {v,n,ids,extras,cap,cake}=p;
    const signal=offerSignal('ecity',inputs,medians);
    if(!ids.length||!Number.isInteger(n)||n<4||n>8||!Number.isInteger(cap)||cap<=0||cap>50000||
       new Set(ids).size!==ids.length||ids.length>12||[...ids,...extras].some(i=>!Number.isInteger(i)||!v.dishes[i]||!allowed(v.dishes[i],p)))return null;
    const dishes=ids.map(i=>v.dishes[i]),shared=price(p,extras);
    const low=paise(n*Math.min(...dishes.map(d=>d.price))+shared);
    const full=paise(n*Math.max(...dishes.map(d=>d.price))+shared);
    const desired=roundOffer(Math.min(low*signal.rate/10000,n*45));
    // Both margins increase with listed spend under the proportional fee and food cost assumptions.
    let discount=desired,swiggy,merchant,worst,shift;
    while(true){
      swiggy=roundOffer(discount*.30);merchant=discount-swiggy;
      shift=Math.max(0,Math.ceil(paise(15-contribution(low,merchant,swiggy).platform)));
      if(shift<=25&&shift<=swiggy){merchant+=shift;swiggy-=shift}
      worst=contribution(low,merchant,swiggy);
      if((worst.platform>=15&&worst.cafe>=100)||discount<=0)break;
      discount-=5;
    }
    const max=paise(full-discount+(cake?.total||0));
    return {key:'basket',name:p.title||'My menu',full,max,shared,discount,desired,merchant,swiggy,signal,eligibleBase:low,
      worst,fits:max<=cap,marginOK:worst.platform>=15&&worst.cafe>=100};
  }
  function rank(d,p){
    const big=/bucket|family|serves [3-9]|party pack|meal for [2-9]|1 kg|500g|250g\)/i.test(d.name);
    const relative=Math.abs(d.price-p.v.midpoint)/p.v.midpoint;
    const signature=({0:/rice bowl \(regular|burrito \(regular/i,1:/biryani/i,3:/burger/i,8:/burger|roll/i,11:/pizza/i,13:/biryani/i,21:/meals|biriyani/i,25:/parath/i})[p.v.id];
    return (signature?.test(d.name)?35:0)-(/decoction|premix|tub \(500/i.test(d.name)?65:0)+(d.type===p.v.primary?70:d.type==='Mains'?42:d.type==='Meals'?31:0)+(d.rating||3.8)*6-
      Math.min(48,relative*18)-(big?60:0)-(d.name.length>48?9:0);
  }
  // Construct themed baskets at the current headcount, leaving room for every possible pick.
  function combinations(p){
    const all=p.v.dishes.filter(d=>allowed(d,p)&&d.type!=='Dips & more');
    const focus=all.filter(d=>d.type===p.v.primary||d.type==='Mains'||d.type==='Meals');
    const base=(focus.length?focus:all).sort((a,b)=>rank(b,p)-rank(a,p)||a.id-b.id);
    const pool=all.filter(d=>!(/250g\)|500g|bucket|party pack|1 kg|retail/i.test(d.name))).sort((a,b)=>
      ((b.rating||3.9)-(a.rating||3.9))||a.price-b.price);
    if(!p.veg){
      const firstVeg=base.findIndex(d=>d.veg===true);
      if(firstVeg>1)base.splice(1,0,...base.splice(firstVeg,1));
    }
    const proposals=[];
    function propose(title,list,extra=[]){
      const extras=extra.map(d=>d.id),limit=(p.cap-(p.cake?.total||0)-price(p,extras))/p.n;
      const filtered=list.filter(d=>!extras.includes(d.id)&&d.price<=limit+45);
      let ids=[];
      for(const d of filtered){
        const next=[...ids,d.id];
        if(calc({...p,ids:next,extras}).fits)ids=next;
        if(ids.length>=6)break;
      }
      if(!ids.length)return;
      if(!extras.length&&ids.length>1&&!ids.some(i=>p.v.dishes[i].veg===true)){
        const veg=filtered.find(d=>d.veg===true&&!ids.includes(d.id));
        if(veg){const next=[...ids.slice(0,-1),veg.id];if(calc({...p,ids:next,extras}).fits)ids=next}
      }
      const plan={...p,title,ids,extras},q=calc(plan);
      if(!proposals.some(a=>String([...a.ids].sort())===String([...ids].sort())&&String(a.extras)===String(extras)))proposals.push({...plan,q})
    }
    propose('Crowd favourites',base);
    for(const [type,label,qty] of [['Drinks','Drinks for everyone',p.n],['Sides','A side to share',1],['Sweets','Something sweet',Math.ceil(p.n/2)],['Mains','Another round',1]]){
      const options=pool.filter(d=>d.type===type&&d.price<=p.cap*.35/qty&&d.price>=35);
      for(const d of options.slice(0,8)){
        const prev=proposals.length;propose(label,base,Array(qty).fill(d));if(proposals.length>prev)break;
      }
    }
    if(!p.veg)propose('Veg picks',base.filter(d=>d.veg===true));
    propose('Spend less',[...base].sort((a,b)=>a.price-b.price).slice(0,4));
    if(!proposals.length)propose('Lighter picks',pool.filter(d=>d.price>=35).sort((a,b)=>a.price-b.price));
    return proposals;
  }
  function settle(p,picks,added=[]){
    const q=calc(p);
    if(!q?.fits||picks.length!==p.n||picks.some(i=>!p.ids.includes(i))||new Set(added).size!==added.length)throw Error('Review your picks');
    const listed=paise(q.shared+price(p,picks));
    let finance=contribution(listed,q.merchant,q.swiggy),extraOff=0;
    for(const i of added){
      const d=p.v.dishes[i];if(!d||!allowed(d,p)||p.extras.includes(i))throw Error('Unavailable extra');
      const off=q.marginOK?roundOffer(d.price*q.signal.rate/10000):0;
      const next=contribution(paise(finance.list+d.price),finance.merchant+off,finance.swiggy);
      if(next.platform<=finance.platform||next.cafe<=finance.cafe||next.paid+(p.cake?.total||0)>p.cap+.001)throw Error('Extra does not fit');
      finance=next;extraOff+=off;
    }
    const paid=paise(finance.paid+(p.cake?.total||0));
    return {finance,paid,extraOff,left:paise(p.cap-paid),q};
  }
  // A pairing must improve both margins at the lowest bill and keep all combinations within the cap.
  function pairings(p){
    const before=calc(p);
    if(!before?.fits||p.extras.length>=32)return [];
    const represented=new Set(p.extras.map(id=>p.v.dishes[id].type));
    const items=p.v.dishes.filter(d=>!p.ids.includes(d.id)&&!p.extras.includes(d.id)&&allowed(d,p)&&
      !/bucket|250g\)|1 kg|retail|premix|500 ml|tub|decoction/i.test(d.name)&&d.price>=25);
    const out=[];
    for(const type of ['Sides','Drinks','Sweets','Mains']){
      const qty=type==='Drinks'?p.n:1;
      if(p.extras.length+qty>32||type==='Drinks'&&p.extras.filter(i=>p.v.dishes[i].type==='Drinks').length>=p.n)continue;
      const candidates=items.filter(d=>d.type===type&&d.price<=350).sort((a,b)=>{
        const score=d=>(d.rating||3.9)*12+(d.veg===true?3:0)-Math.abs(d.price-(qty===1?145:80))*.04;
        return score(b)-score(a);
      });
      for(const d of candidates){
        const extras=[...p.extras,...Array(qty).fill(d.id)];
        const q=calc({...p,extras});
        if(!q.fits||!q.marginOK||q.worst.platform<=before.worst.platform||q.worst.cafe<=before.worst.cafe)continue;
        out.push({d,qty,q,extras,due:paise(q.max-before.max),saving:q.discount-before.discount,
          reason:qty>1?'One for each person':type==='Sweets'?'Something sweet to share':type==='Sides'?'For the middle of the table':'An extra dish to share'});
        break;
      }
    }
    return out.sort((a,b)=>Number(represented.has(a.d.type))-Number(represented.has(b.d.type)));
  }
  function pairingReason(chosen,d){
    const pairs=[
      [/burger|whopper|zinger/i,/fries|wedge/i,'A side for the burger'],
      [/biryani|biriyani|pulao/i,/raita|curd|lassi|butter milk/i,'Cool down the biryani'],
      [/pizza|pasta/i,/garlic bread|bread stix/i,'Share some garlic bread'],
      [/burrito|taco/i,/nachos/i,'Crunch on the side'],
      [/bowl|rice/i,/taco\b/i,'A small taco on the side'],
      [/dosa|idly|idli|vada/i,/coffee|kaapi/i,'Finish with a coffee'],
      [/shake|coffee|chai|tea\b/i,/burger|sandwich|fries|samosa|waffle/i,'A bite with your drink'],
      [/paneer|masala|curry/i,/naan|roti\b|kulcha/i,'Add bread to share'],
      [/spicy|peri peri|chilli/i,/iced tea|lemonade|lassi|lime soda/i,'Cool down the spice']
    ];
    return pairs.find(([a,b])=>a.test(chosen)&&b.test(d.name))?.[2];
  }
  function suggestions(p,chosen,added=[],host=false,mode='match'){
    const picks=chosen.map(i=>p.v.dishes[i]);
    const titles=picks.map(d=>d.name).join(' ');
    const limit=host?150:100;
    const basket=[...chosen,...p.extras,...added],types=basket.map(i=>p.v.dishes[i].type);
    const priority=types.includes('Sweets')?['Drinks','Sides','Mains','Meals','Sweets']:['Sides','Drinks','Sweets','Mains','Meals'];
    const pickedDrink=picks.every(d=>d.type==='Drinks');
    if(pickedDrink)priority.push(...priority.splice(priority.indexOf('Drinks'),1));
    const byType=priority.map(k=>p.v.dishes.filter(d=>d.type===k&&allowed(d,p)&&!basket.includes(d.id)&&d.price>=25&&
      (mode!=='veg'||d.veg===true)&&(mode!=='drinks'||d.type==='Drinks')&&(mode!=='dessert'||d.type==='Sweets')&&
      (host||d.price<=350)&&!(/bucket|250g\)|1 kg|retail|premix/i.test(d.name))).sort((a,b)=>{
      const score=d=>(d.rating||3.9)*12-Math.abs(d.price-(host?140:85))*.03+(d.veg===true?2:0)+
        (pairingReason(titles,d)?9:0)-(picks.every(x=>x.veg===true)&&d.veg!==true?4:0);
      return score(b)-score(a);
    }));
    const result=[],base=host?settle(p,chosen,added):null;
    for(let pass=0;pass<(mode==='match'?3:9);pass++)for(const group of byType){
      while(group.length){
        const d=group.shift();
        try{
          const next=host?settle(p,chosen,[...added,d.id]):null;
          const due=host?paise(next.paid-base.paid):d.price;
          if(mode==='value'&&due>limit)continue;
          result.push({...d,due,reason:pairingReason(titles,d)||({Drinks:'Pair with a drink',Sides:'A savoury side',Sweets:'Finish with dessert',Meals:'For a bigger appetite',Mains:'Another favourite'})[d.type]});
          break;
        }catch{}
      }
    }
    return result.slice(0,12);
  }
  return {venues,medians,allowed,price,total,countOf,calc,combinations,settle,suggestions,pairings};
})();
