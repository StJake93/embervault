'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const V=require('../docs/engine.js');
const S=require('../docs/saves.js');
const reload=p=>S.read(JSON.parse(JSON.stringify(p)));
function room(number,hero='knight',infinite=false,legacy=false){
  const order=number===15?['S8','H10']:['C9','D6','S4','H7'];
  const cards=order.concat(V.fresh().initial.filter(c=>!order.includes(c)));
  const s=V.fresh(false,cards,'arcade',null,()=>0);
  assert.ok(V.enlist(s,hero,()=>.999));
  if(!legacy)assert.ok(V.begin(s,infinite));
  s.cleared=3*(number-1);
  s.room=order.concat(Array(4-order.length).fill(null));
  s.deck=cards.slice(order.length,44-s.cleared);
  assert.ok(V.valid(s));
  return s;
}
function camp(number=5){
  const s=room(number);
  V.move(s,'blade',0);
  V.move(s,'equip',1);
  V.move(s,'blade',2);
  assert.equal(s.status,'camp');
  Object.assign(s,{hp:7,forged:true});
  assert.ok(V.valid(s));
  return s;
}
function win(hero='knight',endless=false){
  const s=room(15,hero,endless);
  assert.ok(V.move(s,'blade',0));
  assert.ok(V.move(s,'drink',1));
  assert.equal(s.status,'won');
  assert.ok(V.valid(s));
  return s;
}

test('Boss picks include the announced strike, while a red card or free action avoids it',()=>{
  const s=room(5);
  assert.equal(V.boss(s).boss,'Thorn King');
  assert.deepEqual(V.forecast(s,0),{fist:11,blade:6});
  assert.ok(V.move(s,'power'));
  assert.equal(V.strike(s),2);
  assert.equal(V.forecast(s,0).blade,4);
  assert.ok(V.move(s,'blade',0));
  assert.equal(s.hp,16);
  assert.equal(s.blocked,7);
  assert.equal(V.strike(s),0);
  assert.ok(V.move(s,'equip',1));
  assert.equal(V.strike(s),1);
  assert.ok(V.move(s,'drink',3));
  assert.equal(s.hp,20);
  assert.equal(V.boss(s),null);
  const ten=room(10);
  V.move(ten,'flee');
  assert.equal(V.boss(ten).boss,'Iron Warden');
  assert.equal(V.strike(ten),0);
  const last=room(15);
  assert.equal(V.boss(last).boss,'Frost Wyrm');
  V.move(last,'drink',1);
  assert.equal(V.forecast(last,0).blade,5);
  last.hp=5;
  V.move(last,'blade',0);
  assert.equal(last.status,'lost');
  assert.ok(!V.descend(last));
});
test('A pending basket is reversible, saved in snapshots and committed exactly once',()=>{
  const s=camp();
  const old=structuredClone(s);
  for(const bad of [['heal','heal'],['ring','heal'],['ruby','ring'],['toString'],['mask'],[null]]){
    assert.equal(V.rest(s,bad),false);
    assert.deepEqual(s,old);
    assert.equal(V.valid({...s,cart:bad}),false);
  }
  assert.ok(V.select(s,'heal'));
  assert.ok(V.select(s,'ruby'));
  assert.equal(V.quote(s,s.cart).atk,V.base(s)+3);
  assert.ok(!V.select(s,'upgrade'));
  assert.ok(V.select(s,'ruby'));
  assert.ok(V.select(s,'upgrade'));
  const preview=V.quote(s,s.cart);
  assert.equal(preview.left,0);
  assert.equal(s.hp,7);
  const p=reload({state:s});
  assert.ok(S.writeSlot(p,1));
  assert.ok(V.rest(p.state));
  assert.ok(!V.rest(p.state));
  assert.equal(p.state.hp,15);
  assert.equal(V.base(p.state),preview.atk);
  assert.equal(p.state.cap,s.cap);
  assert.equal(p.state.room[3],'H7');
  assert.equal(p.state.trap!=='H7',true);
  assert.ok(S.loadSlot(p,1));
  assert.deepEqual(p.state,s);
  assert.ok(V.rest(p.state,['recharge','heal']));
  assert.equal(p.state.embers,1);
  assert.equal(p.state.forged,false);
});
test('Only one unspent Ember carries and no relic can be bought twice',()=>{
  const s=camp();
  assert.ok(V.rest(s,[]));
  assert.equal(s.embers,1);
  const next=camp(10);
  next.embers=s.embers;
  assert.equal(V.budget(next),4);
  assert.equal(V.quote(next,['heal','recharge','upgrade']).left,0);
  assert.ok(V.rest(next,['heal','charm']));
  assert.equal(next.embers,0);
  assert.equal(next.hp,15);
  assert.deepEqual(next.relics,['charm']);
  const later=camp();
  Object.assign(later,{endless:true,lap:1,relics:['ring','ruby']});
  assert.deepEqual(V.offered(later,5),['crest','fang']);
  later.relics.push('crest','fang');
  assert.deepEqual(V.offered(later,5),[]);
  assert.equal(V.quote(later,['ring']),null);
  assert.ok(V.rest(later,['upgrade']));
  assert.ok(V.valid(later));
});
test('Banking an Arcade win allows descent and protects wins, unlocks and records',()=>{
  const p=S.read(null);
  p.state=win();
  Object.assign(p.state,{hp:11,embers:1,relics:['ring'],pocket:5,score:2500,armed:true});
  assert.ok(!S.descend(p));
  assert.ok(V.recordRun(p.stats,p.state));
  assert.equal(S.award(p),'paladin');
  const q=reload(p);
  assert.ok(S.canDescend(q.state));
  assert.ok(S.descend(q,()=>.234));
  assert.ok(!S.descend(q));
  assert.equal(q.state.hp,16);
  assert.equal(q.state.cap,p.state.cap);
  assert.equal(q.state.armed,true);
  assert.equal(q.state.pocket,5);
  assert.equal(q.state.embers,1);
  assert.deepEqual(q.state.relics,['ring']);
  assert.notDeepEqual(q.state.initial,p.state.initial);
  assert.equal(V.depth(q.state),16);
  assert.equal(V.points(q.state),2500);
  assert.ok(S.writeSlot(q,0));
  assert.deepEqual(reload(q).state,q.state);
  Object.assign(q.state,{status:'lost',hp:0});
  assert.ok(!V.recordRun(q.stats,q.state));
  assert.ok(!S.award(q));
  assert.equal(q.stats.arcade.won,1);
  assert.equal(q.stats.arcade.runs,1);
  assert.ok(S.loadSlot(q,0));
  assert.ok(S.start(q,'classic'));
  assert.deepEqual(reload(q).infinite,{depth:16,best:2500});
  assert.deepEqual(q.unlocked,['paladin']);
});
test('Infinite never awards Arcade wins. Later vaults scale damage independently of ranks',()=>{
  const p=S.read(null);
  assert.ok(!S.start(p,'infinite','paladin'));
  assert.ok(S.start(p,'infinite','mage'));
  assert.equal(p.state.endless,true);
  assert.equal(V.depth(p.state),1);
  assert.ok(V.retry(p.state).endless);
  const s=room(15,'mage',true);
  s.lap=2;s.banked=4420;
  assert.equal(V.depth(s),45);
  assert.equal(V.forecast(s,0).blade,4);
  V.move(s,'blade',0);
  assert.equal(s.cap,8);
  V.move(s,'drink',1);
  p.state=s;
  assert.ok(!S.award(p));
  assert.ok(!V.recordRun(p.stats,s));
  assert.ok(S.descend(p));
  assert.equal(V.depth(p.state),46);
  assert.equal(V.threat(p.state),3);
  assert.equal(V.points(p.state),4420+s.score);
  assert.equal(V.base(p.state),6);
  assert.deepEqual(reload(p).unlocked,[]);
  assert.deepEqual(reload(p).state,p.state);
});
test('All ten classes can save across a deck boundary with their remaining equipment',()=>{
  for(const hero of Object.keys(V.heroes)){
    const s=win(hero,true);
    s.item=null;
    if(s.uses)s.uses=0;
    if(hero==='assassin'){s.reserve=true;s.readyAt=17}
    if(hero==='sorcerer'){s.distort=1;s.readyAt=16}
    const next=V.descend(s,()=>.55);
    assert.equal(next.hero,hero);
    assert.equal(next.uses,V.heroes[hero].uses);
    assert.equal(next.reserve,s.reserve);
    assert.equal(next.distort,s.distort);
    assert.ok(next.item);
    assert.ok(V.valid(next),hero);
    assert.deepEqual(reload({state:next}).state,next);
  }
});
test('Legacy retries keep one camp choice, and Classic remains outside the new rules',()=>{
  const s=room(5,'mage',false,true);
  assert.equal(V.boss(s),null);
  assert.ok(!V.journey(V.retry(s)));
  V.move(s,'fist',0);V.move(s,'blade',2);V.move(s,'equip',1);
  assert.equal(V.rewards(s).heal,5);
  assert.equal(V.rest(s,['heal','upgrade']),false);
  assert.ok(V.rest(s,'heal'));
  assert.ok(!V.begin(V.fresh()));
  assert.ok(!V.valid({...s,cart:[]}));
  for(const bad of [{embers:2},{banked:1},{lap:-1},{lap:1},{cart:[]}])
    assert.ok(!V.valid({...room(5),...bad}));
});
