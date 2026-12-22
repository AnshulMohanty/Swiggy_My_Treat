import catalog from '../catalog.cjs';
import { randomUUID } from 'node:crypto';

// Keep orders, address lines and phone numbers out of the client, invitation and logs.
function orderedAt(raw){
  const s=String(raw??'').trim();
  if(/^\d{10}$/.test(s))return Number(s)*1000;
  if(/^\d{13}$/.test(s))return Number(s);
  if(/^\d{4}-\d\d-\d\d[T ]\d\d:\d\d(:\d\d(\.\d+)?)?(Z|[+-]\d\d:?\d\d)$/.test(s))return Date.parse(s);
  // Allow explicitly dated English month forms, interpreting a missing zone as IST.
  const d=s.match(/^(\d{1,2})(?:st|nd|rd|th)?[ -]([a-z]{3,9})[ ,\-]+(\d{4})(?:,? (?:at )?(\d{1,2}):(\d\d) ?(AM|PM))?(?: IST)?$/i);
  if(!d)return NaN;
  const month=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(d[2].slice(0,3).toLowerCase());
  if(month<0||Number(d[4])>12||Number(d[5])>59||Number(d[1])<1||Number(d[1])>new Date(Date.UTC(+d[3],month+1,0)).getUTCDate())return NaN;
  const hour=Number(d[4]||0)%12+(d[6]?.toLowerCase()==='pm'?12:0);
  return Date.UTC(+d[3],month,+d[1],hour,Number(d[5]||0))-19800000;
}
export function frequency(orders,now=Date.now()){
  if(!Array.isArray(orders)||orders.length>15)throw Error('Unexpected order history.');
  const matched=new Set();
  for(const r of orders){
    if(!r?.orderId||r.isActiveOrder!==false)continue;
    const states=[r.orderStatus,r.orderDeliveryStatus].map(x=>String(x||'').toUpperCase().trim().replaceAll(' ','_'));
    if(states.some(s=>/CANCEL|FAILED|REFUND|RETURN|REJECT/.test(s))||!states.some(s=>['DELIVERED','ORDER_DELIVERED','COMPLETED','ORDER_COMPLETED'].includes(s)))continue;
    const t=orderedAt(r.orderedTime);
    if(!Number.isFinite(t)||t>now)continue;
    if(t>=now-90*86400000)matched.add(String(r.orderId));
  }
  return {completed:matched.size,examined:orders.length,skipped:orders.length-matched.size};
}
const area={latitude:12.8452,longitude:77.6602};
const clean=s=>String(s??'').slice(0,150);
function dishSummary(d){
  return {name:clean(d.name),custom:!!(d.hasVariants||d.hasAddons),price:Number.isFinite(d.price)&&d.price>=0?d.price:null,stock:[0,false].includes(d.inStock)?0:[1,true].includes(d.inStock)?1:null};
}
export function frequencyClient(client,unpack,names){
  let results=new Map();
  const call=async(name,args)=>{
    if(!names.has(name))throw Error('Missing Food tool');
    return unpack(await client.callTool({name,arguments:args}));
  };
  let choices=new Map();
  return {
    async close(){choices.clear();results.clear();await client.close()},
    async search(query){
      const data=await call('search_restaurants',{query,...area});
      const list=new Map();
      const venues=data.restaurants.filter(v=>v.name&&v.id).slice(0,15).map(v=>{
        const key=randomUUID(),id=String(v.id);
        list.set(key,{id,name:clean(v.name),area:clean(v.areaName)});
        return {key,name:clean(v.name),area:clean(v.areaName),linked:catalog.some(r=>r.sourceId===id)};
      });
      results=list;return {venues};
    },
    async menu({key,page,query,offset}){
      const v=results.get(key);
      if(!v)throw Error('Search again');
      let categories,more,next;
      if(query){
        const data=await call('search_menu',{query,...area,restaurantIdOfAddedItem:v.id,offset});
        if(data.restaurantIdOfAddedItem!=null&&String(data.restaurantIdOfAddedItem)!==v.id)throw Error('Wrong outlet');
        const items=data.items.filter(d=>d.restaurant_id!=null?String(d.restaurant_id)===v.id:String(data.restaurantIdOfAddedItem)===v.id);
        categories=[{name:'Matching dishes',items:items.map(dishSummary)}];
        next=data.nextOffset;more=data.hasMore===true&&Number.isInteger(next)&&next>offset;
      }else{
        const data=await call('get_restaurant_menu',{restaurantId:v.id,...area,page,pageSize:8});
        if(String(data.restaurant.id)!==v.id||data.page!==page)throw Error('Wrong outlet or page');
        v.open=data.restaurant.isOpen;
        more=data.hasMore===true;
        categories=data.categories.flatMap(c=>(c.subcategories||[c]).map(s=>({
          name:clean(s.title),truncated:!!s.hasMoreItems||s.totalItems>s.items.length||c.totalSubcategories>c.subcategories?.length,items:s.items.map(dishSummary)
        })));
      }
      return {name:v.name,area:v.area,snapshot:catalog.find(r=>r.sourceId===v.id)?.id??null,open:v.open,checked:Date.now(),categories,more,next};
    },
    async addresses(page){
      const data=unpack(await client.callTool({name:'get_addresses',arguments:{page,pageSize:10}}));
      if(!Array.isArray(data.addresses))throw Error('Missing saved addresses.');
      const next=new Map();
      const options=data.addresses.filter(a=>typeof a.id==='string'&&a.id).slice(0,10).map((a,i)=>{
        const key=randomUUID();
        next.set(key,a.id);
        const category=String(a.addressCategory||a.addressTag||'').toLowerCase();
        const label=['home','work','office','other','hotel'].includes(category)?category:'saved location';
        return {key,label:((page-1)*10+i+1)+' · '+label};
      });
      choices=next;
      return {options,more:data.pagination?.hasMore===true};
    },
    async count(key){
      if(!choices.has(key))throw Error('Choose a saved location.');
      const addressId=choices.get(key);
      choices.clear();
      const data=unpack(await client.callTool({name:'get_food_orders',arguments:{addressId,orderCount:15}}));
      return frequency(data.orders);
    }
  };
}
