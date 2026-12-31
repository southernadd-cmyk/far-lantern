// Read-only clear-route estimate for timed station-to-station deliveries.
// Travel costs come from the actual rules; no future encounter/RNG is inspected.
import * as R from './rules.mjs';
import { route, detail, system } from './galaxy.mjs';
export const delivery = j => ['parcel','people','quiet'].includes(j.kind);
const EPS = 1e-6;
export function estimateDelivery(g,j) {
  if(!delivery(j))return null;
  const fail=reason=>({possible:false,reason});
  if(!system(j.sys)||!detail(j.sys).stations[j.at]||!Number.isFinite(j.due))return fail('Destination details are unavailable.');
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
  const margin=j.due-sim.day,pay=margin<0?Math.round(j.pay/2):j.pay;
  sim.money+=pay;
  if(!payCrew())return fail('The planned delivery pay would not cover all crew wages. Review your reserves.');
  return {possible:true,path:[...path],jumps:path.length,days:sim.day-g.day,arrival:sim.day,margin,pay,used,spent,wages,net:pay-spent-wages,stops,remainingFuel:sim.fuel};
}
