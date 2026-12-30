'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const V=require('../docs/engine.js');
const Saves=require('../docs/saves.js');

function deal(hero,cards,room=1){
  const deck=cards.concat(V.fresh().initial.filter(c=>!cards.includes(c)));
  const s=V.fresh(false,deck,'arcade',null,()=>0);
  assert.ok(V.enlist(s,hero,()=>.999));
  s.cleared=3*(room-1);
  s.deck.splice(s.deck.length-s.cleared);
  if([3,6,9,12,14].includes(room))s.trap=s.room.find(V.monster)||null;
  assert.ok(V.valid(s));
  return s;
}
function play(s,action,arg){
  assert.ok(V.move(s,action,arg),action);
  assert.ok(V.valid(s),action+' produces valid save');
}
function rejected(s,action,arg){
  const copy=structuredClone(s);
  assert.equal(V.move(s,action,arg),false);
  assert.deepEqual(s,copy);
}
function roundTrip(s){
  const restored=Saves.read(JSON.parse(JSON.stringify({state:s}))).state;
  assert.deepEqual(restored,s);
  return restored;
}
function victory(id){
  const s=deal(id,['D9','S4','H8','C2'],14);
  play(s,'equip',0);play(s,'blade',1);play(s,'drink',2);
  for(let i=0;i<4;i++){
    const c=s.room[i];
    if(c)play(s,V.monster(c)?'fist':c[0]==='D'?'equip':'drink',i);
  }
  assert.equal(s.status,'won');
  return s;
}

test('Five independent unlocks survive loading an older slot, reloading and starting another game',()=>{
  let p=Saves.read(null);
  assert.deepEqual(V.unlocks,{knight:'paladin',mage:'sorcerer',necromancer:'cleric',alchemist:'artificer',rogue:'assassin'});
  assert.ok(Saves.start(p,'arcade','knight'));
  assert.ok(Saves.writeSlot(p,0));
  for(const [hero,id] of Object.entries(V.unlocks)){
    const copy=structuredClone(p);
    assert.equal(Saves.start(p,'arcade',id),false);
    assert.deepEqual(p,copy);
    p.state=victory(hero);
    V.recordRun(p.stats,p.state);
    assert.equal(Saves.award(p),id);
    assert.equal(Saves.award(p),null);
    assert.ok(Saves.loadSlot(p,0));
    p=Saves.read(JSON.parse(JSON.stringify(p)));
    assert.ok(Saves.start(p,'arcade',id));
    assert.equal(p.state.hero,id);
    assert.ok(V.valid(p.state));
    assert.equal(p.slots[0].unlocked,undefined);
  }
  assert.deepEqual(p.unlocked,V.specialists);
});
test('Credit a retained winning class only. Mode totals, Classic, losses and invalid data award nothing',()=>{
  const stats={arcade:{won:24,runs:42,best:2930}};
  assert.deepEqual(Saves.read({stats}).unlocked,[]);
  const state=victory('mage');
  assert.deepEqual(Saves.read({stats,state}).unlocked,['sorcerer']);
  assert.deepEqual(Saves.read({state:{...state,hp:0}}).unlocked,[]);
  assert.deepEqual(Saves.read({unlocked:['rogue','unknown','cleric','cleric']}).unlocked,['cleric']);
  const p=Saves.read(null);
  p.state=deal('rogue',['C14','H4','S10','D3']);
  p.state.hp=1;
  play(p.state,'fist',0);
  assert.equal(Saves.award(p),null);
  assert.equal(Saves.award({state:{...state,mode:'classic'}}),null);
  assert.equal(Saves.award({state:victory('paladin')}),null);
});
test('Arcade retry and restored snapshot victories count exactly once',()=>{
  const p=Saves.read({state:deal('knight',['H6','S2','D5','C9'])});
  assert.ok(Saves.start(p,'arcade','knight',true));
  assert.ok(Saves.writeSlot(p,0));
  assert.ok(Saves.loadSlot(p,0));
  const s=p.state;
  s.cleared=43;s.took=1;s.room=[s.room[0],null,null,null];s.deck=[];
  play(s,'drink',0);
  assert.equal(Saves.award(p),'paladin');
  assert.equal(Saves.award(p),null);
});

test('Smite bypasses a trap, keeps shield and limit, awards a kill and uses a pick',()=>{
  const s=deal('paladin',['S10','S11','C7','H2'],3);
  s.cap=4;
  play(s,'shield');
  rejected(s,'smite',4);
  assert.equal(V.forecast(s,0).smite,0);
  play(s,'smite',0);
  assert.deepEqual([s.hp,s.score,s.kills,s.took,s.cap,s.armed,s.trap,s.blocked,s.uses],[20,100,1,1,4,true,null,13,1]);
  play(s,'smite',1);assert.equal(s.score,210);assert.equal(s.uses,0);
  rejected(s,'smite',2);
  roundTrip(s);
  const t=deal('paladin',['S9','C9','S2','H8']);
  assert.deepEqual([0,1,2].map(i=>V.forecast(t,i).blade),[3,4,0]);
  assert.equal(V.forecast(t,0).fist,8);
  play(t,'drink',3);play(t,'blade',1);play(t,'smite',0);
  assert.equal(t.score,230);
  assert.equal(t.uses,1);
});
test('Wild Magic guarantees four staves and two high ones on every retry',()=>{
  for(let n=0;n<100;n++){
    const s=V.fresh(false,null,'arcade');
    V.enlist(s,'sorcerer',()=>n/100);
    assert.equal(s.gear.filter(w=>w==='staff').length,4);
    assert.ok(s.gear.slice(5).filter(w=>w==='staff').length>=2);
    assert.deepEqual(V.retry(roundTrip(s)).gear,s.gear);
  }
});
test('Distort waits for damage, including trap damage, and survives room changes',()=>{
  const s=deal('sorcerer',['C4','S2','S9','H2','C14','S13','C11'],3);
  play(s,'power');rejected(s,'power');
  assert.equal(V.forecast(s,0).blade,1);
  play(s,'blade',0);
  assert.deepEqual([s.hp,s.distort],[19,1]);
  play(s,'blade',1);
  assert.equal(s.distort,1);
  play(s,'drink',3);
  const t=roundTrip(s);
  play(t,'shield');play(t,'forge');
  play(t,'blade',2);
  assert.equal(t.distort,1);
  play(t,'fist',0);
  assert.equal(t.distort,0);
  const staff=deal('sorcerer',['S5','D10','C4','H2'],3);
  play(staff,'equip',1);
  assert.equal(V.strength(staff,'S5'),9);
  assert.equal(V.forecast(staff,0).blade,0);
});
test('Holy Light has one use independent of drinking. Divinity applies after the ruby and before storage',()=>{
  const s=deal('cleric',['H2','H10','C10','D9'],6);
  s.relics=['ruby'];
  rejected(s,'power');
  assert.equal(V.forecast(s,0).store,2);
  assert.equal(V.forecast(s,1).store,6);
  s.hp=1;
  play(s,'store',1);play(s,'sip');play(s,'power');
  assert.deepEqual([s.hp,s.took,s.uses,s.drank],[17,1,0,true]);
  const t=roundTrip(s);
  rejected(t,'power');
  assert.equal(t.hp,17);
  play(t,'fist',2);rejected(t,'power');
});
test('Experiment preserves gear, card IDs and traps and supports red ranks up to 14',()=>{
  const s=deal('artificer',['S14','D3','H2','C13'],3);
  for(const targets of [null,[0],[0,0],[-1,2],[2,4],[1,2,3]])rejected(s,'power',targets);
  play(s,'power',[0,1]);rejected(s,'power',[2,3]);
  assert.equal(s.took,0);
  assert.equal(s.trap,'S14');
  assert.equal(V.forecast(s,0).blade,3);
  assert.equal(V.forecast(s,1).equip,14);
  const u=V.retry(s);
  play(u,'power',[2,3]);
  assert.equal(V.potionValue(u,'H2'),13);
  assert.equal(V.rank(u,'C13'),2);
  const t=roundTrip(s);
  rejected(t,'power',[0,3]);
  play(t,'equip',1);
  assert.equal(t.weapon,'axe');assert.equal(t.sword,14);
  play(t,'blade',0);
  play(t,'blade',3);
  assert.equal(V.rank(t,t.room[2]),2);
  roundTrip(t);
  play(s,'flee');
  assert.ok(s.deck.includes('D3'));
  assert.equal(V.rank(roundTrip(s),'D3'),14);
  assert.equal(V.rank(V.retry(s),'D3'),3);
});
test('Firepower works once for each new weapon, including the starter. Reforge resets only the hammer bonus',()=>{
  const s=deal('artificer',['C3','D7','S4','C2','S3','C4','H8']);
  play(s,'blade',0);assert.equal(s.cap,14);
  play(s,'equip',1);assert.equal(s.weapon,'hammer');
  assert.equal(V.strength(s,'S4'),9);
  play(s,'blade',2);assert.equal(s.cap,14);
  assert.equal(V.strength(s,'C2'),4);
  play(s,'blade',3);assert.equal(s.cap,2);
  play(s,'forge');assert.equal(V.strength(s,'S3'),9);
  play(s,'blade',0);assert.equal(s.cap,3);
});
test('Guild Supplies starts its cooldown on summon, holds one reserve and preserves all four visible cards',()=>{
  const s=deal('assassin',['D5','C2','S8','H6']);
  const room=s.room.slice();
  play(s,'power','reserve');
  assert.equal(s.readyAt,6);assert.equal(s.sword,5);
  const t=roundTrip(s);
  rejected(t,'power','reserve');
  play(t,'supply');rejected(t,'supply');
  assert.deepEqual(t.room,room);
  assert.deepEqual([t.weapon,t.sword,t.cap,t.took,t.readyAt],['dagger',8,null,0,6]);
  play(t,'blade',1);assert.equal(t.cap,8);
  assert.equal(V.forecast(t,2).blade,3);
  play(t,'equip',0);
  assert.equal(V.limitAfter(t,'C2'),8);
  const direct=V.retry(t);
  play(direct,'power','equip');assert.equal(direct.sword,8);
  assert.equal(direct.reserve,false);
});
test('Every specialist keeps current powers in snapshots and resets them on retry',()=>{
  for(const hero of V.specialists){
    const s=deal(hero,['C7','D3','H9','S14']);
    const fresh=V.retry(s);
    s.hp=10;
    if(hero==='paladin')play(s,'smite',0);
    else play(s,'power',hero==='artificer'?[0,1]:hero==='assassin'?'reserve':undefined);
    const p=Saves.read({state:s,unlocked:[hero]});
    assert.ok(Saves.writeSlot(p,1));
    assert.ok(Saves.start(p,'arcade',hero,true));
    assert.deepEqual(p.state,fresh);
    assert.ok(Saves.loadSlot(p,1));
    assert.deepEqual(roundTrip(p.state),s);
  }
});
test('Malformed specialist powers cannot be restored',()=>{
  for(const [hero,fields] of [['cleric',{uses:3}],['assassin',{reserve:true}],['artificer',{uses:1,values:{C7:14}}],['sorcerer',{distort:3}],['paladin',{values:{C7:0}}]]){
    const s=deal(hero,['C7','D3','H9','S14']);
    assert.equal(V.valid({...s,...fields}),false);
  }
});

test('Experiment changes scoring and scroll returns while keeping the original deal intact',()=>{
  const s=deal('artificer',['C2','H10','S14','D4']);
  s.item='scroll';s.itemCycle=['scroll'];
  const scoring=V.retry(s);
  play(scoring,'power',[0,1]);
  play(s,'power',[2,3]);
  play(s,'scroll',3);
  assert.ok(s.deck.includes('D4'));
  assert.equal(V.rank(roundTrip(s),'D4'),14);
  play(scoring,'blade',0);
  assert.equal(scoring.score,100);
  const r=V.retry(s);
  assert.equal(V.rank(r,'C2'),2);
  assert.equal(V.rank(r,'D4'),4);
  assert.equal(r.uses,1);
});
test('A stored dagger holds its slot after cooldown. Equipping it permits a fresh summon',()=>{
  const s=deal('assassin',['S14','C10','H4','D6'],6);
  s.readyAt=6;s.reserve=true;
  rejected(s,'power','equip');
  play(s,'supply');play(s,'power','reserve');
  assert.equal(s.readyAt,11);
  assert.equal(s.reserve,true);
});

test('Smite clears any rank, including an ace, or discards a red card without applying its effect',()=>{
  const s=deal('paladin',['S14','H10','D10','C13'],3);
  s.hp=1;s.cap=2;
  for(let i=0;i<4;i++)assert.equal(V.forecast(s,i).smite,0);
  play(s,'smite',0);
  assert.deepEqual([s.hp,s.score,s.kills,s.cap,s.uses,s.trap],[1,140,1,2,1,null]);
  for(const i of [1,2]){
    const t=roundTrip(s);
    play(t,'smite',i);
    assert.deepEqual([t.hp,t.sword,t.cap,t.drank,t.kills,t.score,t.took,t.uses],[1,5,2,false,1,140,2,0]);
    rejected(t,'smite',3);
    assert.equal(V.retry(t).uses,2);
  }
});

test('Old saves keep their original abilities, offers and cooldowns on reload and retry',()=>{
  for(const hero of ['paladin','sorcerer','artificer','cleric']){
    const s=deal(hero,['C7','D3','H9','S14']);
    delete s.skillRules;delete s.offerRoll;
    if(hero==='paladin')delete s.uses;
    if(hero==='artificer')s.uses=3;
    if(hero==='cleric')s.uses=2;
    assert.deepEqual(V.retry(roundTrip(s)),s);
    assert.deepEqual(V.offered(s,5),['ring','ruby']);
    assert.deepEqual(V.offered(s,10),['charm','crown']);
    if(hero==='paladin'){
      rejected(s,'smite',3);rejected(s,'smite',1);
      play(s,'smite',0);assert.equal(s.readyAt,6);
    }
    if(hero==='sorcerer'){play(s,'power');assert.equal(s.distort,3)}
    if(hero==='artificer'){play(s,'power',[0,1]);play(s,'power',[2,3]);play(s,'power',[0,3])}
    if(hero==='cleric'){s.hp=1;play(s,'power');play(s,'power');assert.equal(s.hp,20)}
    roundTrip(s);
  }
});
