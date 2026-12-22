'use strict';
// Compare both modes using the same shuffled decks and the same room planner.
// The planner can see only the cards in the current room. It favours health,
// useful weapons, strong carry cards and keeping a Reforge in reserve.
const V = require('../docs/engine.js');
const samples = Number(process.argv[2] ?? 5000);
if (!Number.isSafeInteger(samples) || samples < 1) throw Error('Expected a positive sample size');
let seed = 222638;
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
      const score = s.hp + (final ? 0 : s.pocket * .85 + weapon(s.sword,s.cap) +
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
  if (V.canFlee(state) && grade < before - 7) return [['flee']];
  return best;
}

// Keep the card shuffle identical across versions and randomise items separately.
let itemSeed = 901;
const itemRandom = () => (itemSeed = (Math.imul(itemSeed,1664525)+1013904223) >>> 0) / 4294967296;
let previousArcade = null;
function play(deck,mode) {
  const s = V.fresh(false,deck,mode,mode==='arcade'?previousArcade:null,itemRandom);
  if (mode==='arcade') previousArcade = s;
  while (V.active(s)) {
    // Fixed policies for the three tools. Never inspect the next draw.
    if (s.item === 'shield' && !s.armed) V.move(s,'shield');
    if (s.item === 'crystal' && ((s.sword>=8 && (s.cap??14)>=10) || s.hp<=6 || V.floor(s)===15)) {
      V.move(s,'crystal');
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
        if (!V.move(s,'scroll',worst)) throw Error('Invalid scroll');
        continue;
      }
    }
    if (!moves) break; // No surviving path through the visible cards.
    for (const [action,i] of moves) {
      if (!V.move(s,action,i)) throw Error('Illegal action in plan');
    }
    if (s.status === 'camp') {
      const choice = s.hp <= 13 ? 'heal' : s.forged ? 'recharge' : s.hp < 20 ? 'heal' : 'upgrade';
      if (!V.rest(s,choice)) throw Error('Invalid campfire choice');
    }
  }
  return {room:V.floor(s),won:s.status === 'won'};
}

const results = ['classic','arcade'].map(mode => ({mode, samples, earlyLosses:0, finalRooms:0, wins:0}));
for (let i=0; i<samples; i++) {
  const deck = shuffle();
  for (const row of results) {
    const run = play(deck,row.mode);
    if (run.room <= 5 && !run.won) row.earlyLosses++;
    if (run.room === 15) row.finalRooms++;
    if (run.won) row.wins++;
  }
}
console.table(results.map(row => ({...row,winRate:(100*row.wins/samples).toFixed(2)+'%'})));
