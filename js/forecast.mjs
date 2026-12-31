// Read-only clear-route estimates for deliveries and market trades.
// Travel costs come from the actual rules; no future encounter/RNG is inspected.
import * as R from './rules.mjs';
import { route, detail, system } from './galaxy.mjs';
export const delivery = j => ['parcel','people','quiet'].includes(j.kind);
const EPS = 1e-6;
const fail=reason=>({possible:false,reason});
// A delivery gets paid when docking, before the final wages. A trade sale is
// a separate later choice, so its cargo proceeds cannot finance the journey.
function estimateJourney(g,j,{arrivalCredit=()=>0,detours=true}={}) {
  if(!system(j.sys)||!detail(j.sys).stations[j.at])return fail('Destination details are unavailable.');
  if(!R.allowed(g,j.sys))return fail('The destination needs a permit. Buy or ask for one before forecasting a course.');
  const distance=R.jumpCheck(g,j.sys),path=g.sys===j.sys?[]:!distance.far?[j.sys]:route(g.sys,j.sys,Math.min(R.range(g),R.ship(g).tank),9000,id=>R.allowed(g,id));
  if(!path)return fail('The ship cannot find a permitted route with its current jump range.');
  // A detached state holds only projected cash, fuel, time and position. Use
  // normal flight, fuel and ice calculations, not jump() (which draws RNG).
  const sim={...g},stops=[];let used=0,spent=0,wages=0;
  const payCrew=()=>{
    const weeks=Math.max(0,Math.floor((sim.day-sim.wage)/7));
    const bill=weeks*Object.values(sim.crew).reduce((n,c)=>n+c.wage,0);
    if(bill>sim.money)return false;
    sim.wage+=weeks*7;sim.money-=bill;wages+=bill;return true;
  };
  const travel=to=>{if(sim.at!==to)R.fly(sim,to);return payCrew();};
  const cashEnough=d=>sim.fuel+Math.min(R.fuelNeed(sim),Math.floor(sim.money/R.FUEL))+EPS>=d;
  const logStop=(kind,cost,at)=>{stops.push({kind,cost,sys:sim.sys,at});spent+=cost;};
  const supply=d=>{
    if(sim.fuel+EPS>=d)return true;
    const stations=detail(sim.sys).stations;
    // If a station can supply the next leg, use the nearest by flight time.
    if(cashEnough(d)&&stations.length){
      const port=R.docked(sim)?sim.at:stations.map((_,i)=>i).sort((a,b)=>R.days(sim,a)-R.days(sim,b)||a-b)[0];
      if(!travel(port))return false;
      if(cashEnough(d)){
        const before=sim.money;R.refuel(sim);logStop('station',before-sim.money,port);
        return sim.fuel+EPS>=d;
      }
    }
    // Market recommendations are direct commercial trips, not emergency
    // rescue or ice-gathering plans. Keep enough money for a normal fill.
    if(!detours)return false;
    // A dry ship can gather at an ice/gas world (travel takes time, ice is free).
    const ice=R.iceHere(sim);
    if(ice>=0){
      const at='b'+ice;if(!travel(at))return false;
      R.gather(sim);logStop('ice',0,at);return payCrew()&&sim.fuel+EPS>=d;
    }
    // At a dock, the logbook only offers the fuel boat when funds are low.
    // Otherwise fly to a world first, where the ordinary fuel-boat choice exists.
    if(R.docked(sim)&&sim.money>=100&&!travel('b0'))return false;
    const cost=R.fuelBoat(sim);logStop('boat',cost,sim.at);
    return payCrew()&&sim.fuel+EPS>=d;
  };
  for(const id of path){
    const c=R.jumpCheck(sim,id);
    if(c.far||c.shut||c.d>R.ship(sim).tank+EPS)return fail('The route has a jump this ship cannot make.');
    if(!supply(c.d))return fail('The clear-route budget cannot cover fuel or crew wages. Refill or earn more marks, then estimate again.');
    sim.fuel=Math.max(0,sim.fuel-c.d);used+=c.d;sim.day+=c.days;sim.sys=id;sim.at='edge';sim.landed=false;
    if(!payCrew())return fail('Crew wages fall due before the delivery pays. The route may change if you lose your navigator.');
  }
  // Deliveries pay when arriving at the correct dock; wages are deducted after
  // payment at that stop, exactly as adventure.arrive does.
  if(sim.at!==j.at)R.fly(sim,j.at);
  const pay=arrivalCredit(sim.day);
  sim.money+=pay;
  if(!payCrew())return fail('The planned cash reserve would not cover all crew wages. Review your reserves.');
  return {possible:true,path:[...path],jumps:path.length,days:sim.day-g.day,arrival:sim.day,pay,used,spent,wages,stops,remainingFuel:sim.fuel};
}
export function estimateDelivery(g,j) {
  if(!delivery(j))return null;
  if(!Number.isFinite(j.due))return fail('Destination details are unavailable.');
  const q=estimateJourney(g,j,{arrivalCredit:day=>j.due-day<0?Math.round(j.pay/2):j.pay});
  if(!q.possible)return q;
  return {...q,margin:j.due-q.arrival,net:q.pay-q.spent-q.wages};
}

// The current quoted sell price is deliberately not a peek at the future
// market. No sale, route, purchase, RNG or campaign state is changed.
export function estimateTrade(g,o,quantity) {
  if(!R.docked(g)||!o||!R.TRADES[R.station(g).trade].makes.includes(o.good)||!Number.isInteger(quantity)||quantity<1||
    !system(o.sys)||!detail(o.sys).stations[o.n]||o.sys===g.sys&&o.n===g.at||
    !R.allowed(g,o.sys)||R.jumpCheck(g,o.sys).far||quantity>R.canBuy(g,o.good))
    return fail('This load or destination is not available.');
  const buyPrice=R.buyPrice(g,o.good),sellPrice=R.sellPrice(g,o.good,o.sys,o.n);
  const cost=buyPrice*quantity,proceeds=sellPrice*quantity,gross=proceeds-cost;
  const q=estimateJourney({...g,money:g.money-cost},{sys:o.sys,at:o.n},{detours:false});
  if(!q.possible)return q;
  // Value the fuel actually consumed, even when it was already in the
  // tank. Buying a full tank is a cash outlay, not all a cost of this route.
  const fuelValue=Math.round(q.used*R.FUEL);
  return {...q,quantity,buyPrice,sellPrice,cost,proceeds,gross,fuelValue,
    net:gross-fuelValue-q.wages,cashGain:gross-q.spent-q.wages,
    reserve:g.money-cost-q.spent-q.wages};
}

export function bestTradeForecasts(g,count=6) {
  if(!R.docked(g)||R.space(g)<=0)return [];
  const out=[];
  for(const o of R.tradeCandidates(g)){
    // The largest load that leaves enough cash for this direct journey.
    // A player can still buy smaller amounts or choose the normal market.
    for(let n=R.canBuy(g,o.good);n>=1;n--){
      const q=estimateTrade(g,o,n);
      if(q.possible){out.push({...o,...q});break;}
    }
  }
  out.sort((a,b)=>b.net-a.net||a.days-b.days||b.gross-a.gross);
  const destinations=new Set();
  return out.filter(o=>{const k=o.sys+'/'+o.n;return !destinations.has(k)&&destinations.add(k);}).slice(0,count);
}
