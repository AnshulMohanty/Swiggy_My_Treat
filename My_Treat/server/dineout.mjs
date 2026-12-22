import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { auth } from '@modelcontextprotocol/sdk/client/auth.js';
import { randomUUID } from 'node:crypto';

import { frequencyClient } from './frequency.mjs';
const scope = 'mcp:tools mcp:resources mcp:prompts';

export function oauth(origin, fetchFn = fetch, service='dineout') {
  const food=service==='food';
  const endpoint=new URL(food?'https://mcp.swiggy.com/food':'https://mcp.swiggy.com/dineout');
  const redirectUrl = origin + '/callback';
  const state = randomUUID();
  let info, tokens, verifier, consent, discovery;
  const provider = {
    redirectUrl,
    clientMetadata: {
      client_name: 'My Treat - student prototype',
      redirect_uris: [redirectUrl], grant_types: ['authorization_code','refresh_token'],
      response_types: ['code'], token_endpoint_auth_method: 'none', scope
    },
    state: () => state,
    clientInformation: () => info, saveClientInformation: x => { info = x },
    discoveryState: () => discovery, saveDiscoveryState: x => { discovery = x },
    tokens: () => tokens, saveTokens: x => { tokens = x },
    codeVerifier: () => verifier, saveCodeVerifier: x => { verifier = x },
    invalidateCredentials: what => {
      if (what === 'all' || what === 'client') info = undefined;
      if (what === 'all' || what === 'tokens') tokens = undefined;
      if (what === 'all' || what === 'verifier') verifier = undefined;
    },
    redirectToAuthorization: url => {
      if (url.origin !== endpoint.origin) throw Error('Unknown authorization host');
      consent = url.href;
    }
  };
  const run = authorizationCode => auth(provider, { serverUrl:endpoint, scope, authorizationCode, fetchFn });
  return {
    state,
    async begin() {
      if (await run() !== 'REDIRECT' || !consent) throw Error('Missing sign-in URL');
      return consent;
    },
    async finish(code) {
      if (!code || await run(code) !== 'AUTHORIZED' || !tokens?.access_token) throw Error('Sign-in incomplete');
      verifier = undefined;
      const client = new Client({name:'my-treat-'+service, version:'2.0.0'});
      try {
        await client.connect(new StreamableHTTPClientTransport(endpoint, {authProvider:provider, fetch:fetchFn}));
        const {tools} = await client.listTools();
        const names = new Set(tools.map(t=>t.name));
        if(food){
          if(!names.has('search_restaurants')&&!names.has('get_addresses'))throw Error('Food tools unavailable');
          return frequencyClient(client,unpack,names);
        }
        if (!names.has('search_restaurants_dineout') || !names.has('get_available_slots')) throw Error('Missing discovery tools');
        return discoveryClient(client, names);
      } catch (e) { await client.close(); throw e }
    }
  };
}

export function unpack(result) {
  if (result.isError) throw Error('Upstream tool error');
  let d = result.structuredContent;
  if (!d || !Object.keys(d).length) {
    const json = result.content?.find(x => x.type === 'text' && x.text.trim().startsWith('{'));
    if (!json) throw Error('Missing structured result');
    d = JSON.parse(json.text);
  }
  if (!d || d.error || d.success === false || (d.statusCode!=null&&![0,200].includes(Number(d.statusCode)))) throw Error('Rejected request');
  const value=d.data??d;
  // Some tools return {statusCode,data:{...}} inside an MCP success envelope.
  if(value.error||value.success===false||(value.statusCode!=null&&![0,200].includes(Number(value.statusCode))))throw Error('Service rejected request');
  return value.data&&typeof value.data==='object'&&('statusCode' in value||value.data.restaurant)?value.data:value;
}

const text = value => String(value ?? '').slice(0,120);
export const indiaDate = (t=Date.now()) => new Date(t+19800000).toISOString().slice(0,10);
const venues = {
  ecity:[12.8452,77.6602],indiranagar:[12.9784,77.6408], church:[12.9755,77.6048],
  delhi: [28.6947,77.2055], bengaluru:[12.9352,77.6245], mumbai:[19.102,72.837]
};

const percent=n=>Number.isFinite(n)&&n>0&&n<=100?n:null;
const titles=(input,field='offerTitle')=>Array.isArray(input)?input.slice(0,12).map(r=>text(r?.[field])).filter(Boolean):[];
function dealInfo(d) {
  const price=d.bookingPrice;
  const label=text(d.displayFee).trim();
  const paid=d.isFree===false||Number(price)>0;
  const noFee=(!label||/^(free|₹?\s*0(?:\.0+)?)$/i.test(label))&&(price===0||price==null);
  return {title:text(d.title||'Table reservation'),
    type:paid?'paid':d.isFree===true&&noFee&&(d.isOneExclusive==null||typeof d.isOneExclusive==='boolean')?'free':'unknown',
    fee:label||(price>0?'₹'+price:''),one:d.isOneExclusive===true,percent:percent(d.discountPercentage),
    category:text(d.dealCategory),itemId:text(d.itemId),ticketId:text(d.ticketId),slotId:d.slotId};
}
function dealDetails(response,id) {
  const r=response.restaurant;
  if(!r||String(r.restaurantId??r.id)!==id||(response.restaurantId!=null&&String(response.restaurantId)!==id))throw Error('Mismatched outlet');
  const deals=Array.isArray(r.deals)?r.deals.slice(0,15).map(d=>({
    title:text(d.title),description:text(d.description),cover:Number.isFinite(d.coverCharge)?d.coverCharge:null,
    category:text(d.offerCategory),terms:[d.adjoiningSubtext,d.secondarySubtext].filter(Boolean).map(text),percent:percent(d.discountPercentage)
  })):[];
  return {timings:text(r.timings),deals};
}
export function availableSlots(response,id,date) {
  if (String(response.restaurantId) !== String(id) || !Array.isArray(response.slots)) throw Error('Unexpected slots');
  const last = indiaDate(Date.parse(date)+6*86400000);
  return response.slots.flatMap(s=>{
    const time = s.reservationTime > 1e12 ? Number(s.reservationTime) : s.reservationTime * 1000;
    if (!Number.isSafeInteger(time)||time<=Date.now()||time>8640000000000000) return [];
    const day = s.dateStr || (Number.isFinite(time) ? indiaDate(time) : '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || (Number.isFinite(time) && day!==indiaDate(time))) return [];
    if (!(s.availableInventory > 0) || !s.displayTime || day<date || day>last) return [];
    const deals = (s.deals || []).filter(d=>!d.soldOut && (d.availableInventory == null || d.availableInventory > 0))
      .map(dealInfo);
    return deals.length ? [{date:day,startsAt:time,time:text(s.displayTime),meal:text(s.slotGroupName),deals}] : [];
  });
}

// Only selected results can be passed to availability. No free-form RPC forwarding.
export function discoveryClient(client,names=new Set()) {
  let lastSearch;
  return {
    close: () => client.close(),
    async search({area,query}) {
      const [latitude,longitude] = venues[area];
      const args = {query,latitude,longitude};
      const data = unpack(await client.callTool({name:'search_restaurants_dineout', arguments:args}));
      const restaurants = data.restaurants.filter(r=>r.id && r.name).slice(0,10).map(r=>({
        id:String(r.id),name:text(r.name),locality:text(r.locality || r.area),
        cuisine:text(r.cuisine?.join(' · ')),cost:text(r.costForTwo),rating:text(r.rating?.value),distance:text(r.distance),
        offers:titles(r.offers),bank:titles(r.bankOffers),deals:titles(r.availableDeals,'dealTitle')
      }));
      if (restaurants.length && names.has('render_restaurants_dineout')) {
        // Widget-capable servers may offer this. Use native local cards if the widget fails.
        await client.callTool({name:'render_restaurants_dineout',arguments:{
          restaurantIds:restaurants.map(r=>r.id),searches:[args]
        }}).catch(()=>{});
      }
      lastSearch = {restaurants,latitude:data.latitude??latitude,longitude:data.longitude??longitude};
      return {restaurants};
    },
    async slots({id,date}) {
      if (!lastSearch?.restaurants.some(r=>r.id===id)) throw Error('Search again');
      const {latitude,longitude} = lastSearch;
      let details=null;
      if(names.has('get_restaurant_details')){
        const outlet=unpack(await client.callTool({name:'get_restaurant_details',arguments:{restaurantId:id,latitude,longitude}}));
        details=dealDetails(outlet,id);
      }
      const data = unpack(await client.callTool({name:'get_available_slots',arguments:{restaurantId:id,latitude,longitude,date}}));
      return {slots:availableSlots(data,id,date),details,checked:Date.now()};
    }
  };
}
