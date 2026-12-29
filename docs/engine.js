'use strict';
const Vault = (() => {
  const maxHP = 20;
  const modes = ['classic','arcade'];
  const val = card => Number(card.slice(1));
  const monster = card => card[0] === 'S' || card[0] === 'C';
  const all = ['S','C','H','D'].flatMap(s => Array.from({length:monster(s)?13:9},(_,i)=>s+(i+2)));
  const arcade = s => s.mode === 'arcade';
  const active = s => s.status === 'active';
  const canFlee = s => active(s) && !s.choosing && !s.skipped && !s.took && s.deck.length>0;
  const canForge = s => active(s) && !s.forged && !!s.sword && s.cap!==null && s.cap<14;
  const left = s => Math.min(3-s.took,44-s.cleared);
  const floor = s => Math.min(15,1+Math.floor((s.cleared-s.took)/3));
  const canHit = (s,card) => !!s.sword && monster(card) && (s.cap===null || val(card)<=s.cap);
  // A missing marker identifies an older run. Never change its rules on load or retry.
  const rebalanced=s=>s.arcadeRules===2;
  const tempered=s=>rebalanced(s)&&floor(s)>5;
  function deckCounts(s){
    const counts={monsters:0,weapons:0,potions:0};
    for(const c of s.deck)counts[monster(c)?'monsters':c[0]==='D'?'weapons':'potions']++;
    return counts;
  }
  // Keep the survivor in its slot. Exchange only the last fresh card, with
  // no extra random draw and no change to the original retry deck.
  function protectOpening(s,slot){
    if(!rebalanced(s)||floor(s)>5||!s.room.every(c=>c&&monster(c)))return;
    const i=s.deck.findIndex(c=>!monster(c));
    if(i>=0)[s.room[slot],s.deck[i]]=[s.deck[i],s.room[slot]];
  }

  // Classless deals keep the v1 rules, including on retry. Only a new Arcade
  // deal can be given a class, and the draw order stays independent of gear.
  const heroes={
    knight:{name:'Knight',passive:'Take 1 less damage from kings and aces.',skill:'Bulwark',effect:'Block 2 damage on the next hit that hurts.',cooldown:5},
    rogue:{name:'Rogue',passive:'Traps deal 1 damage instead of 3.',skill:'Ambush',effect:'Halve the next bare-handed hit, rounded up. Traps still apply.',cooldown:5},
    mage:{name:'Mage',passive:'+1 ATK against spades of rank 10 or higher.',skill:'Phase',effect:'Raise your weapon limit by 4, up to 14.',cooldown:5},
    alchemist:{name:'Alchemist',passive:'Store up to 7 HP in your potion pocket.',skill:'Brew',effect:'Heal 3 HP without using your potion.',cooldown:5},
    necromancer:{name:'Necromancer',passive:'Block 1 with bare hands against ranks 2 to 5.',skill:'Blood pact',effect:'Pay 3 HP for +3 ATK until you switch weapons.',cooldown:5}
  };
  const weapons={
    sword:{name:'Sword',effect:'Blocks its strength against any suit.'},
    axe:{name:'Axe',effect:'+2 ATK against J to A. −2 against 2 to 10.'},
    dagger:{name:'Dagger',effect:'Limit stays at least 7. −3 ATK above rank 7.'},
    hammer:{name:'Hammer',effect:'+2 ATK on first hit or after Reforge. Then −3.'},
    staff:{name:'Staff',effect:'Ignores traps on weapon hits. −2 ATK.'}
  };
  const relics={
    ring:{room:5,name:'Flint ring',effect:'+1 ATK against clubs.'},
    ruby:{room:5,name:'Blood ruby',effect:'+2 ATK with every weapon.',curse:'Hearts give 3 less HP, minimum 1, even when stored.'},
    charm:{room:10,name:'Bone charm',effect:'Block 2 damage with bare hands.'},
    crown:{room:10,name:'Hollow crown',effect:'Weapon limit stays at least 11.',curse:'All weapons lose 1 ATK.'}
  };
  const has=(s,id)=>s.relics?.includes(id);
  const weaponFor=(s,c)=>s.gear?.[val(c)-2]??'sword';
  const limitAfter=(s,c)=>Math.max(val(c),has(s,'crown')?11:s.weapon==='dagger'?7:0);
  const capacity=s=>s.hero==='alchemist'?7:pocketMax;
  const potionValue=(s,c)=>has(s,'ruby')?Math.max(1,val(c)-3):val(c);
  const hazard=(s,i)=>trapped(s,i)?(s.hero==='rogue'?1:trapDamage):0;
  const cooldown=s=>Math.max(0,(s.readyAt??1)-floor(s));
  const armory=['sword','axe','axe','dagger','dagger','hammer','hammer','staff','staff'];
  const gearKey=armory.slice().sort().join();
  function shuffle(deck,random){
    for(let i=deck.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));
      [deck[i],deck[j]]=[deck[j],deck[i]];
    }
    return deck;
  }
  function enlist(s,id,random=Math.random){
    if(!arcade(s)||!active(s)||s.hero||s.cleared||s.fled||s.armed||!s.item||typeof id!=='string'||!Object.hasOwn(heroes,id))return false;
    setHero(s,id,shuffle(armory.slice(),random));
    return true;
  }
  function setHero(s,id,gear,current=true){
    delete s.choosing;
    Object.assign(s,{hero:id,weapon:'sword',gear,readyAt:1,guard:false,ambush:false,blood:false,relics:[]});
    if(current)s.arcadeRules=2;
    protectOpening(s,3);
  }
  // Keep permanent bonuses separate from the equipped weapon so changing
  // weapons drops sharpening and crystal upgrades but retains Tempered.
  const base=s=>s.sword+(tempered(s)?1:0)+(s.blood?3:0)+(has(s,'ruby')?2:0)-(has(s,'crown')?1:0);
  function strength(s,c){
    const n=val(c);
    let atk=base(s);
    if(has(s,'ring')&&c[0]==='C')atk++;
    if(s.hero==='mage'&&c[0]==='S'&&n>=10)atk++;
    if(s.weapon==='axe')atk+=n>=11?2:-2;
    if(s.weapon==='dagger'&&n>7)atk-=3;
    if(s.weapon==='hammer')atk+=s.cap===null?2:-3;
    if(s.weapon==='staff')atk-=2;
    return Math.max(0,atk);
  }
  function impact(s,i,blade){
    const c=s.room[i],n=val(c);
    const block=blade?strength(s,c):(has(s,'charm')?2:0)+(s.hero==='necromancer'&&n<=5?1:0);
    const penalty=blade&&s.weapon==='staff'?0:hazard(s,i);
    const attack=!blade&&s.ambush?Math.ceil(n/2):n;
    let loss=Math.max(0,attack-block)+penalty;
    if(s.hero==='knight'&&n>=13)loss=Math.max(0,loss-1);
    const guard=s.guard&&loss>0;
    if(guard)loss=Math.max(0,loss-2);
    const shield=s.armed&&loss>0;
    if(shield)loss=Math.max(0,loss-shieldBlock);
    return {loss,guard,shield};
  }
  function powerHint(s){
    if(!s.hero||!active(s))return 'Unavailable';
    if(cooldown(s))return s.readyAt>15?'Spent for this run':'Ready in room '+s.readyAt;
    if(s.hero==='knight'&&s.guard)return 'Bulwark already armed';
    if(s.hero==='rogue'&&s.ambush)return 'Ambush already armed';
    if(s.hero==='mage'&&(s.cap??14)===14)return 'Weapon can hit any rank';
    if(s.hero==='alchemist'&&s.hp===maxHP)return 'Already at full health';
    if(s.hero==='necromancer'){
      if(s.blood)return 'Pact already on this weapon';
      if(s.hp<=3)return 'Need at least 4 HP';
    }
    return '';
  }
  function swap(s,i){
    if(!Number.isInteger(i)||!s.room[i]||!s.deck.length)return false;
    if(trapped(s,i))s.trap=null;
    const outgoing=s.room[i];
    s.room[i]=s.deck.shift();
    const index=rebalanced(s)?Math.ceil(s.deck.length/2):s.deck.length;
    s.deck.splice(index,0,outgoing);
    return true;
  }
  function power(s){
    if(powerHint(s))return false;
    switch(s.hero){
      case 'knight':s.guard=true;break;
      case 'rogue':s.ambush=true;break;
      case 'mage':s.cap=Math.min(14,s.cap+4);break;
      case 'alchemist':s.hp=Math.min(maxHP,s.hp+3);break;
      case 'necromancer':s.hp-=3;s.blood=true;break;
      default:return false;
    }
    s.readyAt=floor(s)+heroes[s.hero].cooldown;
    return true;
  }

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
    const next=start(s.initial,s.mode,s.itemCycle);
    if(s.hero)setHero(next,s.hero,s.gear.slice(),rebalanced(s));
    return next;
  }
  function fresh(first=false,ordered=null,mode='classic',previous=null,random=Math.random){
    if(!modes.includes(mode))throw new Error('Unknown mode');
    const cycle=previous?.itemCycle??[];
    const next=mode==='arcade'?drawItem(cycle,random):cycle;
    if(ordered)return start(ordered,mode,next);
    const starter=first?['C4','D7','S9','H6']:[];
    const deck=all.filter(c=>!starter.includes(c));
    return start(starter.concat(shuffle(deck,random)),mode,next);
  }
  function forecast(s,i){
    const c=s.room[i];
    if(!c||!active(s)||s.choosing)return null;
    const n=val(c);
    if(c[0]==='D')return {equip:n};
    if(c[0]==='H'){
      const amount=potionValue(s,c);
      const cost={drink:s.drank?0:Math.min(maxHP-s.hp,amount)};
      if(arcade(s)&&!s.pocket&&s.cleared<43)cost.store=Math.min(capacity(s),amount);
      return cost;
    }
    return {fist:impact(s,i,false).loss,blade:canHit(s,c)?impact(s,i,true).loss:null};
  }
  function advance(s){
    // The survivor stays in its original position. Only empty slots refill.
    let last=-1;
    for(let i=0;i<4 && s.deck.length;i++)if(!s.room[i]){
      s.room[i]=s.deck.shift();
      last=i;
    }
    s.drank=false;s.skipped=false;s.took=0;s.status='active';
    if(last>=0)protectOpening(s,last);
    if(rebalanced(s)&&floor(s)===15)s.forged=false;
    // Traps belong to the room. A carried card loses its old trap.
    s.trap=arcade(s)&&traps.includes(floor(s)) ? s.room.find(c=>c&&monster(c))||null : null;
  }
  function rewards(s){
    if(!arcade(s)||s.status!=='camp')return null;
    const options={heal:Math.min(5,maxHP-s.hp),recharge:s.forged,upgrade:s.sword+1};
    if(s.hero)for(const [id,relic] of Object.entries(relics)){
      if(relic.room===floor(s))options[id]=true;
    }
    return options;
  }
  function rest(s,choice){
    const options=rewards(s);
    if(!options||typeof choice!=='string'||!Object.hasOwn(options,choice)||!options[choice])return false;
    if(choice==='heal')s.hp+=options.heal;
    if(choice==='recharge')s.forged=false;
    if(choice==='upgrade')s.sword=options.upgrade;
    if(Object.hasOwn(relics,choice)){
      s.relics=s.relics.concat(choice);
      if(choice==='crown'&&s.cap!==null)s.cap=Math.max(11,s.cap);
    }
    advance(s);
    return true;
  }
  function move(s,action,i){
    if(!active(s)||s.choosing||typeof action!=='string')return false;
    if(action==='power')return power(s);
    if(action==='flee'){
      if(!canFlee(s))return false;
      s.deck.push(...s.room);
      s.room=s.deck.splice(0,4);s.skipped=true;s.fled++;s.trap=null;
      protectOpening(s,3);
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
      if(!swap(s,i))return false;
      s.item=null;
      return true;
    }
    if(!Number.isInteger(i))return false;
    const cost=forecast(s,i);
    if(!cost || !Object.hasOwn(cost,action) || cost[action]===null)return false;
    const c=s.room[i], n=val(c);
    if(action==='equip'){
      s.sword=n;s.cap=null;
      if(s.hero){s.weapon=weaponFor(s,c);s.blood=false}
    }
    if(action==='store')s.pocket=cost.store;
    if(action==='drink'){s.hp+=cost.drink;s.drank=true}
    if(action==='fist'||action==='blade'){
      const raw=n+(trapped(s,i)?trapDamage:0);
      const {guard,shield}=impact(s,i,action==='blade');
      s.blocked+=raw-cost[action];
      if(guard)s.guard=false;
      if(s.ambush&&action==='fist')s.ambush=false;
      if(shield){s.armed=false;s.item=null}
      if(trapped(s,i))s.trap=null;
      s.hp=Math.max(0,s.hp-cost[action]);
      if(s.hp)s.kills++;
      if(action==='blade')s.cap=limitAfter(s,c);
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
  function validBuild(s){
    if(s.arcadeRules!==undefined&&(!rebalanced(s)||!s.hero))return false;
    if(s.choosing!==undefined && (s.choosing!==true||!arcade(s)||s.hero||s.cleared||s.fled||s.armed||!s.item||!active(s)))return false;
    if(s.hero===undefined)return ['gear','weapon','readyAt','guard','ambush','blood','relics'].every(k=>s[k]===undefined);
    if(!arcade(s)||typeof s.hero!=='string'||!Object.hasOwn(heroes,s.hero))return false;
    if(!Array.isArray(s.gear)||s.gear.length!==armory.length||
       !s.gear.every(w=>typeof w==='string'&&Object.hasOwn(weapons,w))||s.gear.slice().sort().join()!==gearKey||
       !s.gear.includes(s.weapon))return false;
    const cd=heroes[s.hero].cooldown;
    if(s.readyAt!==1&&!integer(s.readyAt,1+cd,floor(s)+cd))return false;
    if(typeof s.ambush!=='boolean'||(s.ambush&&s.hero!=='rogue'))return false;
    if(typeof s.guard!=='boolean'||typeof s.blood!=='boolean'||(s.guard&&s.hero!=='knight')||
       (s.blood&&s.hero!=='necromancer')||((s.guard||s.ambush||s.blood)&&s.readyAt===1))return false;
    if(!Array.isArray(s.relics)||s.relics.length>2)return false;
    let last=0;
    for(const id of s.relics){
      if(typeof id!=='string'||!Object.hasOwn(relics,id)||relics[id].room<=last||relics[id].room>=floor(s))return false;
      last=relics[id].room;
    }
    return s.cap===null||s.cap>=limitAfter(s,'C2');
  }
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
    if(!validBuild(s))return false;
    if(s.pocket!==0&&!integer(s.pocket,has(s,'ruby')?1:2,capacity(s)))return false;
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
    return {state:valid(state)?state:{...fresh(true,null,'arcade'),choosing:true},stats,sound:file?.sound===true};
  }
  return {heroes,weapons,relics,enlist,weaponFor,base,strength,limitAfter,potionValue,capacity,hazard,cooldown,powerHint,
    rebalanced,tempered,deckCounts,
    fresh,retry,arcade,val,monster,active,canFlee,canForge,canHit,left,floor,forecast,move,rewards,rest,valid,restore,blankRecord,recordRun,trapped,pocketHeal,trapDamage,shieldBlock,pocketMax};
})();
if(typeof module!=='undefined')module.exports=Vault;
