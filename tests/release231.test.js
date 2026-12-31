'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const V=require('../docs/engine.js');
const S=require('../docs/saves.js');
const P=require('../docs/preview.js');
const pixels=require('../docs/pixels.js');
const reload=p=>S.read(JSON.parse(JSON.stringify(p)));
function deal(cards,room=1,hero='knight'){
  const deck=cards.concat(V.fresh().initial.filter(c=>!cards.includes(c)));
  const s=V.fresh(false,deck,'arcade',null,()=>0);
  V.enlist(s,hero,()=>.999);
  V.begin(s);
  s.cleared=(room-1)*3;
  s.room=cards.concat(Array(4-cards.length).fill(null));
  s.deck=deck.slice(cards.length,44-s.cleared);
  assert.ok(V.valid(s));
  return s;
}
const final=()=>deal(['S8','H8'],15);
function win(p){
  assert.ok(V.move(p.state,'blade',0));
  assert.ok(V.move(p.state,'drink',1));
  assert.equal(p.state.status,'won');
  return S.finish(p);
}
test('Three snapshots and Resume credit a single result, even across reloads and descent',()=>{
  let p=S.read({state:final()});
  for(let i=0;i<3;i++)assert.ok(S.writeSlot(p,i));
  const id=p.id;
  assert.equal(win(p),'paladin');
  const expected=structuredClone(p.stats);
  assert.equal(expected.arcade.streak,1);
  for(let i=0;i<3;i++){
    assert.ok(S.descend(p));
    p=reload(p);
    assert.ok(S.loadSlot(p,i));
    assert.equal(p.id,id);
    p=reload(p);
    assert.equal(win(p),null);
    assert.ok(p.replay);
    assert.deepEqual(reload(p).stats,expected);
    assert.deepEqual(p.credited,[id]);
  }
  assert.ok(S.start(p,'arcade','knight',true));
  assert.notEqual(p.id,id);
  for(let i=0;i<3;i++)assert.ok(S.writeSlot(p,i,true));
  assert.deepEqual(p.credited,[]);
  p.state=final();
  win(p);
  assert.equal(p.stats.arcade.streak,2);
});
test('An Arcade loss followed by a snapshot win does not change records or unlock a class',()=>{
  let p=S.read({state:final()});
  S.writeSlot(p,0);
  p.state.hp=1;
  V.move(p.state,'fist',0);
  S.finish(p);
  assert.equal(p.stats.arcade.runs,1);
  assert.equal(p.stats.arcade.won,0);
  S.loadSlot(p,0);
  win(p);
  p=reload(p);
  assert.deepEqual(p.unlocked,[]);
  assert.equal(p.stats.arcade.won,0);
  assert.equal(p.stats.arcade.runs,1);
  assert.ok(S.canDescend(p.state));
});
test('A recorded pre-patch result protects slots, while abandoned IDs are removed',()=>{
  let p=S.read({state:final()});
  S.writeSlot(p,0);
  win(p);delete p.credited;
  p=reload(p);
  S.loadSlot(p,0);win(p);
  assert.equal(p.stats.arcade.runs,1);
  assert.deepEqual(reload({...p,credited:['stale',p.id,p.id,23]}).credited,[p.id]);
  const old=final();delete old.lap;delete old.endless;delete old.banked;delete old.embers;
  assert.ok(S.earlier(old)&&S.earlier(V.retry(old)));
  assert.ok(!S.earlier(V.fresh())&&!S.earlier(final()));
});
test('HP breakdown, forecast and actual hits agree across classes, weapons, ranks and effects',()=>{
  for(const hero of Object.keys(V.heroes)){
    const initial=deal(['C3','S13','C12','S14'],10,hero);
    for(const weapon of Object.keys(V.weapons))for(const blade of [false,true])for(const pick of [0,1,2]){
      const s=structuredClone(initial);
      Object.assign(s,{weapon,lap:1,endless:true,relics:Object.keys(V.relics),armed:true,
        ambush:hero==='rogue',guard:hero==='knight',blood:hero==='necromancer',took:pick,cleared:27+pick});
      if(hero==='sorcerer')s.distort=2;
      for(let i=0;i<4;i++){
        const copy=structuredClone(s),info=V.breakdown(s,i,blade),action=blade?'blade':'fist';
        assert.deepEqual(s,copy);
        assert.equal(info.loss,V.forecast(s,i)[action]);
        assert.equal(info.hp.reduce((v,[,n])=>v+n,0),info.loss);
        if(blade)assert.equal(Math.max(0,info.atk.reduce((v,[,n])=>v+n,0)),V.strength(s,s.room[i]));
        assert.ok(V.move(copy,action,i));
        assert.equal(copy.hp,Math.max(0,s.hp-info.loss));
      }
    }
  }
  const s=deal(['D3','C8','S5','H3'],3,'rogue');
  s.trap='C8';
  assert.match(P.combat(s,1),/Trap/);
  assert.deepEqual(V.breakdown(s,1,false).hp.at(-1),['Trap',1]);
  s.weapon='staff';
  assert.deepEqual(V.breakdown(s,1,true).hp.at(-1),['Staff disarms trap',0]);
});
test('A comparison shows only newly locked cards, tracks paid upgrades and resets Firepower on equip',()=>{
  const s=deal(['D3','C8','S5','S13'],7,'artificer');
  s.weapon='axe';s.sword=12;s.cap=11;s.firepower=false;s.item='crystal';s.itemCycle=['crystal'];
  assert.ok(V.move(s,'crystal'));
  assert.equal(reload({state:s}).state.upgrade,2);
  assert.deepEqual(V.outOfReach(s,2),['C8']);
  const original=structuredClone(s);
  const {next,delta,worse,rows}=P.compare(s,0);
  assert.deepEqual(s,original);
  assert.deepEqual([next.cap,next.firepower,next.upgrade,delta,worse],[null,true,undefined,-11,true]);
  assert.equal(rows.at(-1)[1],'Locked');
  assert.match(P.diamond(s,0),/Spent/);
  assert.ok(V.move(s,'equip',0));
  assert.deepEqual(V.outOfReach(s,2),[]);
  assert.equal(s.upgrade,undefined);
  assert.equal(s.firepower,true);
});
test('The last carry, Flee reasons and the next strike follow the actual hand',()=>{
  const s=deal(['D3','C8','S5','H3'],14);
  assert.equal(P.fleeReason(s),'');
  assert.equal(P.carry(s,0),'');
  V.move(s,'drink',3);
  assert.equal(P.fleeReason(s),'Pick taken');
  V.move(s,'equip',0);
  assert.match(P.carry(s,2),/8♣.*both/);
  V.move(s,'blade',2);
  assert.equal(P.fleeReason(s),'Final room');
  assert.equal(V.floor(s),15);
  assert.ok(s.room.includes('C8'));
  assert.equal(V.strike(s),0);
});
test('Corner glyphs use a consistent grid and the new Wraith has an independent silhouette',()=>{
  const {letters,faceRank,maps}=pixels;
  assert.equal(faceRank(10),'10');
  for(let i=11;i<=14;i++){
    assert.equal(letters[i].length,9);
    assert.ok(letters[i].every(r=>r.length===7));
    assert.match(faceRank(i),/0 0 7 9/);
  }
  assert.notEqual(maps.wraith,maps.devil);
});
