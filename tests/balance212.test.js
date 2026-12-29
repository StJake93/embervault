'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const V=require('../docs/engine.js');
const S=require('../docs/saves.js');
const cards=V.fresh().initial.sort();
function hand(first,room=1){
  const order=first.concat(cards.filter(c=>!first.includes(c)));
  const s=V.fresh(false,order,'arcade',null,()=>.99);
  assert.ok(V.enlist(s,'knight',()=>.999));
  if(room>1){
    s.cleared=3*(room-1);
    s.deck.length-=s.cleared;
  }
  assert.ok(V.valid(s));
  return s;
}
function play(s,...actions){
  for(const [a,c] of actions){
    assert.ok(V.move(s,a,s.room.indexOf(c)),a);
    assert.ok(V.valid(s));
  }
}
const reload=s=>S.read(JSON.parse(JSON.stringify({state:s}))).state;

test('Protected openings and flee redraws conserve cards, item, retry and the original shuffle',()=>{
  const deal=['S14','C14','S13','C13','C12','D7','C11','S11','S12','H6'];
  const s=hand(deal);
  assert.deepEqual(s.initial.slice(0,10),deal);
  assert.deepEqual(s.room,['S14','C14','S13','D7']);
  assert.equal(s.deck[1],'C13');
  const first=structuredClone(s);
  play(s,['flee']);
  assert.deepEqual(s.room,['C12','C13','C11','H6']);
  assert.equal(s.deck[1],'S11');
  assert.deepEqual(s.deck.slice(-4),first.room);
  assert.deepEqual(V.retry(reload(s)),first);
});

test('Protection preserves every carry position through room 5 and assigns traps after the swap',()=>{
  for(const room of [2,3,5]){
    for(let slot=0;slot<4;slot++){
      const start=['H3','D9','H5'];
      start.splice(slot,0,'C14');
      const s=hand([...start,'S12','C12','S14','C13','D2'],room-1);
      play(s,['drink','H3'],['equip','D9'],['store','H5']);
      assert.equal(V.floor(s),room);
      assert.equal(s.room[slot],'C14');
      assert.equal(s.room[slot===3?2:3],'D2');
      assert.deepEqual(s.deck.slice(0,2),['C13','S14']);
      assert.equal(s.trap,room===3?s.room[0]:null);
    }
  }
});

function camp(){
  const s=hand(['H3','D9','H5','C14','S12','C12','S14','H10'],5);
  s.hp=10;
  play(s,['drink','H3'],['equip','D9'],['store','H5']);
  assert.equal(s.status,'camp');
  return s;
}

test('Tempered starts after the first reward, stacks once and persists across slots and equipment',()=>{
  for(const choice of ['heal','recharge','upgrade','ring','ruby']){
    const s=reload(camp());
    s.forged=true;
    assert.equal(V.base(s),9);
    assert.ok(V.rest(s,choice));
    assert.deepEqual(s.room,['S12','C12','S14','C14']);
    assert.equal(s.trap,'S12');
    assert.equal(V.base(s),10+(choice==='ruby'?2:choice==='upgrade'?1:0));
    assert.equal(V.tempered(s),true);
    const p=S.read({state:s});
    assert.ok(S.writeSlot(p,0));
    S.start(p,'arcade','rogue');
    assert.ok(S.loadSlot(p,0));
    assert.deepEqual(p.state,s);
    assert.equal(V.base(V.retry(s)),5);
  }
  const t=hand(['D7','D4','C2','H3','S9','H4','D10'],10);
  play(t,['equip','D7'],['blade','C2'],['drink','H3']);
  assert.ok(V.rest(t,'upgrade'));
  assert.equal(V.base(t),9);
  play(t,['equip','D4']);
  assert.equal(V.base(reload(t)),5);
});

test('Room 15 restores at most one Reforge without lifting the limit or refreshing on reload',()=>{
  for(const spent of [false,true]){
    const s=hand(['D7','C3','H2','S11','S12'],14);
    s.forged=spent;
    play(s,['equip','D7'],['blade','C3'],['drink','H2']);
    assert.equal(V.floor(s),15);
    assert.ok(V.canForge(s));
    assert.equal(s.cap,3);
    assert.equal(V.forecast(s,3).blade,null);
    const t=reload(s);
    play(t,['forge'],['blade','S11']);
    assert.equal(V.forecast(t,t.room.indexOf('S12')).blade,null);
    assert.equal(V.canForge(reload(t)),false);
  }
});

test('Scroll draws first, returns the target at the midpoint and keeps the deck count accurate',()=>{
  for(const room of [1,2,14]){
    const s=hand(['D7','H2','S11','C4','H7'],room);
    const deck=s.deck.slice(),before=V.deckCounts(s);
    assert.deepEqual(s.deck,deck);
    const replacement=deck.shift();
    deck.splice(Math.ceil(deck.length/2),0,'C4');
    play(s,['scroll','C4']);
    assert.equal(s.room[3],replacement);
    assert.deepEqual(s.deck,deck);
    assert.deepEqual(V.deckCounts(s),{...before,monsters:before.monsters+1,potions:before.potions-1});
    assert.equal(s.took,0);
    assert.equal(s.item,null);
  }
});

test('Older class saves and their retries retain prior rules, including the bottom-deck scroll',()=>{
  const legacy=camp();
  delete legacy.arcadeRules;
  const s=reload(legacy);
  assert.ok(V.rest(s,'ring'));
  assert.equal(V.base(s),9);
  play(s,['scroll','C14']);
  assert.equal(s.deck.at(-1),'C14');
  const retry=V.retry(s);
  assert.equal(V.rebalanced(retry),false);
  assert.equal(V.valid({...retry,arcadeRules:99}),false);
  assert.equal(V.valid({...V.fresh(),arcadeRules:2}),false);
  const final=hand(['D7','C3','H2','S11','S12'],14);
  delete final.arcadeRules;
  final.forged=true;
  play(final,['equip','D7'],['blade','C3'],['drink','H2']);
  assert.equal(final.forged,true);
  assert.deepEqual(V.deckCounts(final),{monsters:0,weapons:0,potions:0});
});
