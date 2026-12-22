'use strict';
const Vault = (() => {
  const maxHP = 20;
  const val = card => Number(card.slice(1));
  const monster = card => card[0] === 'S' || card[0] === 'C';
  const all = ['S','C','H','D'].flatMap(s => Array.from({length:monster(s)?13:9},(_,i)=>s+(i+2)));
  function fresh(first = false, repeat = null){
    let deck;
    if (repeat) deck = repeat.slice();
    else {
      const starter = first ? ['C4','D7','S9','H6'] : [];
      deck = all.filter(c=>!starter.includes(c));
      for(let i=deck.length-1;i>0;i--){
        const j = Math.floor(Math.random()*(i+1));
        [deck[i],deck[j]]=[deck[j],deck[i]];
      }
      deck.unshift(...starter);
    }
    const initial = deck.slice();
    return {initial, room:deck.splice(0,4), deck, hp:maxHP, sword:0, cap:null, forged:false,
      drank:false, skipped:false, cleared:0, took:0, fled:0, status:'active', score:null, bonus:0, last:null};
  }
  const active = s => s.status === 'active';
  const canFlee = s => active(s) && !s.skipped && !s.took && s.deck.length>0;
  const canForge = s => active(s) && !s.forged && !!s.sword && s.cap!==null && s.cap<14;
  const left = s => Math.min(3-s.took,44-s.cleared);
  const floor = s => Math.min(15,1+Math.floor((s.cleared-s.took)/3));
  function forecast(s, i){
    const c = s.room[i];
    if(!c||!active(s))return null;
    const n = val(c);
    if(c[0]==='D')return {equip:n};
    if(c[0]==='H')return {drink:s.drank?0:Math.min(maxHP-s.hp,n)};
    const able = s.sword && (s.cap===null || n<=s.cap);
    return {fist:n,blade:able?Math.max(0,n-s.sword):null};
  }
  function move(s, action, i){
    if(!active(s))return false;
    if(action==='flee'){
      if(!canFlee(s))return false;
      s.deck.push(...s.room);
      s.room=s.deck.splice(0,4);s.skipped=true;s.fled++;
      return true;
    }
    if(action==='forge'){
      if(!canForge(s))return false;
      s.cap=null;s.forged=true;return true;
    }
    const cost=forecast(s,i);
    if(!cost || !Object.hasOwn(cost,action) || cost[action]===null)return false;
    const c=s.room[i], n=val(c);
    if(action==='equip'){s.sword=n;s.cap=null}
    if(action==='drink'){s.hp+=cost.drink;s.drank=true}
    if(action==='fist'||action==='blade'){
      s.hp=Math.max(0,s.hp-cost[action]);
      if(action==='blade')s.cap=n;
    }
    s.room[i]=null;s.cleared++;s.took++;s.last=c;
    if(!s.hp){
      s.status='lost';
      s.score=-[...s.deck,...s.room].reduce((a,x)=>a+(x && monster(x)?val(x):0),0);
    } else if(s.cleared===44){
      s.status='won';
      s.bonus=s.hp===maxHP && c[0]==='H'?n:0;s.score=s.hp+s.bonus;
    } else if(s.took===3){
      // The survivor stays in its original position. Only the empty slots refill.
      for(let j=0;j<4 && s.deck.length;j++)if(!s.room[j])s.room[j]=s.deck.shift();
      s.drank=false;s.skipped=false;s.took=0;
    }
    return true;
  }
  function valid(s){
    if(!s || !['won','lost','active'].includes(s.status)||!Array.isArray(s.initial)||!Array.isArray(s.room)||!Array.isArray(s.deck))return false;
    const rem=s.deck.concat(s.room.filter(Boolean));
    return s.initial.length===44 && new Set(s.initial).size===44 && s.initial.every(c=>all.includes(c)) &&
      s.room.length===4 && rem.length+s.cleared===44 && rem.every(c=>all.includes(c)) &&
      new Set(rem).size===rem.length && s.hp>=0 && s.hp<=20 && (!active(s)||s.hp>0 && s.took<=2 && left(s)>0);
  }
  return {fresh,val,monster,active,canFlee,canForge,left,floor,forecast,move,valid};
})();
if(typeof module!=='undefined')module.exports=Vault;
