'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const V=require('../docs/engine.js');

const cards=V.fresh().initial.sort();
function deal(hero,hand,roll=0){
  const s=V.fresh(false,hand.concat(cards.filter(c=>!hand.includes(c))),'arcade',null,()=>roll);
  assert.ok(V.enlist(s,hero,()=>.999));
  assert.ok(V.valid(s));
  return s;
}
function reload(s){
  assert.ok(V.valid(s));
  const copy=V.restore(JSON.parse(JSON.stringify({state:s}))).state;
  assert.deepEqual(copy,s);
  return copy;
}
function play(s,action,c){
  assert.ok(V.move(s,action,s.room.indexOf(c)),action+' '+c);
  assert.ok(V.valid(s));
}
// A four-card room with a correctly sized deck and optional earlier loot.
function room(hero,num,hand,relics=[]){
  const s=deal(hero,hand);
  // Later rooms can have four monsters, even when the opening deal cannot.
  s.room=s.initial.slice(0,4);
  s.deck=s.initial.slice(4);
  s.cleared=(num-1)*3;
  s.deck.splice(s.deck.length-s.cleared,s.cleared);
  s.relics=relics;
  if(relics.includes('crest'))s.offerRoll&=~1;
  if(relics.includes('fang'))s.offerRoll&=~2;
  if(relics.includes('bell'))s.offerRoll&=~4;
  if(relics.includes('mask'))s.offerRoll&=~8;
  return reload(s);
}
function camp(num,hero='knight',relics=[]){
  const s=room(hero,num,['H7','H2','D4','C4','S13','D10','C7'],relics);
  play(s,'equip','D4');
  play(s,'blade','C4');
  play(s,'drink','H2');
  assert.equal(s.status,'camp');
  return reload(s);
}

test('The first class choice keeps the hand and item and cannot be bypassed or changed',()=>{
  const s=reload(V.restore(null).state);
  const {initial,item}=s;
  assert.ok(s.choosing);
  assert.equal(V.move(s,'equip',1),false);
  assert.equal(V.move(s,'flee'),false);
  assert.equal(V.enlist(s,'wizard'),false);
  assert.ok(V.enlist(s,'mage'));
  assert.equal(s.choosing,undefined);
  assert.deepEqual(s.room,['C4','D7','S9','H6']);
  assert.deepEqual(s.initial,initial);
  assert.equal(s.item,item);
  assert.equal(V.enlist(s,'knight'),false);
  assert.deepEqual([...new Set(s.gear)].sort(),Object.keys(V.weapons).sort());
  reload(s);
});

test('Classless v1.2 and Classic saves, including retries, continue with swords only',()=>{
  for(const mode of ['classic','arcade']){
    const s=V.fresh(true,null,mode);
    if(mode==='classic')assert.equal(V.enlist(s,'mage'),false);
    play(s,'equip','D7');
    assert.equal(V.enlist(s,'rogue'),false);
    for(const t of [reload(s),V.retry(s)]){
      assert.equal(t.hero,undefined);
      assert.equal(V.move(t,'power'),false);
      for(let i=2;i<=10;i++)assert.equal(V.weaponFor(t,'D'+i),'sword');
    }
  }
});

test('New heroes, Classic interludes, reloads and retries never disturb the three-item draw',()=>{
  let s,previous,seed=456;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<300;i++){
    s=V.fresh(false,null,'arcade',s,random);
    V.enlist(s,Object.keys(V.heroes)[i%5],random);
    assert.notEqual(previous,s.item);
    previous=s.item;
    if(i%3===2)assert.deepEqual(s.itemCycle.slice().sort(),['crystal','scroll','shield']);
    const t=reload(V.retry(s));
    assert.deepEqual(t,s);
    s=i%7===0?V.fresh(false,null,'classic',t,random):t;
  }
});

test('Bulwark absorbs first, leaves an unnecessary shield armed and reduces king damage',()=>{
  const s=deal('knight',['S4','S2','C13','D6']);
  play(s,'power');play(s,'shield');play(s,'blade','S4');
  assert.ok(s.guard&&s.armed);
  assert.deepEqual(V.forecast(s,1),{blade:0,fist:0});
  play(s,'fist','S2');
  assert.ok(!s.guard&&s.armed);
  assert.equal(V.forecast(s,2).fist,8);
  play(s,'fist','C13');
  assert.equal(s.hp,12);
  assert.equal(s.blocked,11);
  assert.equal(s.item,null);
});

test('Ambush halves only the next bare-handed hit. A trap adds one afterwards.',()=>{
  const s=room('rogue',3,['C11','C4','S5','D4']);
  s.trap='C11';
  play(s,'power');
  assert.deepEqual(V.forecast(s,0),{blade:7,fist:7});
  play(s,'blade','C4');
  assert.equal(reload(s).ambush,true);
  play(s,'fist','C11');
  assert.equal(s.hp,13);assert.equal(s.ambush,false);
  assert.equal(s.cap,4);assert.equal(s.trap,null);
  assert.equal(V.forecast(s,2).fist,5);
});

test('Phase raises the limit, keeps Reforge and only boosts spades of rank 10 or more',()=>{
  const s=deal('mage',['C6','S10','C10','S9']);
  assert.equal(V.move(s,'power'),false);
  assert.equal(V.strength(s,'S9'),5);
  play(s,'blade','C6');
  assert.equal(V.forecast(s,1).blade,null);
  play(s,'power');
  assert.equal(V.forecast(s,1).blade,4);
  assert.equal(V.forecast(s,2).blade,5);
  assert.equal(s.cap,10);assert.equal(s.took,1);
  assert.equal(V.move(s,'power'),false);
  assert.ok(V.canForge(s));
  play(s,'forge');
  assert.equal(s.cap,null);
});

test('Brew and a seven-point pocket are independent of the drink allowance',()=>{
  const s=deal('alchemist',['H10','H2','C10','C4']);
  assert.equal(V.move(s,'power'),false);
  play(s,'fist','C10');play(s,'drink','H2');play(s,'power');
  assert.equal(s.hp,15);assert.equal(s.took,2);
  assert.equal(s.drank,true);
  assert.deepEqual(V.forecast(s,0),{drink:0,store:7});
  play(s,'store','H10');
  assert.equal(reload(s).pocket,7);
  play(s,'sip');assert.equal(s.hp,20);
});

test('Blood pact refuses lethal casts, cannot stack and expires on weapon replacement',()=>{
  const s=deal('necromancer',['C4','S6','D9','H4'],.5);
  assert.equal(V.forecast(s,0).fist,3);
  assert.equal(V.forecast(s,1).fist,6);
  s.hp=3;assert.equal(V.move(s,'power'),false);
  s.hp=4;play(s,'power');play(s,'crystal');
  assert.equal(s.hp,1);assert.equal(V.base(s),10);
  assert.equal(V.move(s,'power'),false);
  play(s,'equip','D9');
  assert.equal(s.blood,false);assert.equal(V.base(s),9);
  assert.equal(s.readyAt,6);
  const t=room('necromancer',7,['C4','S6','D9','H4']);
  t.blood=true;t.readyAt=6;
  assert.equal(V.move(reload(t),'power'),false);
});

test('Cooldown advances on clearing rooms, never on fleeing, saving or resting twice',()=>{
  const s=room('knight',5,['H7','H2','D4','C4','S13','D10','C7']);
  play(s,'power');play(s,'flee');
  assert.equal(V.cooldown(reload(s)),5);
  const t=camp(5);
  t.readyAt=6;
  assert.equal(V.move(t,'power'),false);
  assert.ok(V.rest(t,'ring'));
  assert.equal(V.rest(t,'ruby'),false);
  assert.equal(V.cooldown(t),0);
  play(t,'power');
  assert.equal(t.readyAt,11);
  assert.equal(V.move(t,'power'),false);
  const final=room('knight',14,['C4','C6','S10','S5']);
  play(final,'power');play(final,'fist','S5');
  assert.match(V.powerHint(final),/Spent/);
});

test('Each diamond has a stable type. Axe, hammer, dagger and staff use different rules',()=>{
  const s=deal('alchemist',['D4','C10','C11','C2']);
  play(s,'equip','D4');
  assert.equal(s.weapon,'axe');
  assert.equal(V.forecast(s,1).blade,8);
  assert.equal(V.forecast(s,2).blade,5);
  const h=deal('knight',['D8','C10','C9','C2']);
  play(h,'equip','D8');
  assert.equal(V.forecast(h,1).blade,0);
  play(h,'blade','C10');
  assert.equal(V.forecast(h,2).blade,4);
  play(h,'forge');assert.equal(V.forecast(h,2).blade,0);
  const d=deal('alchemist',['D6','S2','C7','C8']);
  play(d,'equip','D6');
  assert.equal(V.forecast(d,3).blade,5);
  play(d,'blade','S2');
  assert.equal(d.cap,7);
  assert.ok(V.canHit(d,'C7'));assert.equal(V.canHit(d,'C8'),false);
  const t=room('alchemist',3,['D10','C9','S2','H7']);
  t.trap='C9';play(t,'equip','D10');
  assert.deepEqual(V.forecast(t,1),{blade:1,fist:12});
  play(t,'blade','C9');assert.equal(t.hp,19);
  assert.equal(t.blocked,11);
});

test('Campfires offer distinct relics with permanent benefits and optional costs',()=>{
  const s=camp(5,'alchemist');
  assert.equal(V.rest(s,'crown'),false);
  const t=structuredClone(s);
  assert.ok(V.rest(t,'ring'));
  assert.equal(V.strength(t,'C5'),4);
  assert.equal(V.strength(t,'S5'),3);
  s.pocket=7;s.hp=7;
  assert.ok(V.rest(s,'ruby'));
  assert.equal(V.base(s),7);
  assert.equal(V.forecast(s,0).drink,4);
  play(s,'sip');assert.equal(s.hp,14);
  assert.equal(V.forecast(s,0).store,4);
  const u=room('alchemist',6,['H2','D7','S9','C4'],['ruby']);
  play(u,'store','H2');assert.equal(reload(u).pocket,1);
  const v=camp(10,'necromancer',['ruby']);
  assert.equal(V.rest(v,'ring'),false);
  const w=structuredClone(v);
  assert.ok(V.rest(w,'charm'));
  assert.equal(V.forecast(w,3).fist,5);
  assert.ok(V.rest(v,'crown'));
  assert.equal(v.cap,11);assert.equal(V.base(v),6);
  play(v,'blade','C7');assert.equal(v.cap,11);
  play(v,'equip','D10');assert.equal(V.base(v),12);
  assert.deepEqual(reload(v).relics,['ruby','crown']);
  const retry=V.retry(v);
  assert.deepEqual(retry.gear,v.gear);
  assert.deepEqual(retry.relics,[]);
  assert.equal(retry.readyAt,1);
  assert.equal(retry.hero,v.hero);assert.equal(retry.item,v.item);
});

test('Invalid class, gear, ability and relic saves cannot enable extra benefits',()=>{
  const s=deal('knight',['C4','C6','S4','S8']);
  for(const bad of [{hero:'ghost'},{hero:'constructor'},{weapon:'wand'},{gear:Array(9).fill('axe')},
    {readyAt:7},{blood:true},{guard:true},{ambush:true},{hero:undefined},{relics:['ring']},{relics:'ruby'}]){
    assert.equal(V.valid({...s,...bad}),false);
  }
  const t=room('mage',11,['C4','C6','S4','S8'],['ring','charm']);
  for(const relics of [['ring','ruby'],['crown','charm'],['ruby','ruby'],['crown','ring'],['orb']]){
    assert.equal(V.valid({...t,relics}),false);
  }
});

test('All classes, weapons and relic pairings match both HP previews on trapped monsters',()=>{
  let moves=0;
  for(const hero of Object.keys(V.heroes))for(const weapon of Object.keys(V.weapons)){
    for(const first of ['ring','ruby','crest','fang'])for(const second of ['charm','crown','bell','mask']){
      const s=room(hero,12,['C2','S10','C13','S14'],[first,second]);
      s.weapon=weapon;s.hp=15;
      if(hero==='mage')s.cap=11;
      if(hero==='assassin')assert.ok(V.move(s,'power','reserve'));
      else if(!['paladin','artificer'].includes(hero))play(s,'power');
      play(s,'shield');
      for(let i=0;i<4;i++)for(const action of ['fist','blade']){
        s.trap=s.room[i];
        const t=reload(s);
        const loss=V.forecast(t,i)[action];
        assert.equal(V.move(t,action,i),loss!==null);
        if(loss===null)continue;
        assert.equal(t.hp,Math.max(0,s.hp-loss));
        assert.equal(t.blocked,V.val(s.room[i])+3-loss);
        assert.equal(t.trap,null);
        assert.ok(V.valid(t));
        moves++;
      }
    }
  }
  assert.ok(moves>=6000);
});
