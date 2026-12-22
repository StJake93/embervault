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

  const items = ['shield','crystal','scroll'];
  const traps = [3,6,9,12,14];
  const trapDamage = 3, shieldBlock = 4, pocketMax = 5;
  const trapped = (s,i) => !!s.trap && s.room[i]===s.trap;
  const pocketHeal = s => active(s)&&arcade(s)&&!s.drank ? Math.min(maxHP-s.hp,s.pocket) : 0;
  // Remember this cycle's draws, including the current item after it is spent.
  // At the boundary, exclude the last draw for the first pick of the next cycle.
  function drawItem(cycle,random){
    const seen=cycle.length===items.length?[]:cycle;
    const pool=items.filter(item=>!seen.includes(item)&&item!==cycle.at(-1));
    return [...seen,pool[Math.floor(random()*pool.length)]];
  }
  function supplies(mode,itemCycle){
    const item=mode==='arcade'?itemCycle.at(-1):null;
    return {itemCycle,item,armed:false,pocket:0,trap:null,kills:0,blocked:0,recorded:false};
  }
  function start(cards,mode,cycle){
    const deck=cards.slice();
    return {mode,initial:cards.slice(),...supplies(mode,cycle.slice()),room:deck.splice(0,4),deck,hp:maxHP,sword:mode==='arcade'?5:0,
      cap:null,forged:false,drank:false,skipped:false,cleared:0,took:0,fled:0,
      status:'active',score:mode==='arcade'?0:null,bonus:0,last:null};
  }
  function retry(s){
    return start(s.initial,s.mode,s.itemCycle);
  }
  function fresh(first=false,ordered=null,mode='classic',previous=null,random=Math.random){
    if(!modes.includes(mode))throw new Error('Unknown mode');
    const cycle=previous?.itemCycle??[];
    const next=mode==='arcade'?drawItem(cycle,random):cycle;
    if(ordered)return start(ordered,mode,next);
    const starter=first?['C4','D7','S9','H6']:[];
    const deck=all.filter(c=>!starter.includes(c));
    for(let i=deck.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));
      [deck[i],deck[j]]=[deck[j],deck[i]];
    }
    return start(starter.concat(deck),mode,next);
  }
  function forecast(s,i){
    const c=s.room[i];
    if(!c||!active(s))return null;
    const n=val(c);
    if(c[0]==='D')return {equip:n};
    if(c[0]==='H'){
      const cost={drink:s.drank?0:Math.min(maxHP-s.hp,n)};
      if(arcade(s)&&!s.pocket&&s.cleared<43)cost.store=Math.min(pocketMax,n);
      return cost;
    }
    const trap=trapped(s,i)?trapDamage:0;
    const hit=damage=>Math.max(0,damage+trap-(s.armed?shieldBlock:0));
    return {fist:hit(n),blade:canHit(s,c)?hit(Math.max(0,n-s.sword)):null};
  }
  function advance(s){
    // The survivor stays in its original position. Only empty slots refill.
    for(let i=0;i<4 && s.deck.length;i++)if(!s.room[i])s.room[i]=s.deck.shift();
    s.drank=false;s.skipped=false;s.took=0;s.status='active';
    // Traps belong to the room. A carried card loses its old trap.
    s.trap=arcade(s)&&traps.includes(floor(s)) ? s.room.find(c=>c&&monster(c))||null : null;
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
      s.room=s.deck.splice(0,4);s.skipped=true;s.fled++;s.trap=null;
      return true;
    }
    if(action==='forge'){
      if(!canForge(s))return false;
      s.cap=null;s.forged=true;return true;
    }
    if(action==='sip'){
      const amount=pocketHeal(s);
      if(!amount)return false;
      s.hp+=amount;s.pocket=0;s.drank=true;
      return true;
    }
    if(action==='shield' && s.item==='shield'){
      s.armed=!s.armed;
      return true;
    }
    if(action==='crystal' && s.item==='crystal'){
      s.sword+=2;s.item=null;
      return true;
    }
    if(action==='scroll' && s.item==='scroll'){
      if(!Number.isInteger(i)||!s.room[i]||!s.deck.length)return false;
      if(trapped(s,i))s.trap=null;
      s.deck.push(s.room[i]);s.room[i]=s.deck.shift();s.item=null;
      return true;
    }
    if(!Number.isInteger(i))return false;
    const cost=forecast(s,i);
    if(!cost || !Object.hasOwn(cost,action) || cost[action]===null)return false;
    const c=s.room[i], n=val(c);
    if(action==='equip'){s.sword=n;s.cap=null}
    if(action==='store')s.pocket=cost.store;
    if(action==='drink'){s.hp+=cost.drink;s.drank=true}
    if(action==='fist'||action==='blade'){
      const raw=n+(trapped(s,i)?trapDamage:0);
      const incoming=raw-(action==='blade'?Math.min(s.sword,n):0);
      s.blocked+=raw-cost[action];
      if(s.armed&&incoming>0){s.armed=false;s.item=null}
      if(trapped(s,i))s.trap=null;
      s.hp=Math.max(0,s.hp-cost[action]);
      if(s.hp)s.kills++;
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
    if(!integer(s.kills,0,26)||!integer(s.blocked,0,208+traps.length*trapDamage)||
       ![s.recorded,s.armed].every(v=>typeof v==='boolean'))return false;
    if(s.recorded&&!['won','lost'].includes(s.status))return false;
    const cycle=s.itemCycle;
    if(!Array.isArray(cycle)||cycle.length>items.length||new Set(cycle).size!==cycle.length||
       !cycle.every(item=>items.includes(item))||(arcade(s)&&!cycle.length))return false;
    if((s.item!==null&&s.item!==cycle.at(-1))||(s.armed&&s.item!=='shield'))return false;
    if(s.pocket!==0&&!integer(s.pocket,2,pocketMax))return false;
    if(s.trap!==null&&(!traps.includes(floor(s))||s.skipped||!s.room.includes(s.trap)||!monster(s.trap)))return false;
    if(!arcade(s)&&(s.item||s.pocket||s.trap))return false;
    if(!(s.sword===0&&!arcade(s))&&!integer(s.sword,2,arcade(s)?14:10))return false;
    if(s.cap!==null&&(!s.sword||!integer(s.cap,2,14)))return false;
    if(![s.drank,s.forged,s.skipped].every(v=>typeof v==='boolean')||!integer(s.fled,0,14)||!integer(s.bonus,0,200))return false;
    if(arcade(s)?!integer(s.score,0,3030):s.score!==null&&!integer(s.score,-208,30))return false;
    if(s.status==='camp')return arcade(s)&&s.hp>0&&s.took===3&&[15,30].includes(s.cleared);
    if(s.status==='lost')return s.hp===0&&s.score!==null;
    if(s.status==='won')return s.hp>0&&s.cleared===44&&s.score!==null;
    return active(s)&&s.hp>0&&s.took<=2&&left(s)>0;
  }
  function blankRecord(){
    return {won:0,runs:0,best:null,deepest:0,kills:0,blocked:0,streak:0,longest:0};
  }
  function recordRun(stats,s){
    if(s.recorded||!['won','lost'].includes(s.status))return false;
    const r=stats[s.mode];
    r.runs++;
    if(s.status==='won'){r.won++;r.streak++}else r.streak=0;
    r.longest=Math.max(r.longest,r.streak);
    r.best=r.best===null?s.score:Math.max(s.score,r.best);
    r.deepest=Math.max(r.deepest,floor(s));
    r.kills+=s.kills;r.blocked+=s.blocked;
    s.recorded=true;
    return true;
  }
  function restore(file){
    const stats={classic:blankRecord(),arcade:blankRecord()};
    // Version 1.0 had a single run and a single set of records, all Classic.
    for(const mode of modes){
      const r=file?.stats?.[mode]??(mode==='classic'?file?.stats:null);
      if(r&&integer(r.runs,0,1e9)&&integer(r.won,0,r.runs)&&(r.best===null||integer(r.best,-208,3030)))
      {
        const out=stats[mode];
        Object.assign(out,{runs:r.runs,won:r.won,best:r.best});
        for(const [key,max] of Object.entries({deepest:15,kills:26*r.runs,blocked:223*r.runs,streak:r.won,longest:r.won})){
          if(integer(r[key],0,max))out[key]=r[key];
        }
        if(out.won)out.deepest=15;
        out.longest=Math.max(out.streak,out.longest);
      }
    }
    const state={mode:'classic',...file?.state};
    // Old runs retain their exact hand. Add traps only on future deals.
    if(!Object.hasOwn(state,'pocket')&&Array.isArray(state.initial)&&Array.isArray(state.deck)&&Array.isArray(state.room)){
      const remaining=[...state.deck,...state.room].filter(c=>typeof c==='string'&&monster(c)).length;
      Object.assign(state,supplies(state.mode,arcade(state)?drawItem([],Math.random):[]),{
        recorded:['won','lost'].includes(state.status),
        kills:Math.max(0,26-remaining-(state.status==='lost'?1:0))
      });
    }
    // Only 1.2.0 saves need the old card rule, to identify an already spent item.
    if(!Object.hasOwn(state,'itemCycle')&&Array.isArray(state.initial)){
      const original=state.item??items[all.indexOf(state.initial[0])%items.length];
      state.itemCycle=arcade(state)?[original]:[];
    }
    return {state:valid(state)?state:fresh(true,null,'arcade'),stats,sound:file?.sound===true};
  }
  return {fresh,retry,arcade,val,monster,active,canFlee,canForge,canHit,left,floor,forecast,move,rewards,rest,valid,restore,blankRecord,recordRun,trapped,pocketHeal,trapDamage,shieldBlock,pocketMax};
})();
if(typeof module!=='undefined')module.exports=Vault;
