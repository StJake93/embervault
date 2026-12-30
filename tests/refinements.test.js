'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const V=require('../docs/engine.js');
const S=require('../docs/saves.js');
const G=require('../docs/guide.js');
function deal(hand,room,roll=0){
  const cards=hand.concat(V.fresh().initial.filter(c=>!hand.includes(c)));
  const s=V.fresh(false,cards,'arcade',null,()=>0);
  V.enlist(s,'knight',()=>.999,()=>roll/16);
  s.cleared=3*(room-1);s.deck.length-=s.cleared;
  assert.ok(V.valid(s));
  return s;
}
function advance(s){
  for(const [move,i] of [['drink',1],['equip',2],['store',3]])assert.ok(V.move(s,move,i));
  assert.ok(V.valid(s));
}

test('Only newly dealt monsters gain traps, including after a camp or with no eligible draw',()=>{
  for(const room of [3,6,9,12,14]){
    for(const first of ['C4','D5']){
      const s=deal(['S14','H2','D9','H3',first,'H9','D4'],room-1);
      advance(s);
      if(room===6)assert.ok(V.rest(s,'upgrade'));
      assert.equal(V.floor(s),room);
      assert.equal(s.room[0],'S14');
      assert.equal(s.trap,first==='C4'?'C4':null);
      assert.equal(V.trapped(s,0),false);
      assert.ok(V.valid(s));
    }
  }
});
test('Guide text excludes locked class abilities and includes each earned class',()=>{
  for(const id of V.specialists){
    const h=V.heroes[id];
    for(const unlocked of [[],[id]]){
      const entries=G.ids.flatMap(key=>Array.from({length:G.example(key,0,unlocked).count},(_,i)=>G.example(key,i,unlocked)));
      const text=JSON.stringify(G.topics)+entries.map(e=>e.caption+e.label).join(' ');
      assert.equal(text.includes(h.skill),unlocked.includes(id));
      assert.equal(text.includes(h.passive),unlocked.includes(id));
    }
  }
});
test('All 16 campfire combinations offer one plain and one cursed relic per camp, fixed across retries and slots',()=>{
  const pairs=new Set();
  for(let n=0;n<16;n++){
    const both=[];
    for(const room of [5,10]){
      const s=deal(['S14','H2','D9','H3','C4','H9','D4'],room,n);
      advance(s);
      const options=Object.keys(V.rewards(s)).filter(id=>V.relics[id]);
      assert.equal(options.length,2);
      assert.deepEqual(options.map(id=>!!V.relics[id].curse),[false,true]);
      both.push(...options);
      const p=S.read({state:s});
      assert.ok(S.writeSlot(p,0));
      assert.ok(S.loadSlot(p,0));
      assert.deepEqual(V.offered(V.retry(p.state),room),options);
      for(const id of Object.keys(V.relics)){
        const t=structuredClone(p.state);
        assert.equal(V.rest(t,id),options.includes(id));
        assert.ok(V.valid(t));
      }
    }
    pairs.add(both.join());
  }
  assert.equal(pairs.size,16);
});
test('Conditional relic bonuses and curses depend on pick, suit and rank',()=>{
  const s=deal(['C10','S10','S11','C14','H2'],11);
  s.relics=['crest','bell'];
  assert.equal(V.strength(s,'C10'),8);
  assert.ok(V.move(s,'blade',0));
  assert.equal(V.strength(s,'S10'),6);
  assert.ok(V.move(s,'blade',1));
  assert.equal(V.forecast(s,2).fist,8);
  assert.ok(V.valid(s));
  const t=deal(['C10','S10','S11','C14'],11);
  t.room=t.initial.slice(0,4);t.deck=t.initial.slice(4,14);
  t.relics=['fang','mask'];
  assert.deepEqual(t.room.map(c=>V.strength(t,c)),[3,7,13,9]);
  assert.ok(V.valid(t));
  assert.equal(V.valid({...t,offerRoll:15}),false);
  assert.equal(V.valid({...t,offerRoll:16}),false);
});
