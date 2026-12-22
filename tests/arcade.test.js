const test = require('node:test');
const assert = require('node:assert/strict');
const game = require('../docs/engine.js');

function deal(...cards) {
  const remaining = game.fresh().initial.filter(c => !cards.includes(c));
  return game.fresh(false, cards.concat(remaining), 'arcade');
}

// A reachable path using only legal moves, with both campfires and a carried potion.
function reachCamp() {
  const s = deal(
    'S10','C4','C6','H2', 'C9','S5','C5', 'S8','S4','C3',
    'H6','C2','D9', 'S7','S6','S3', 'C11','S2','D8'
  );
  function take(action,card) {
    assert.ok(game.move(s,action,s.room.indexOf(card)),card+' / '+action);
  }
  take('blade','S10');take('blade','C6');take('blade','C4');
  take('forge');take('blade','C9');take('blade','S5');take('blade','C5');
  take('drink','H2');take('blade','S4');take('blade','C3');
  take('blade','C2');take('equip','D9');take('blade','S8');
  take('blade','S7');take('blade','S6');take('blade','S3');
  return s;
}

test('New players get Arcade. Legacy players keep their Classic run and records.',()=>{
  const fresh = game.restore(null);
  assert.equal(fresh.state.mode,'arcade');
  assert.equal(fresh.state.sword,5);
  assert.equal(fresh.state.initial.length,44);
  assert.equal(fresh.state.score,0);
  const state=game.fresh(true);
  game.move(state,'equip',1);
  const stats={won:1,runs:4,best:7};
  const old={...state};delete old.mode;
  const saved=game.restore({state:old,stats,sound:true});
  assert.deepEqual(saved.state,state);
  assert.deepEqual(saved.stats.classic,{...game.blankRecord(),...stats,deepest:15});
  assert.deepEqual(saved.stats.arcade,game.blankRecord());
  assert.equal(saved.sound,true);
  assert.deepEqual(game.restore(saved),saved);
});

test('Arcade keeps earned points on defeat. No points for a fatal hit or unfinished room.',()=>{
  const s=deal('C4','C9','S14','D7');
  assert.ok(game.move(s,'blade',0));
  assert.equal(s.score,40);
  assert.equal(game.canHit(s,'C9'),false);
  assert.equal(game.canHit(s,'S4'),true);
  assert.ok(game.move(s,'fist',1));
  assert.ok(game.move(s,'fist',2));
  assert.equal(s.score,130);
  assert.equal(s.status,'lost');
  assert.equal(game.floor(s),1);
  assert.ok(game.valid(s));
});

test('A potion stays depleted until the room changes and Reforge updates eligibility',()=>{
  const s=deal('C5','H5','H9','S10');
  game.move(s,'blade',0);
  assert.equal(game.canHit(s,'S10'),false);
  game.move(s,'forge');
  assert.equal(game.canHit(s,'S10'),true);
  game.move(s,'drink',1);
  assert.equal(game.forecast(s,2).drink,0);
  game.move(s,'blade',3);
  assert.equal(game.forecast(s,2).drink,5);
  assert.equal(s.score,200);
});

test('Only one reward, before new cards. Save, reload, recharge and sharpen preserve the limit.',()=>{
  const s=reachCamp();
  assert.equal(s.status,'camp');
  assert.equal(game.floor(s),5);
  assert.equal(s.cleared,15);
  assert.equal(s.deck.length,28);
  assert.ok(game.valid(s));
  assert.deepEqual(game.restore({state:s}).state,s);
  const old=structuredClone(s);
  for(const move of ['flee','forge','drink','fist','equip'])assert.equal(game.move(s,move,0),false);
  assert.equal(game.rest(s,'invalid'),false);
  assert.deepEqual(s,old);
  for(const choice of ['heal','recharge','upgrade']){
    const run=structuredClone(s);
    assert.ok(game.rest(run,choice));
    assert.equal(game.floor(run),6);
    assert.equal(game.active(run),true);
    assert.equal(game.rest(run,'upgrade'),false);
    assert.equal(run.room[s.room.indexOf('H6')],'H6');
    assert.equal(run.deck.length,25);
    assert.equal(run.hp,s.hp+(choice==='heal'?5:0));
    assert.equal(run.forged,choice!=='recharge');
    assert.equal(run.cap,s.cap);
    assert.equal(run.sword,choice==='upgrade'?10:9);
    assert.ok(game.valid(run));
    assert.ok(game.move(run,'equip',run.room.indexOf('D8')));
    assert.equal(run.sword,8);
    assert.equal(run.cap,null);
  }
});

test('Full health and an unused charge cannot waste a reward',()=>{
  const s=reachCamp();
  s.hp=20;s.forged=false;
  assert.equal(game.rest(s,'heal'),false);
  assert.equal(game.rest(s,'recharge'),false);
  s.hp=19;
  assert.ok(game.rest(s,'heal'));
  assert.equal(s.hp,20);
});

test('The final room awards points once, including the escape bonus',()=>{
  const s=deal('C3','H7');
  Object.assign(s,{deck:[],room:['C3','H7',null,null],cleared:42,score:2750,hp:18});
  assert.ok(game.move(s,'blade',0));
  assert.ok(game.move(s,'drink',1));
  assert.equal(s.status,'won');
  assert.equal(s.bonus,200);
  assert.equal(s.score,3030);
  assert.equal(game.move(s,'drink',1),false);
  assert.ok(game.valid(s));
  const retry=game.fresh(false,s.initial,s.mode);
  assert.deepEqual(retry.initial,s.initial);
  assert.equal(retry.score,0);
  assert.equal(retry.sword,5);
});

test('1,000 shuffled Arcade games respect score, card counts, saves and both campfires',()=>{
  let seed=8235, wins=0, losses=0;
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const base=game.fresh().initial.sort();
  for(let trial=0;trial<1000;trial++){
    const deck=base.slice();
    for(let i=43;i>0;i--){
      const j=Math.floor(random()*(i+1));
      [deck[i],deck[j]]=[deck[j],deck[i]];
    }
    const s=game.fresh(false,deck,'arcade');
    const visited=[];
    let expected=0,moves=0;
    while(s.status==='camp'||game.active(s)){
      assert.ok(++moves<=65);
      assert.ok(game.valid(s));
      if(s.status==='camp'){
        visited.push(game.floor(s));
        assert.ok(game.rest(s,s.hp<=14?'heal':s.forged?'recharge':'upgrade'));
        continue;
      }
      const choices=[];
      s.room.forEach((card,i)=>{
        if(!card)return;
        const f=game.forecast(s,i),n=game.val(card);
        if('equip' in f)choices.push([s.cap!==null&&s.cap<7?n+12:n-s.sword+7,'equip',i]);
        if('drink' in f)choices.push([f.drink===n?26:f.drink?10:-5,'drink',i]);
        if('fist' in f)choices.push([n>=s.hp?-40:8-n,'fist',i]);
        if(f.blade!=null)choices.push([f.blade>=s.hp?-30:n+10-f.blade/2,'blade',i]);
      });
      const [weight,action,i]=choices.sort((a,b)=>b[0]-a[0])[0];
      if(weight<=6&&game.canFlee(s)){assert.ok(game.move(s,'flee'));continue}
      if(weight<3&&game.canForge(s)){assert.ok(game.move(s,'forge'));continue}
      const card=s.room[i];
      assert.ok(game.move(s,action,i));
      if(s.hp&&game.monster(card))expected+=game.val(card)*10;
      if(s.hp&&(s.cleared%3===0||s.cleared===44))expected+=50;
      if(s.status==='won')expected+=10*s.hp;
      assert.equal(s.score,expected);
    }
    assert.ok(game.valid(s));
    assert.deepEqual(game.restore({state:s}).state,s);
    if(s.status==='won'){wins++;assert.deepEqual(visited,[5,10]);assert.equal(s.cleared,44)}
    else {losses++;assert.equal(s.hp,0)}
  }
  assert.ok(wins>0&&losses>0);
});
