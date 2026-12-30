'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const V=require('../docs/engine.js');
const S=require('../docs/saves.js');
const L=require('../docs/lessons.js');
const G=require('../docs/guide.js');
const reload=p=>S.read(JSON.parse(JSON.stringify(p)));

test('No Resume before the first deal. A pending v2.0 deal keeps its hand and item.',()=>{
  const p=reload(S.read(null));
  assert.equal(S.ongoing(p.state),false);
  assert.equal(S.writeSlot(p,0),false);
  const opening=structuredClone(p.state);
  S.start(p,'arcade','mage');
  assert.ok(S.ongoing(p.state));
  assert.equal(p.state.hero,'mage');
  assert.deepEqual(p.state.initial,opening.initial);
  assert.deepEqual(p.draw,opening.itemCycle);
  assert.equal(p.state.item,opening.item);
  assert.deepEqual(reload(p),p);
});

test('A v2.0 mid-room run and records survive migration with no extra draw',()=>{
  const state=L.start('advanced');
  for(const [action,index] of [['power'],['shield'],['equip',0],['store',2]]){
    assert.ok(V.move(state,action,index));
  }
  const stats={classic:V.blankRecord(),arcade:{...V.blankRecord(),won:2,runs:9,best:2460,streak:2,longest:2,deepest:15}};
  const p=reload({state,stats,sound:true});
  assert.deepEqual(p.state,state);
  assert.deepEqual(p.stats,stats);
  assert.deepEqual(p.draw,state.itemCycle);
  assert.ok(p.sound);
  assert.deepEqual(p.slots,[null,null,null]);
  assert.deepEqual(reload(p),p);
});

test('Loading and changing a hand never edits the snapshot. Overwrite requires confirmation.',()=>{
  const p=S.read({state:L.start('basics')});
  p.chosen=1;
  const original=structuredClone(p.state);
  assert.ok(S.writeSlot(p,0));
  assert.ok(V.move(p.state,'equip',1));
  p.chosen=2;
  assert.ok(S.writeSlot(p,1));
  assert.equal(S.writeSlot(p,0),false);
  assert.deepEqual(p.slots[0].state,original);
  assert.ok(S.loadSlot(p,0));
  assert.equal(p.chosen,1);
  assert.ok(V.move(p.state,'fist',0));
  assert.deepEqual(p.slots[0].state,original);
  assert.ok(S.writeSlot(p,0,true));
  assert.notDeepEqual(p.slots[0].state,original);
  assert.ok(S.loadSlot(p,1));
  assert.equal(p.chosen,2);
  assert.equal(p.state.sword,7);
  assert.deepEqual(reload(p),p);
});

test('A Classic defeat retires all copies of just that attempt, even with identical deals',()=>{
  const p=S.read({state:V.fresh(true)});
  p.state.hp=2;
  assert.ok(S.writeSlot(p,0));
  assert.ok(S.writeSlot(p,2));
  S.start(p,'classic',null,true);
  assert.deepEqual(p.state.initial,p.slots[0].state.initial);
  assert.notEqual(p.id,p.slots[0].id);
  assert.ok(S.writeSlot(p,1));
  assert.ok(S.loadSlot(p,2));
  assert.ok(V.move(p.state,'fist',0));
  assert.equal(p.state.status,'lost');
  S.retire(p);
  assert.deepEqual(p.slots.map(Boolean),[false,true,false]);
  const q=reload(p);
  assert.equal(S.ongoing(q.state),false);
  assert.equal(S.loadSlot(q,0),false);
  assert.equal(S.loadSlot(q,2),false);
  assert.ok(S.loadSlot(q,1));
  assert.equal(q.state.hp,20);
  assert.ok(S.ongoing(q.state));
});

test('Arcade snapshots survive defeat without rolling back records, settings or item draw',()=>{
  const p=S.read({state:L.start('basics')});
  p.state.hp=3;
  S.writeSlot(p,1);
  assert.ok(V.move(p.state,'fist',0));
  assert.ok(V.recordRun(p.stats,p.state));
  S.retire(p);
  assert.equal(S.ongoing(p.state),false);
  S.start(p,'arcade','alchemist');
  const second=p.state.item;
  p.still=true;p.sound=true;
  const q=reload(p);
  assert.ok(S.loadSlot(q,1));
  assert.equal(q.state.hp,3);
  assert.equal(q.state.hero,'knight');
  assert.equal(q.stats.arcade.runs,1);
  assert.ok(q.still&&q.sound);
  S.start(q,'arcade','knight',true);
  assert.deepEqual(q.draw,['shield',second]);
  assert.equal(q.state.item,'shield');
  S.start(q,'classic');
  assert.deepEqual(q.draw,['shield',second]);
  S.start(q,'arcade','rogue');
  assert.deepEqual(new Set(q.draw),new Set(['shield','crystal','scroll']));
});

test('A damaged slot or stale card selection does not invalidate neighbouring saves',()=>{
  const p=S.read({state:L.start('advanced')});
  for(const i of [0,1,2])assert.ok(S.writeSlot(p,i));
  p.slots[0].state.hp=-5;
  p.slots[2].chosen=9;
  p.chosen='1';
  const q=reload(p);
  assert.equal(q.chosen,-1);
  assert.equal(q.slots[0],null);
  assert.deepEqual(q.slots[1],p.slots[1]);
  assert.equal(q.slots[2].chosen,-1);
  for(const bad of [-1,3,'0',0.5]){
    assert.equal(S.writeSlot(q,bad),false);
    assert.equal(S.loadSlot(q,bad),false);
  }
});

test('Every guide topic has a working example and highlights a visible feature',()=>{
  for(const id of G.ids){
    const first=G.example(id,0);
    assert.ok(first.count>=2);
    const captions=new Set();
    for(let i=0;i<first.count;i++){
      const {s,pics,caption,label,highlight}=G.example(id,i);
      assert.ok(label&&caption&&pics.length,id);
      assert.ok(V.valid(s),id+' step '+i);
      assert.ok(highlight===-1||typeof pics[highlight]==='string'||s.room[pics[highlight]],id);
      captions.add(caption);
    }
    assert.equal(captions.size,first.count,id);
    assert.deepEqual(G.example(id,0),first);
  }
  const limit=G.example('limits',1).s;
  assert.equal(limit.cap,4);
  assert.ok(V.canHit(limit,'S3'));
  assert.ok(!V.canHit(limit,'S9'));
  assert.ok(V.canHit(G.example('limits',2).s,'S9'));
  assert.equal(G.example('combat',1).s.hp,16);
  assert.equal(G.example('combat',2).s.hp,11);
});

test('Help opens the selected card’s topic and never changes the real hand',()=>{
  const s=L.start('basics');
  assert.equal(G.context(s,-1),'contents');
  assert.equal(G.context(s,1),'weapons');
  assert.equal(G.context(s,3),'potions');
  assert.equal(G.context(s,2),'combat');
  V.move(s,'blade',0);
  assert.equal(G.context(s,2),'limits');
  assert.equal(G.context(L.start('advanced'),1),'traps');
  const before=structuredClone(s);
  G.example(G.context(s,2),2);
  assert.deepEqual(before,s);
});

// Follow the very same selectors the coach highlights. Dialog openers and
// inspecting a curse are previews. Only confirming a move changes the engine.
function playScript(id,atCamp=()=>{}){
  const s=L.start(id);
  let index;
  for(const step of L.courses[id].steps){
    if(step.read||step.target.startsWith('#'))continue;
    const [,kind,key]=step.target.match(/data-(\w+)="(\w+)"/);
    if(kind==='slot'){
      index=Number(key);
      assert.ok(V.forecast(s,index),step.text);
    }else if(kind==='buy'){
      if(key==='ruby'&&!s.cart.length)atCamp(s);
      assert.ok(V.select(s,key),step.text);
    }else if(key==='checkout'){
      assert.ok(V.rest(s),step.text);
    }else if(!['forge','back'].includes(key)){
      assert.ok(V.move(s,key==='confirm'?'forge':key,index),step.text);
    }
    assert.ok(V.valid(s),step.text);
  }
  return s;
}

test('The Basics leads to an independent room that can be cleared in different ways',()=>{
  const s=playScript('basics');
  assert.deepEqual(s.room,['D8','C5','S10','H4']);
  assert.equal(s.hp,16);
  assert.equal(s.forged,true);
  assert.equal(s.skipped,true);
  const alt=structuredClone(s);
  V.move(s,'equip',0);V.move(s,'blade',2);V.move(s,'drink',3);
  V.move(alt,'blade',1);V.move(alt,'store',3);V.move(alt,'equip',0);
  assert.equal(V.floor(s),4);
  assert.equal(V.floor(alt),4);
  assert.notDeepEqual(alt,s);
});

test('Advanced Mechanics reaches camp and the free room with the correct effects',()=>{
  const s=playScript('advanced');
  assert.deepEqual(s.relics,['ring']);
  assert.equal(s.item,null);
  assert.equal(s.readyAt,8);
  assert.equal(s.pocket,0);
  assert.equal(s.hp,20);
  assert.equal(s.trap,'C7');
  assert.equal(V.floor(s),6);
  assert.ok(V.move(s,'equip',1));
  assert.equal(s.weapon,'staff');
  assert.ok(V.move(s,'blade',0));
  assert.ok(V.move(s,'drink',2));
  assert.equal(V.floor(s),7);
});

test('Resume at camp preserves the outstanding choice. A later cursed hand also round trips.',()=>{
  let visited=false;
  playScript('advanced',state=>{
    visited=true;
    const p=reload({state});
    assert.ok(S.ongoing(p.state));
    assert.deepEqual(p.state,state);
    assert.ok(S.writeSlot(p,2));
    assert.ok(V.rest(p.state,'ruby'));
    assert.ok(!V.rest(p.state,'ring'));
    const q=reload(p);
    assert.deepEqual(q.state.relics,['ruby']);
    assert.deepEqual(q.state,p.state);
    assert.ok(S.loadSlot(q,2));
    assert.deepEqual(q.state,state);
    assert.ok(V.rest(q.state,'ring'));
    assert.deepEqual(q.state.relics,['ring']);
  });
  assert.ok(visited);
});
