'use strict';
// Compare classes and older rules using the same shuffled decks and the same room planner.
// The planner can see only the cards in the current room. It favours health,
// useful weapons, strong carry cards and keeping a Reforge in reserve.
const V = require('../docs/engine.js');
const samples = Number(process.argv[2] ?? 1000);
if (!Number.isSafeInteger(samples) || samples < 1) throw Error('Expected a positive sample size');
const second=process.argv.includes('--batch=2');
const hpFirst=process.argv.includes('--hp-first');
let seed = second?293757:222638;
const random = () => (seed = (Math.imul(seed,1664525)+1013904223) >>> 0) / 4294967296;
const cards = V.fresh().initial.sort();
function shuffle() {
  const deck = cards.slice();
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i+1));
    [deck[i],deck[j]] = [deck[j],deck[i]];
  }
  return deck;
}

function weapon(strength,limit) {
  const cap = limit ?? 14;
  return strength === 0 ? 0 :
    strength * 1.15 - Math.max(0,13-cap) * .28 - Math.max(0,8-cap) * .53;
}

function carryValue(card,hp) {
  if (!card) return 0;
  if (card[0] === 'D') return 1 + V.val(card) * .44;
  if (card[0] === 'H') return Math.min(22-hp,V.val(card)) * .75;
  return -V.val(card) * .47;
}

function plan(state) {
  const final = V.floor(state) === 15;
  let best = null, grade = -Infinity;
  // Simulate legal moves on copies. Stop as soon as the current room ends.
  function search(s,left,moves) {
    if (!left) {
      const carry = s.room.find(Boolean);
      // In the HP-first comparison use the usual planner only to break ties.
      const score = s.hp + (hpFirst ? 0.01 : 1) * (final ? 0 : s.pocket * .85 + weapon(s.sword,s.cap) +
        carryValue(carry,s.hp) + (s.forged ? 0 : 6));
      if (score > grade) { grade = score; best = moves; }
      return;
    }
    function tryMove(action,i,forge=false) {
      const next = {...s, room:s.room.slice(), deck:[]};
      const steps = moves.slice();
      if (forge) {
        if (!V.move(next,'forge')) return;
        steps.push(['forge']);
      }
      if (!V.move(next,action,i) || !next.hp) return;
      steps.push([action,i]);
      search(next,left-1,steps);
    }
    // Drinking a pocket potion costs no pick. Consider it before the next pick.
    if (V.pocketHeal(s) > 0) {
      const next = {...s};
      V.move(next,'sip');
      search(next,left,[...moves,['sip']]);
    }
    s.room.forEach((card,i) => {
      if (!card) return;
      if (card[0] === 'H') {
        tryMove('drink',i);
        if (V.forecast(s,i).store) tryMove('store',i);
      }
      else if (card[0] === 'D') tryMove('equip',i);
      else {
        tryMove('fist',i);
        if (V.canHit(s,card)) tryMove('blade',i);
        else if (V.canForge(s)) tryMove('blade',i,true);
      }
    });
  }
  search(state,V.left(state),[]);
  const before = state.hp + state.pocket * .85 + weapon(state.sword,state.cap) + (state.forged ? 0 : 6);
  if (V.canFlee(state) && (hpFirst ? Math.round(grade)<state.hp-7 : grade<before-7)) return [['flee']];
  return best;
}

// Keep the card shuffle identical across versions and randomise items separately.
let itemSeed = second?5030:901;
const itemRandom = () => (itemSeed = (Math.imul(itemSeed,1664525)+1013904223) >>> 0) / 4294967296;
let previousArcade = null;
// Each class gets the same deck, item and diamond assignments per trial.
let gearSeed=second?4370:481;
const gearRandom=() => (gearSeed=(Math.imul(gearSeed,1664525)+1013904223)>>>0)/4294967296;
function play(s,policy) {
  let powers=0;
  while (V.active(s)) {
    if (s.item === 'shield' && !s.armed) V.move(s,'shield');
    if (s.item === 'crystal' && ((s.sword>=8 && (s.cap??14)>=10) || s.hp<=6 || V.floor(s)===15)) {
      V.move(s,'crystal');
    }
    if (s.hero && !V.powerHint(s) && (s.hero==='knight' || s.hero==='rogue' ||
        (s.hero==='alchemist' && (s.hp<=17 || V.floor(s)===15)) ||
        (s.hero==='mage' && s.room.some(c=>c&&V.monster(c)&&!V.canHit(s,c))) ||
        (s.hero==='necromancer' && s.hp>=6 && s.sword>=5 && (s.cap??14)>=9))) {
      if (!V.move(s,'power')) throw Error('Invalid class power');
      powers++;
    }
    const moves = plan(s);
    if (s.item === 'scroll' && s.deck.length) {
      const worst = s.room.reduce((idx,c,i) => {
        const cost = V.forecast(s,i);
        const prev = V.forecast(s,idx);
        return (cost?.blade??cost?.fist??0) > (prev?.blade??prev?.fist??0) ? i : idx;
      },-1);
      const threat = V.forecast(s,worst);
      if (worst>=0 && (!moves || ((threat.blade??threat.fist)>=10 && V.floor(s)<12))) {
        if (!V.move(s,'scroll',worst)) throw Error('Invalid swap');
        continue;
      }
    }
    if (!moves) break;
    for (const [action,i] of moves) {
      if (!V.move(s,action,i)) throw Error('Illegal action in plan');
    }
    if (s.status === 'camp') {
      const usual=s.hp <= 13 ? 'heal' : s.forged ? 'recharge' : s.hp < 20 ? 'heal' : 'upgrade';
      const choice=policy?.[V.floor(s)===5?0:1] ?? usual;
      if (!V.rest(s,choice)) throw Error('Invalid campfire choice');
    }
  }
  if (!V.valid(s)) throw Error('Invalid save');
  return {room:V.floor(s),won:s.status === 'won',powers};
}

// Force each legal pair of relics for a separate stress test.
const compare=process.argv.includes('relics');
const policies=compare?[['ring','charm'],['ring','crown'],['ruby','charm'],['ruby','crown']]:[null];
const results=(compare?[]:['classic','arcade']).concat(Object.keys(V.heroes)).flatMap(hero=>
  policies.map(policy=>({hero,policy,samples,earlyLosses:0,finalRooms:0,wins:0,powers:0})));
for (let i=0; i<samples; i++) {
  const deck = shuffle();
  previousArcade=V.fresh(false,deck,'arcade',previousArcade,itemRandom);
  const savedSeed=gearSeed;
  for (const row of results) {
    const s=row.hero==='classic'?V.fresh(false,deck,'classic'):V.retry(previousArcade);
    if (V.heroes[row.hero]) {
      gearSeed=savedSeed;
      if(!V.enlist(s,row.hero,gearRandom)) throw Error('Invalid class');
    }
    const run = play(s,row.policy);
    if (run.room <= 5 && !run.won) row.earlyLosses++;
    if (run.room === 15) row.finalRooms++;
    if (run.won) row.wins++;
    row.powers+=run.powers;
  }
}
console.table(results.map(row => ({...row,policy:row.policy?.join('+')??'standard',winRate:(100*row.wins/samples).toFixed(2)+'%'})));
