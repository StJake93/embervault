'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const V = require('../docs/engine.js');

function start(cards,mode='arcade',roll=0) {
  const rest=V.fresh().initial.filter(c=>!cards.includes(c)).sort();
  const s=V.fresh(false,[...cards,...rest],mode,null,()=>roll);
  assert.ok(V.valid(s));
  return s;
}
function reload(s) {
  const copy=V.restore(JSON.parse(JSON.stringify({state:s}))).state;
  assert.deepEqual(copy,s);
  return copy;
}
function take(s,action,card) {
  assert.ok(V.move(s,action,s.room.indexOf(card)),action+' '+card);
  assert.ok(V.valid(s));
}
function roomThree(mode='arcade',first='C4',roll=0) {
  const s=start([first,'D8','H6','S12','C3','D10','H4','H8','D6','C5'],mode,roll);
  take(s,'equip','D8');take(s,'blade',first);take(s,'drink','H6');
  take(s,'blade','C3');take(s,'equip','D10');take(s,'drink','H4');
  assert.equal(V.floor(s),3);
  return s;
}

test('A pocket can be filled from a spent potion, carried, emptied and refilled',()=>{
  const s=start(['H2','H10','S6','H4','H5','C7','S4']);
  take(s,'drink','H2');
  assert.deepEqual(V.forecast(s,1),{drink:0,store:5});
  take(s,'store','H10');
  assert.equal(s.pocket,5);
  assert.equal(V.move(s,'sip'),false);
  assert.equal(V.move(s,'store',3),false);
  take(s,'fist','S6');
  const t=reload(s);
  assert.equal(t.hp,14);
  assert.ok(V.move(t,'sip'));
  assert.equal(t.took,0);
  assert.equal(t.hp,19);
  assert.equal(t.drank,true);
  assert.equal(V.forecast(t,3).drink,0);
  take(t,'store','H4');
  assert.equal(t.pocket,4);
  assert.equal(V.move(t,'sip'),false);
});

test('Storing does not spend a drink and the pocket never wastes a full-health drink',()=>{
  const s=start(['H10','C3','H5','H8']);
  take(s,'store','H10');
  assert.equal(s.drank,false);
  assert.equal(V.move(s,'sip'),false);
  assert.equal(s.pocket,5);
  take(s,'fist','C3');
  assert.equal(V.pocketHeal(s),3);
  assert.ok(V.move(s,'sip'));
  assert.equal(s.hp,20);
  assert.equal(s.took,2);
  assert.equal(s.pocket,0);
});

test('Traps add damage after sword protection. Carrying or fleeing clears the hazard.',()=>{
  const s=roomThree();
  assert.equal(s.trap,'C5');
  const i=s.room.indexOf(s.trap);
  assert.deepEqual(V.forecast(s,i),{fist:8,blade:3});
  const fled=reload(s);
  assert.ok(V.move(fled,'flee'));
  assert.equal(fled.trap,null);
  assert.equal(V.canFlee(fled),false);
  take(s,'equip','D6');take(s,'blade','S12');take(s,'store','H8');
  assert.equal(V.floor(s),4);
  assert.equal(s.room[i],'C5');
  assert.equal(s.trap,null);
  assert.deepEqual(V.forecast(s,i),{fist:5,blade:0});
});

test('Shield can be lowered and ignores zero damage. A real block spends it once.',()=>{
  const s=start(['C4','S9','D8','S3']);
  assert.equal(s.item,'shield');
  assert.ok(V.move(s,'shield'));
  assert.ok(V.move(s,'shield'));
  assert.equal(s.armed,false);
  assert.ok(V.move(s,'shield'));
  take(s,'blade','C4');
  assert.equal(s.armed,true);
  assert.equal(s.blocked,4);
  const t=reload(s);
  assert.equal(V.forecast(t,1).fist,5);
  take(t,'fist','S9');
  assert.equal(t.hp,15);assert.equal(t.blocked,8);
  assert.equal(t.kills,2);assert.equal(t.item,null);
  assert.equal(V.move(t,'shield'),false);
  const retry=V.retry(t);
  assert.equal(retry.item,'shield');
  assert.equal(retry.armed,false);
  assert.equal(retry.kills,0);
});

test('A shield absorbs trap damage. A fatal trap earns no kill or points.',()=>{
  const s=roomThree();
  s.hp=3;
  const t=reload(s);
  const {kills,score,blocked}=s;
  take(s,'blade','C5');
  assert.equal(s.status,'lost');assert.equal(s.kills,kills);assert.equal(s.score,score);
  assert.equal(s.blocked,blocked+5);
  assert.ok(V.move(t,'shield'));
  assert.equal(V.forecast(t,t.room.indexOf('C5')).blade,0);
  take(t,'blade','C5');
  assert.equal(t.hp,3);
  assert.equal(t.kills,kills+1);
  assert.equal(t.blocked,blocked+8);
  assert.equal(t.item,null);
  assert.equal(t.trap,null);
});

test('Crystal adds two until replacement and keeps the existing rank limit',()=>{
  const s=start(['C5','S10','D8','H6'],'arcade',.5);
  assert.equal(s.item,'crystal');
  take(s,'blade','C5');
  assert.ok(V.move(s,'crystal'));
  assert.equal(s.cap,5);
  assert.equal(s.sword,7);
  assert.equal(V.forecast(s,1).blade,null);
  assert.equal(V.move(s,'crystal'),false);
  assert.equal(s.took,1);
  take(s,'equip','D8');
  assert.equal(s.sword,8);
  assert.equal(s.cap,null);
});

test('Scroll swaps only the chosen card, disarms it and preserves deck size',()=>{
  const s=roomThree('arcade','C6',.9);
  const oldDeck=s.deck.slice(),i=s.room.indexOf(s.trap);
  assert.equal(s.item,'scroll');
  assert.equal(V.move(s,'scroll',-1),false);
  assert.ok(V.move(s,'scroll',i));
  assert.equal(s.trap,null);
  assert.equal(s.room[i],oldDeck[0]);
  assert.deepEqual(s.deck,[...oldDeck.slice(1),'C5']);
  assert.equal(s.took,0);
  assert.equal(V.move(s,'scroll',i),false);
  reload(s);
});

test('No redraw with an empty deck or storage on the final pick',()=>{
  const s=start(['C6','H7'],'arcade',.9);
  Object.assign(s,{deck:[],room:['C6','H7',null,null],cleared:42});
  assert.equal(V.move(s,'scroll',0),false);
  take(s,'blade','C6');
  assert.equal(V.move(s,'store',1),false);
  take(s,'drink','H7');
  assert.equal(s.status,'won');
  for(const action of ['sip','scroll','shield','crystal'])assert.equal(V.move(s,action,0),false);
});

test('Classic never deals supplies or traps and rejects all Arcade moves',()=>{
  const s=roomThree('classic');
  assert.equal(s.trap,null);
  assert.equal(s.item,null);
  const old=structuredClone(s);
  for(const action of ['store','sip','shield','crystal','scroll']){
    assert.equal(V.move(s,action,s.room.indexOf('H8')),false);
  }
  assert.deepEqual(s,old);
  reload(s);
});

test('Existing runs keep their hand, score, mode and records without retroactive traps',()=>{
  const state=roomThree(),stats={arcade:{won:1,runs:4,best:2870}};
  for(const k of ['pocket','item','itemCycle','trap','armed','kills','blocked','recorded'])delete state[k];
  const file=V.restore({state,stats});
  for(const key of Object.keys(state))assert.deepEqual(file.state[key],state[key]);
  assert.equal(file.state.kills,2);
  assert.equal(file.state.blocked,0);
  assert.equal(file.state.trap,null);
  assert.equal(file.stats.arcade.won,1);
  assert.equal(file.stats.arcade.best,2870);
  assert.equal(file.stats.arcade.deepest,15);
  assert.deepEqual(V.restore(file),file);
});

test('Completed runs count once. A loss resets only the current win streak.',()=>{
  const stats=V.restore(null).stats;
  for(let i=0;i<3;i++){
    const s=start(['C4','H7']);
    Object.assign(s,{deck:[],room:['C4','H7',null,null],cleared:42,kills:25,blocked:96});
    assert.equal(V.recordRun(stats,s),false);
    take(s,'blade','C4');take(s,'drink','H7');
    assert.ok(V.recordRun(stats,s));
    assert.equal(V.recordRun(stats,reload(s)),false);
  }
  assert.equal(stats.arcade.streak,3);
  const loss=start(['C14','S14','S10','S11']);
  take(loss,'fist','C14');take(loss,'fist','S14');
  assert.ok(V.recordRun(stats,loss));
  assert.deepEqual(stats.arcade,{runs:4,won:3,best:290,deepest:15,kills:79,blocked:300,streak:0,longest:3});
  assert.deepEqual(stats.classic,V.blankRecord());
  assert.deepEqual(V.restore({state:loss,stats}).stats,stats);
});

test('Malformed supplies and impossible traps fail save validation',()=>{
  const s=roomThree();
  for(const change of [{trap:'H8'},{trap:'S14'},{pocket:9},{armed:true,item:null},{item:'other'},{kills:27},{blocked:-1},{recorded:true}]){
    assert.equal(V.valid({...s,...change}),false);
  }
});

test('The fixed opening hand can give any of the three items',()=>{
  const draws=[0,.5,.999].map(roll=>V.fresh(true,null,'arcade',null,()=>roll));
  for(const s of draws)assert.deepEqual(s.room,['C4','D7','S9','H6']);
  assert.deepEqual(draws.map(s=>s.item),['shield','crystal','scroll']);
});

test('3,000 new Arcade deals give each item 1,000 times with no consecutive repeats',()=>{
  let seed=812,state=null,previous;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const totals={shield:0,crystal:0,scroll:0};
  for(let i=0;i<3000;i++){
    state=V.fresh(i===0,null,'arcade',state,random);
    assert.notEqual(state.item,previous);
    assert.ok(V.valid(state));
    if(i%3===2)assert.deepEqual([...state.itemCycle].sort(),['crystal','scroll','shield']);
    totals[state.item]++;
    previous=state.item;
    if(i%7===0)state=reload(state);
    if(i%11===0)state=V.retry(state);
    if(i%17===0){
      state=reload(V.fresh(false,null,'classic',state,random));
      assert.equal(state.item,null);
    }
  }
  assert.deepEqual(totals,{shield:1000,crystal:1000,scroll:1000});
});

test('Spent items stay spent on reload and refresh on retry without changing the next draw',()=>{
  for(const roll of [0,.5,.9]){
    const s=V.fresh(true,null,'arcade',null,()=>roll);
    const original=s.item;
    assert.ok(V.move(s,original,0));
    if(original==='shield')take(s,'fist','S9');
    assert.equal(s.item,null);
    const saved=reload(s);
    const retry=V.retry(saved);
    assert.equal(retry.item,original);
    assert.deepEqual(retry.initial,s.initial);
    assert.deepEqual(retry.itemCycle,s.itemCycle);
    assert.equal(retry.armed,false);
    assert.notEqual(V.fresh(false,null,'arcade',retry,()=>roll).item,original);
  }
});

test('Migrating 1.2.0 preserves equipped and spent items and prevents a repeat',()=>{
  for(const [first,original] of [['C4','shield'],['C5','crystal'],['C6','scroll']]){
    for(const spent of [false,true]){
      const old=start([first,'S8','D4','H7']);
      delete old.itemCycle;
      old.item=spent?null:original;
      old.armed=old.item==='shield';
      const s=V.restore({state:old}).state;
      assert.deepEqual(s.initial,old.initial);
      assert.equal(s.item,old.item);
      assert.equal(s.armed,old.armed);
      assert.equal(V.retry(s).item,original);
      assert.notEqual(V.fresh(false,null,'arcade',s,()=>0).item,original);
    }
  }
});
