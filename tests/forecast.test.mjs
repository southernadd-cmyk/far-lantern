import test from 'node:test';
import assert from 'node:assert/strict';
import * as Q from '../js/forecast.mjs';
import * as R from '../js/rules.mjs';
import * as A from '../js/adventure.mjs';
import * as G from '../js/galaxy.mjs';

const parcel=(g,sys='r:alpha-centauri',at=0,extra={})=>({id:'forecast-test',who:'A test customer',kind:'parcel',from:'league',sys,at,thing:'a lamp',pay:400,due:g.day+40,...extra});
function execute(g,j,q){
 const sim=structuredClone(g);assert.ok(A.take(sim,j));const stops=q.stops.slice();
 for(const id of q.path){
  while(stops[0]?.sys===sim.sys){
   const x=stops.shift();
   if(x.kind==='station'){
    if(sim.at!==x.at){R.fly(sim,x.at);A.arrive(sim);}
    R.refuel(sim);
   }else if(x.kind==='ice'){
    if(sim.at!==x.at){R.fly(sim,x.at);A.arrive(sim);}
    R.gather(sim);
   }else{
    if(sim.at!==x.at){R.fly(sim,x.at);A.arrive(sim);}
    R.fuelBoat(sim);
   }
   A.arrive(sim);
  }
  const r=R.jump(sim,id);assert.ok(r&&!r.astray);A.arrive(sim);
 }
 if(sim.at!==j.at)R.fly(sim,j.at);A.arrive(sim);
 assert.equal(sim.jobs.length,0);
 assert.equal(sim.day,q.arrival);assert.ok(Math.abs(sim.fuel-q.remainingFuel)<1e-6);
 assert.equal(sim.money-g.money,q.net);
 return sim;
}
test('direct delivery forecast uses real jump and dock times; never changes the save',()=>{
 const g=R.newGame(),j=parcel(g),before=structuredClone(g),q=Q.estimateDelivery(g,j);
 assert.ok(q.possible);assert.equal(q.jumps,1);
 assert.equal(q.days,R.jumpCheck(g,j.sys).days+R.days({...g,sys:j.sys,at:'edge'},j.at));
 assert.equal(q.spent,0);assert.equal(q.pay,j.pay);assert.equal(q.net,j.pay);
 assert.deepEqual(g,before);execute(g,j,q);assert.deepEqual(g,before);
});
test('low fuel and multi-jump estimate uses actual station refuel and weekly wages; late delivery halves payout',()=>{
 const g={...R.newGame(),fuel:0,money:5000,day:10,wage:8,crew:{navigator:{who:'Nell',wage:50}}};
 const j=parcel(g,'r:vega',0,{pay:1500,due:11}),before=structuredClone(g);
 const q=Q.estimateDelivery(g,j);
 assert.ok(q.possible,q.reason);assert.ok(q.jumps>1);assert.ok(q.stops.some(s=>s.kind==='station'));assert.ok(q.spent>0);assert.ok(q.wages>0);
 assert.ok(q.margin<0);assert.equal(q.pay,750);assert.equal(q.net,q.pay-q.spent-q.wages);
 assert.deepEqual(g,before);execute(g,j,q);assert.deepEqual(g,before);
});
test('gathering or calling the fuel boat includes actual elapsed time and cash',()=>{
 const g={...R.newGame(),sys:'r:sol',at:'edge',fuel:0,money:0};
 const j=parcel(g),q=Q.estimateDelivery(g,j);
 assert.ok(q.possible,q.reason);assert.ok(q.stops.some(s=>s.kind==='ice'||s.kind==='boat'));assert.ok(q.days>R.jumpCheck(g,j.sys).days);
 assert.equal(q.spent,0);execute(g,j,q);
});
test('no-ice, empty system forecasts the actual fuel-boat price and ten-day delay',()=>{
 const g={...R.newGame(),sys:'g:-2:-2:-1:1',at:'edge',fuel:0,money:2000};
 const j=parcel(g,'g:-2:-1:-1:2',0,{pay:2000}),q=Q.estimateDelivery(g,j);
 assert.ok(q.possible,q.reason);assert.deepEqual(q.stops.map(s=>s.kind),['boat']);
 assert.equal(q.spent,R.boatCost(g));
 assert.equal(q.days,10+R.jumpCheck(g,j.sys).days+R.days({...g,sys:j.sys,at:'edge'},j.at));
 execute(g,j,q);
});
test('permit-gated destination or insolvent crew is explicit, not a fictional profit',()=>{
 const g=R.newGame();
 const closed=G.within(G.system(g.sys),50).find(x=>R.closed(x.s.id)&&!R.allowed(g,x.s.id));
 assert.ok(closed);const q=Q.estimateDelivery(g,parcel(g,closed.s.id));
 assert.equal(q.possible,false);assert.match(q.reason,/permit/);assert.equal(q.net,undefined);
 const poor={...g,money:0,crew:{navigator:{who:'Nell',wage:50}},fuel:27,wage:-7};
 const no=Q.estimateDelivery(poor,parcel(poor));assert.equal(no.possible,false);assert.match(no.reason,/wages/);
 assert.equal(Q.estimateDelivery(g,{kind:'hunt'}),null);
});

test('market advice values fuel consumed, ranks net profit and uses only present prices',()=>{
 const g={...R.newGame(),fuel:0,crew:{navigator:{who:'Nell',wage:50}},seed:42},before=structuredClone(g);
 const offers=Q.bestTradeForecasts(g,100);
 assert.ok(offers.length>0);
 assert.deepEqual(offers.map(x=>x.net),offers.map(x=>x.net).sort((a,b)=>b-a));
 assert.equal(new Set(offers.map(x=>x.sys+'/'+x.n)).size,offers.length);
 for(const q of offers){
  assert.equal(q.cost,q.quantity*R.buyPrice(g,q.good));
  assert.equal(q.proceeds,q.quantity*R.sellPrice(g,q.good,q.sys,q.n));
  assert.equal(q.gross,q.proceeds-q.cost);
  assert.equal(q.net,q.gross-q.fuelValue-q.wages);
  assert.equal(q.cashGain,q.gross-q.spent-q.wages);
  assert.ok(q.reserve>=0);
  assert.equal(q.reserve,g.money-q.cost-q.spent-q.wages);
  assert.equal(q.fuelValue,Math.round(q.used*R.FUEL));
  assert.ok(q.stops.every(s=>s.kind==='station'));
 }
 assert.deepEqual(g,before);

 const q=offers.find(x=>x.sys!==g.sys);assert.ok(q);
 assert.ok(q.spent>0&&q.wages>0&&q.fuelValue>0);
 assert.ok(q.quantity<R.canBuy(g,q.good),'Keep cash for fuel and wages rather than spend all on cargo');
 assert.equal(Q.estimateTrade(g,q,R.canBuy(g,q.good)).possible,false);
 const sim=structuredClone(g);
 assert.equal(R.buy(sim,q.good,q.quantity),q.cost);
 for(const s of q.stops){assert.equal(s.kind,'station');assert.equal(sim.sys,s.sys);assert.equal(sim.at,s.at);R.refuel(sim);A.arrive(sim);}
 assert.ok(R.jump(sim,q.sys));A.arrive(sim);
 R.fly(sim,q.n);A.arrive(sim);
 assert.equal(sim.money,q.reserve,'Trade is not paid until manually sold');
 assert.equal(sim.day,q.arrival);
 assert.equal(sim.crew.navigator.who,'Nell');
 assert.ok(Math.abs(sim.fuel-q.remainingFuel)<1e-6);
 assert.deepEqual(g,before);
});

test('full tanks still have a fuel cost and local trades have none; no fake one-tonne offers',()=>{
 const g=R.newGame(),l=Q.bestTradeForecasts(g,100);
 const jump=l.find(x=>x.sys!==g.sys),local=l.find(x=>x.sys===g.sys);
 assert.ok(jump&&local);
 assert.equal(jump.spent,0);assert.ok(jump.fuelValue>0);assert.ok(jump.net<jump.cashGain);
 assert.equal(local.fuelValue,0);assert.equal(local.spent,0);
 assert.deepEqual(Q.bestTradeForecasts({...g,money:0}),[]);
 assert.deepEqual(Q.bestTradeForecasts({...g,hold:{books:{n:R.ship(g).hold,paid:0}}}),[]);
 assert.equal(Q.estimateTrade(g,jump,0).possible,false);
 assert.equal(Q.estimateTrade(g,{...jump,sys:g.sys,n:g.at},1).possible,false);
});
