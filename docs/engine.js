'use strict';
const Vault = (() => {
  const maxHP = 20;
  const modes = ['classic','arcade'];
  const val = card => Number(card.slice(1));
  const monster = card => card[0] === 'S' || card[0] === 'C';
  const all = ['S','C','H','D'].flatMap(s => Array.from({length:monster(s)?13:9},(_,i)=>s+(i+2)));
  const arcade = s => s.mode === 'arcade';
  const active = s => s.status === 'active';
  const canFlee = s => active(s) && !s.skipped && !s.took && s.deck.length>0;
  const canForge = s => active(s) && !s.forged && !!s.sword && s.cap!==null && s.cap<14;
  const left = s => Math.min(3-s.took,44-s.cleared);
  const floor = s => Math.min(15,1+Math.floor((s.cleared-s.took)/3));
  const canHit = (s,card) => !!s.sword && monster(card) && (s.cap===null || val(card)<=s.cap);

  function fresh(first = false, repeat = null, mode = 'classic'){
    if(!modes.includes(mode)) throw new Error('Unknown mode');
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
    return {mode,initial,room:deck.splice(0,4),deck,hp:maxHP,sword:mode==='arcade'?5:0,
      cap:null,forged:false,drank:false,skipped:false,cleared:0,took:0,fled:0,
      status:'active',score:mode==='arcade'?0:null,bonus:0,last:null};
  }
  function forecast(s,i){
    const c=s.room[i];
    if(!c||!active(s))return null;
    const n=val(c);
    if(c[0]==='D')return {equip:n};
    if(c[0]==='H')return {drink:s.drank?0:Math.min(maxHP-s.hp,n)};
    return {fist:n,blade:canHit(s,c)?Math.max(0,n-s.sword):null};
  }
  function advance(s){
    // The survivor stays in its original position. Only empty slots refill.
    for(let i=0;i<4 && s.deck.length;i++)if(!s.room[i])s.room[i]=s.deck.shift();
    s.drank=false;s.skipped=false;s.took=0;s.status='active';
  }
  function rewards(s){
    if(!arcade(s)||s.status!=='camp')return null;
    return {heal:Math.min(5,maxHP-s.hp),recharge:s.forged,upgrade:s.sword+1};
  }
  function rest(s,choice){
    const options=rewards(s);
    if(!options||!Object.hasOwn(options,choice)||!options[choice])return false;
    if(choice==='heal')s.hp+=options.heal;
    if(choice==='recharge')s.forged=false;
    if(choice==='upgrade')s.sword=options.upgrade;
    advance(s);
    return true;
  }
  function move(s,action,i){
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
      if(!arcade(s))s.score=-[...s.deck,...s.room].reduce((a,x)=>a+(x && monster(x)?val(x):0),0);
      return true;
    }
    if(arcade(s)){
      if(monster(c))s.score+=10*n;
      if(s.took===3||s.cleared===44)s.score+=50;
    }
    if(s.cleared===44){
      s.status='won';
      if(arcade(s)){s.bonus=10*s.hp;s.score+=s.bonus}
      else {s.bonus=s.hp===maxHP && c[0]==='H'?n:0;s.score=s.hp+s.bonus}
    }else if(s.took===3){
      // Pause before dealing. Saving now cannot reveal the next hand or award twice.
      if(arcade(s)&&[5,10].includes(floor(s)))s.status='camp';
      else advance(s);
    }
    return true;
  }

  const integer=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
  function valid(s){
    if(!s||!modes.includes(s.mode)||!Array.isArray(s.initial)||!Array.isArray(s.room)||!Array.isArray(s.deck))return false;
    if(s.initial.length!==44||new Set(s.initial).size!==44||!s.initial.every(c=>all.includes(c)))return false;
    const rem=s.deck.concat(s.room.filter(c=>c!==null));
    if(s.room.length!==4||rem.length+s.cleared!==44||!rem.every(c=>all.includes(c))||new Set(rem).size!==rem.length)return false;
    if(!integer(s.hp,0,20)||!integer(s.cleared,0,44)||!integer(s.took,0,3)||s.took>s.cleared||
       (s.cleared-s.took)%3!==0||s.room.filter(Boolean).length!==Math.min(4,44-s.cleared+s.took)-s.took)return false;
    if(!(s.sword===0&&!arcade(s))&&!integer(s.sword,2,arcade(s)?12:10))return false;
    if(s.cap!==null&&(!s.sword||!integer(s.cap,2,14)))return false;
    if(![s.drank,s.forged,s.skipped].every(v=>typeof v==='boolean')||!integer(s.fled,0,14)||!integer(s.bonus,0,200))return false;
    if(arcade(s)?!integer(s.score,0,3030):s.score!==null&&!integer(s.score,-208,30))return false;
    if(s.status==='camp')return arcade(s)&&s.hp>0&&s.took===3&&[15,30].includes(s.cleared);
    if(s.status==='lost')return s.hp===0&&s.score!==null;
    if(s.status==='won')return s.hp>0&&s.cleared===44&&s.score!==null;
    return active(s)&&s.hp>0&&s.took<=2&&left(s)>0;
  }
  function emptyRecords(){return {classic:{won:0,runs:0,best:null},arcade:{won:0,runs:0,best:null}}}
  function restore(file){
    const stats=emptyRecords();
    // Version 1.0 had a single run and a single set of records, all Classic.
    for(const mode of modes){
      const r=file?.stats?.[mode]??(mode==='classic'?file?.stats:null);
      if(r&&integer(r.runs,0,1e9)&&integer(r.won,0,r.runs)&&(r.best===null||integer(r.best,-208,3030)))
        stats[mode]={runs:r.runs,won:r.won,best:r.best};
    }
    const state={mode:'classic',...file?.state};
    return {state:valid(state)?state:fresh(true,null,'arcade'),stats,sound:file?.sound===true};
  }
  return {fresh,arcade,val,monster,active,canFlee,canForge,canHit,left,floor,forecast,move,rewards,rest,valid,restore};
})();
if(typeof module!=='undefined')module.exports=Vault;
