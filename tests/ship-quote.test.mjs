import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../js/rules.mjs';

test('ship quotation is read-only and matches actual retained equipment, crew, trade-in and cash', () => {
 const g={...R.newGame(),money:300000,hull:35,gear:{wick:1,plate:1,cabin:1},crew:{navigator:{who:'Nell'}},hold:{ice:{n:2,paid:24}},jobs:[{kind:'parcel',tonnes:1}],course:['r:alpha-centauri']};
 const saved=structuredClone(g);
 for(const id of Object.keys(R.SHIPS).filter(id=>id!==g.ship)) {
  const q=R.shipQuote(g,id), actual=structuredClone(g);
  assert.equal(q.reason,null);
  assert.equal(q.partExchange,R.tradeIn(g));
  assert.equal(q.cost,R.SHIPS[id].price-R.tradeIn(g));
  assert.equal(q.cargoUsed,3);assert.equal(q.gearUsed,5);
  assert.equal(q.before.range,R.range(g));assert.equal(q.before.hull,R.maxHull(g));
  assert.ok(R.swapShip(actual,id));assert.equal(actual.money,q.cashAfter);
  assert.equal(R.range(actual),q.after.range);assert.equal(actual.fuel,q.after.tank);
  assert.equal(actual.hull,q.after.hull);assert.equal(R.ship(actual).hold,q.after.hold);
  assert.equal(R.ship(actual).turn,q.after.turn);assert.equal(R.ship(actual).slots,q.after.slots);
  for(const k of ['gear','crew','hold','jobs'])assert.deepEqual(actual[k],g[k]);
  assert.equal(actual.wear,0);assert.deepEqual(actual.course,[]);
  assert.deepEqual(g,saved);
 }
});

test('downgrade can refund marks and every blocked quote leaves the run unchanged', () => {
 const g={...R.newGame(),ship:'heron',hull:60,money:1000};const q=R.shipQuote(g,'wren');assert.ok(q.cost<0);assert.equal(q.reason,null);
 const actual=structuredClone(g);assert.ok(R.swapShip(actual,'wren'));assert.equal(actual.money,q.cashAfter);
 for(const [state,id,reason] of [
  [{...g,money:1},'cathedral','cash'],
  [{...g,money:1e6,hold:{ice:{n:6,paid:72}}},'thistle','cargo'],
  [{...g,money:1e6,jobs:[{kind:'parcel',tonnes:9}]},'wren','cargo'],
  [{...g,money:1e6,gear:{cabin:4}},'wren','gear'],
  [g,'heron','same']
 ]) {
  const saved=structuredClone(state);assert.equal(R.shipQuote(state,id).reason,reason);
  assert.equal(R.swapShip(state,id),false);assert.deepEqual(state,saved);
 }
});
