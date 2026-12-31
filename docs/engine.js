'use strict';
const Vault = (() => {
  const maxHP = 20;
  const modes = ['classic','arcade'];
  const val = card => Number(card.slice(1));
  // Card IDs stay fixed for gear, traps and retries. Experiment only moves ranks.
  const rank = (s,c) => s?.values?.[c] ?? val(c);
  const monster = card => card[0] === 'S' || card[0] === 'C';
  const all = ['S','C','H','D'].flatMap(s => Array.from({length:monster(s)?13:9},(_,i)=>s+(i+2)));
  const arcade = s => s.mode === 'arcade';
  const active = s => s.status === 'active';
  const canFlee = s => active(s) && !s.choosing && !s.skipped && !s.took && s.deck.length>0;
  const canForge = s => active(s) && !s.forged && !!s.sword && s.cap!==null && s.cap<14;
  const left = s => Math.min(3-s.took,44-s.cleared);
  const floor = s => Math.min(15,1+Math.floor((s.cleared-s.took)/3));
  const canHit = (s,card) => !!s.sword && monster(card) && (s.cap===null || rank(s,card)<=s.cap);
  // A missing marker identifies an older run. Never change its rules on load or retry.
  const rebalanced=s=>s.arcadeRules===2;
  // Missing lap marks an older deal. Deck-local rules use floor, records use depth.
  const journey=s=>s.lap!==undefined;
  const depth=s=>roomNumber(s,floor(s));
  const points=s=>s.lap?s.banked+s.score:s.score;
  const roomNumber=(s,room)=>(s.lap||0)*15+room;
  const tempered=s=>rebalanced(s)&&depth(s)>5;
  const chapters=[
    {name:'Thornwood',id:'stag',scene:'vines',boss:'Thorn King',pattern:[2,0,1]},
    {name:'Iron Foundry',id:'warden',scene:'chains',boss:'Iron Warden',pattern:[0,3,2]},
    {name:'Frostvault',id:'wyrm',scene:'ice',boss:'Frost Wyrm',pattern:[0,3]}
  ];
  const chapter=s=>chapters[Math.floor((floor(s)-1)/5)];
  const boss=s=>journey(s)&&floor(s)%5===0&&active(s)?chapter(s):null;
  const strike=s=>boss(s)?.pattern[s.took]??0;
  const threat=s=>strike(s)+(s.lap||0);
  function begin(s,endless=false){
    if(typeof endless!=='boolean'||!arcade(s)||!s.hero||journey(s)||s.cleared||s.fled||!active(s)||!rebalanced(s))return false;
    Object.assign(s,{lap:0,endless,banked:0,embers:0});
    return true;
  }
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
    necromancer:{name:'Necromancer',passive:'Block 1 with bare hands against ranks 2 to 5.',skill:'Blood pact',effect:'Pay 3 HP for +3 ATK until you switch weapons.',cooldown:5},
    paladin:{name:'Paladin',trait:'Blessing',passive:'Take 1 less damage from spades.',skill:'Smite',effect:'Clear any card for one pick. Bypass traps and keep your weapon. Red cards are discarded.',uses:2},
    sorcerer:{name:'Sorcerer',trait:'Wild Magic',passive:'Four staves per deal, two or more at rank 7+. Staves lose only 1 ATK.',skill:'Distort',effect:'Block 2 on each of the next 2 hits that hurt, including traps.',hits:2,cooldown:5},
    cleric:{name:'Cleric',trait:'Divinity',passive:'Potions heal 1 extra HP. Store up to 6 HP.',skill:'Holy Light',effect:'Heal up to 10 HP without using your potion.',uses:1},
    artificer:{name:'Artificer',trait:'Firepower',passive:'The first hit with each new weapon keeps its limit at 14.',skill:'Experiment',effect:'Swap two card ranks. Suits, weapons and traps stay put. Costs no picks.',uses:1},
    assassin:{name:'Assassin',trait:'Expert',passive:'Dagger limits stay at 8 or higher. The ATK penalty still starts above 7.',skill:'Guild Supplies',effect:'Summon an 8 ATK dagger with limit 14. Equip it now or put it in reserve.',cooldown:5}
  };
  // Preserve v2.2.0 skill budgets in existing runs, including manual slots and retries.
  const originalSkills={
    paladin:{...heroes.paladin,uses:undefined,cooldown:5,effect:'Defeat a monster up to rank 10. Ignore traps and keep your weapon limit. Costs one pick.'},
    sorcerer:{...heroes.sorcerer,hits:3,effect:'Block 2 on each of the next 3 hits that hurt, including traps.'},
    cleric:{...heroes.cleric,uses:2},
    artificer:{...heroes.artificer,uses:3}
  };
  const heroFor=s=>s.skillRules===undefined&&Object.hasOwn(originalSkills,s.hero)?originalSkills[s.hero]:heroes[s.hero];
  const unlocks={knight:'paladin',mage:'sorcerer',necromancer:'cleric',alchemist:'artificer',rogue:'assassin'};
  const starters=Object.keys(unlocks);
  const specialists=Object.values(unlocks);
  function weaponEffect(s,w){
    if(w==='staff'&&s.hero==='sorcerer')return 'Ignores traps on weapon hits. −1 ATK.';
    if(w==='dagger'&&s.hero==='assassin')return 'Limit stays at least 8. −3 ATK above rank 7.';
    return weapons[w].effect;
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
    crown:{room:10,name:'Hollow crown',effect:'Weapon limit stays at least 11.',curse:'All weapons lose 1 ATK.'},
    crest:{room:5,name:'Sun crest',effect:'+2 ATK if your first pick is a weapon attack.'},
    fang:{room:5,name:'Night fang',effect:'+3 ATK against spades.',curse:'−1 ATK against clubs.'},
    bell:{room:10,name:'Last bell',effect:'Block up to 3 damage on the final pick of each room.'},
    mask:{room:10,name:'War mask',effect:'+4 ATK against J to A.',curse:'−2 ATK against ranks 2 to 10.'}
  };
  // One bit per offer. The old four choices remain fixed in earlier saves.
  const offers=[['crest','ring'],['fang','ruby'],['bell','charm'],['mask','crown']];
  function offered(s,room){
    const start=room===5?0:2;
    return offers.slice(start,start+2).map((pair,i)=>{
      const index=((s.offerRoll??15)>>(start+i))&1;
      if(!s.lap||!s.relics.includes(pair[index]))return pair[index];
      return s.relics.includes(pair[1-index])?null:pair[1-index];
    }).filter(Boolean);
  }
  const has=(s,id)=>s.relics?.includes(id);
  const weaponFor=(s,c)=>s.gear?.[val(c)-2]??'sword';
  const minLimit=s=>has(s,'crown')?11:s.weapon==='dagger'?(s.hero==='assassin'?8:7):2;
  const limitAfter=(s,c)=>s.firepower?14:Math.max(rank(s,c),minLimit(s));
  const capacity=s=>s.hero==='alchemist'?7:s.hero==='cleric'?6:pocketMax;
  const potionValue=(s,c)=>Math.max(1,rank(s,c)-(has(s,'ruby')?3:0))+(s.hero==='cleric'?1:0);
  const hazard=(s,i)=>trapped(s,i)?(s.hero==='rogue'?1:trapDamage):0;
  const cooldown=s=>Math.max(0,(s.readyAt??1)-floor(s));
  const armory=['sword','axe','axe','dagger','dagger','hammer','hammer','staff','staff'];
  const wild=['sword','axe','dagger','hammer','hammer','staff','staff','staff','staff'];
  const gearKey=a=>a.slice().sort().join();
  function loadout(id,random){
    if(id!=='sorcerer')return shuffle(armory.slice(),random);
    const gear=shuffle(wild.slice(),random);
    // Keep the same number of random draws as every other class.
    while(gear.slice(5).filter(w=>w==='staff').length<2){
      const low=gear.indexOf('staff'),high=gear.findIndex((w,i)=>i>=5&&w!=='staff');
      [gear[low],gear[high]]=[gear[high],gear[low]];
    }
    return gear;
  }
  function shuffle(deck,random){
    for(let i=deck.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));
      [deck[i],deck[j]]=[deck[j],deck[i]];
    }
    return deck;
  }
  function enlist(s,id,random=Math.random,offerRandom=random){
    if(!arcade(s)||!active(s)||s.hero||s.cleared||s.fled||s.armed||!s.item||typeof id!=='string'||!Object.hasOwn(heroes,id))return false;
    setHero(s,id,loadout(id,random));
    s.offerRoll=Math.floor(offerRandom()*16);
    return true;
  }
  function setHero(s,id,gear,current=true,updated=true){
    delete s.choosing;
    Object.assign(s,{hero:id,weapon:'sword',gear,readyAt:1,guard:false,ambush:false,blood:false,relics:[]});
    if(updated&&Object.hasOwn(originalSkills,id))s.skillRules=2;
    const h=heroFor(s);
    if(h.uses)s.uses=h.uses;
    if(id==='sorcerer')s.distort=0;
    if(id==='artificer')Object.assign(s,{values:{},firepower:true});
    if(id==='assassin')s.reserve=false;
    if(current)s.arcadeRules=2;
    protectOpening(s,3);
  }
  // Keep permanent bonuses separate from the equipped weapon so changing
  // weapons drops sharpening and crystal upgrades but retains Tempered.
  function base(s,add){
    let atk=s.sword;
    add?.('Weapon',atk-(s.upgrade||0));
    if(s.upgrade)add?.('Upgrades',s.upgrade);
    if(tempered(s)){atk++;add?.('Tempered',1)}
    if(s.blood){atk+=3;add?.('Blood pact',3)}
    if(has(s,'ruby')){atk+=2;add?.(relics.ruby.name,2)}
    if(has(s,'crown')){atk--;add?.(relics.crown.name,-1)}
    return atk;
  }
  function strength(s,c,add){
    const n=rank(s,c);
    let atk=base(s,add);
    function boost(label,amount){atk+=amount;add?.(label,amount)}
    if(has(s,'crest')&&!s.took)boost(relics.crest.name,2);
    if(has(s,'fang'))boost(relics.fang.name,c[0]==='S'?3:-1);
    if(has(s,'mask'))boost(relics.mask.name,n>=11?4:-2);
    if(has(s,'ring')&&c[0]==='C')boost(relics.ring.name,1);
    if(s.hero==='mage'&&c[0]==='S'&&n>=10)boost('Mage',1);
    if(s.weapon==='axe')boost('Axe',n>=11?2:-2);
    if(s.weapon==='dagger'&&n>7)boost('Dagger',-3);
    if(s.weapon==='hammer')boost('Hammer',s.cap===null?2:-3);
    if(s.weapon==='staff')boost('Staff',s.hero==='sorcerer'?-1:-2);
    return Math.max(0,atk);
  }
  // Only the expanded preview collects each step. Play and forecasts share
  // the exact same order, including defence caps and post-weapon penalties.
  function impact(s,i,blade,trace){
    const c=s.room[i],n=rank(s,c);
    const block=blade?strength(s,c,trace?.atk):0;
    const penalty=blade&&s.weapon==='staff'?0:hazard(s,i);
    let loss=n;
    function apply(label,amount){
      const before=loss;
      loss=Math.max(0,loss+amount);
      trace?.hp(label,loss-before);
    }
    trace?.hp('Monster rank',n);
    if(!blade&&s.ambush)apply('Ambush',-Math.floor(n/2));
    if(s.lap)apply('Infinite',s.lap);
    if(blade)apply('Weapon block',-block);
    else{
      if(has(s,'charm'))apply(relics.charm.name,-2);
      if(s.hero==='necromancer'&&n<=5)apply('Necromancer',-1);
    }
    if(trapped(s,i))apply(penalty?'Trap':'Staff disarms trap',penalty);
    if(boss(s))apply(boss(s).boss,strike(s));
    if(s.hero==='knight'&&n>=13)apply('Knight',-1);
    if(s.hero==='paladin'&&c[0]==='S')apply('Blessing',-1);
    if(has(s,'bell')&&left(s)===1)apply(relics.bell.name,-3);
    const guard=s.guard&&loss>0;
    if(guard)apply('Bulwark',-2);
    const shield=s.armed&&loss>0;
    if(shield)apply('Shield',-shieldBlock);
    const distort=s.distort>0&&loss>0;
    if(distort)apply('Distort',-2);
    return {loss,guard,shield,distort};
  }
  function breakdown(s,i,blade){
    const c=s.room[i];
    if(!c||!monster(c)||!active(s)||(blade&&!canHit(s,c)))return null;
    const atk=[],hp=[];
    const collect=rows=>(name,value)=>rows.push([name,value]);
    const {loss}=impact(s,i,blade,{atk:collect(atk),hp:collect(hp)});
    return {atk,hp,loss};
  }
  function outOfReach(s,i){
    const c=s.room[i];
    if(!c||!canHit(s,c))return [];
    const limit=limitAfter(s,c);
    return s.room.filter(card=>card&&card!==c&&canHit(s,card)&&rank(s,card)>limit);
  }
  // Preview an equip without touching the actual weapon or drawing a card.
  function equip(s,c){
    s.sword=rank(s,c);s.cap=null;
    if(s.hero==='artificer')s.firepower=true;
    if(s.hero){s.weapon=weaponFor(s,c);s.blood=false}
    delete s.upgrade;
  }
  function equipment(s,c){
    const next={...s};
    equip(next,c);
    return next;
  }
  function powerHint(s){
    if(!s.hero||!active(s))return 'Unavailable';
    if(s.uses===0)return 'No uses left';
    if(s.distort)return s.distort+' protected '+(s.distort===1?'hit':'hits')+' left';
    if(s.reserve)return 'Dagger in reserve';
    if(cooldown(s))return s.readyAt>15?(s.endless?'Ready next vault':'Spent for this run'):'Ready in room '+roomNumber(s,s.readyAt);
    if(s.hero==='knight'&&s.guard)return 'Bulwark already armed';
    if(s.hero==='rogue'&&s.ambush)return 'Ambush already armed';
    if(s.hero==='mage'&&(s.cap??14)===14)return 'Weapon can hit any rank';
    if(s.hero==='paladin'&&!s.skillRules&&!s.room.some(c=>c&&monster(c)&&rank(s,c)<=10))return 'Need a monster of rank 10 or less';
    if(s.hero==='artificer'&&new Set(s.room.filter(Boolean).map(c=>rank(s,c))).size<2)return 'Need two different ranks';
    if(['alchemist','cleric'].includes(s.hero)&&s.hp===maxHP)return 'Already at full health';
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
  function equipDagger(s){
    Object.assign(s,{weapon:'dagger',sword:8,cap:null,reserve:false});
    delete s.upgrade;
  }
  function power(s,target){
    if(powerHint(s))return false;
    switch(s.hero){
      case 'knight':s.guard=true;break;
      case 'rogue':s.ambush=true;break;
      case 'mage':s.cap=Math.min(14,s.cap+4);break;
      case 'alchemist':s.hp=Math.min(maxHP,s.hp+3);break;
      case 'necromancer':s.hp-=3;s.blood=true;break;
      case 'sorcerer':s.distort=heroFor(s).hits;break;
      case 'cleric':s.hp=Math.min(maxHP,s.hp+10);s.uses--;return true;
      case 'artificer':{
        if(!Array.isArray(target)||target.length!==2||!target.every(i=>Number.isInteger(i)&&s.room[i]))return false;
        const [a,b]=target.map(i=>s.room[i]);
        if(rank(s,a)===rank(s,b))return false;
        s.values={...s.values,[a]:rank(s,b),[b]:rank(s,a)};
        s.uses--;
        return true;
      }
      case 'assassin':
        if(target==='equip')equipDagger(s);
        else if(target==='reserve')s.reserve=true;
        else return false;
        break;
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
    if(s.hero)setHero(next,s.hero,s.gear.slice(),rebalanced(s),s.skillRules===2);
    if(s.offerRoll!==undefined)next.offerRoll=s.offerRoll;
    if(journey(s))begin(next,s.endless);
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
  // Each descent replaces the deck, never the prior Arcade result.
  function descend(s,random=Math.random){
    if(!journey(s)||s.status!=='won'||(!s.endless&&!s.recorded))return false;
    const next=fresh(false,null,'arcade',s,random);
    setHero(next,s.hero,loadout(s.hero,random));
    begin(next,true);
    Object.assign(next,{lap:s.lap+1,banked:points(s),embers:s.embers,
      offerRoll:Math.floor(random()*16),hp:Math.min(maxHP,s.hp+5),sword:s.sword,
      weapon:s.weapon,cap:s.cap,blood:s.blood,guard:s.guard,ambush:s.ambush,
      relics:s.relics.slice(),pocket:s.pocket});
    for(const key of ['firepower','reserve','distort','upgrade'])if(s[key]!==undefined)next[key]=s[key];
    // These ongoing powers are already in effect. Do not stack a fresh use.
    if(s.guard||s.ambush||s.blood||s.distort||s.reserve)next.readyAt=6;
    if(s.item)Object.assign(next,{item:s.item,itemCycle:s.itemCycle.slice(),armed:s.armed});
    return next;
  }
  function forecast(s,i){
    const c=s.room[i];
    if(!c||!active(s)||s.choosing)return null;
    const n=rank(s,c);
    const cost={};
    if(s.hero==='paladin'&&(s.skillRules?s.uses>0:monster(c)&&n<=10&&!cooldown(s)))cost.smite=0;
    if(c[0]==='D')return {...cost,equip:n};
    if(c[0]==='H'){
      const amount=potionValue(s,c);
      cost.drink=s.drank?0:Math.min(maxHP-s.hp,amount);
      if(arcade(s)&&!s.pocket&&s.cleared<43)cost.store=Math.min(capacity(s),amount);
      return cost;
    }
    return {...cost,fist:impact(s,i,false).loss,blade:canHit(s,c)?impact(s,i,true).loss:null};
  }
  function advance(s){
    // The survivor stays in its original position. Only empty slots refill.
    const survivor=s.room.find(Boolean);
    let last=-1;
    for(let i=0;i<4 && s.deck.length;i++)if(!s.room[i]){
      s.room[i]=s.deck.shift();
      last=i;
    }
    s.drank=false;s.skipped=false;s.took=0;s.status='active';
    if(last>=0)protectOpening(s,last);
    if(rebalanced(s)&&floor(s)===15)s.forged=false;
    // Traps belong to the room. A carried card loses its old trap.
    s.trap=arcade(s)&&traps.includes(floor(s)) ? s.room.find(c=>c&&c!==survivor&&monster(c))||null : null;
  }
  function rewards(s){
    if(!arcade(s)||s.status!=='camp')return null;
    const options={heal:Math.min(journey(s)?8:5,maxHP-s.hp),recharge:s.forged,upgrade:s.sword+1};
    if(s.hero)for(const id of offered(s,floor(s)))options[id]=true;
    return options;
  }
  const price=id=>id==='heal'||id==='recharge'?1:id==='upgrade'||relics[id]?.curse?2:3;
  const budget=s=>3+s.embers;
  function grant(s,choice,options){
    if(choice==='heal')s.hp+=options.heal;
    if(choice==='recharge')s.forged=false;
    if(choice==='upgrade'){
      s.sword=options.upgrade;
      s.upgrade=(s.upgrade||0)+1;
    }
    if(Object.hasOwn(relics,choice)){
      s.relics=s.relics.concat(choice);
      if(choice==='crown'&&s.cap!==null)s.cap=Math.max(11,s.cap);
    }
  }
  // Preview on a copy. Only checkout deals the next room and commits the basket.
  function quote(s,cart){
    if(!journey(s)||s.status!=='camp'||!Array.isArray(cart)||cart.length>4||
       new Set(cart).size!==cart.length)return null;
    const options=rewards(s),after={...s};
    let left=budget(s),relic=false;
    for(const id of cart){
      if(typeof id!=='string'||!Object.hasOwn(options,id)||!options[id])return null;
      if(Object.hasOwn(relics,id)){
        if(relic||s.relics.includes(id))return null;
        relic=true;
      }
      left-=price(id);
      if(left<0)return null;
      grant(after,id,options);
    }
    return {hp:after.hp,atk:base(after)+(depth(s)===5?1:0),left,carry:Math.min(1,left),
      cap:after.cap??14,forged:after.forged};
  }
  function select(s,id){
    if(!journey(s)||s.status!=='camp'||typeof id!=='string')return false;
    const cart=s.cart.includes(id)?s.cart.filter(x=>x!==id):s.cart.concat(id);
    if(!quote(s,cart))return false;
    s.cart=cart;
    return true;
  }
  function rest(s,choice){
    const options=rewards(s);
    if(!options)return false;
    if(journey(s)){
      const cart=choice===undefined?s.cart:Array.isArray(choice)?choice:[choice];
      const plan=quote(s,cart);
      if(!plan)return false;
      for(const id of cart)grant(s,id,options);
      s.embers=plan.carry;
      delete s.cart;
    }else{
      if(typeof choice!=='string'||!Object.hasOwn(options,choice)||!options[choice])return false;
      grant(s,choice,options);
    }
    advance(s);
    return true;
  }
  function move(s,action,i){
    if(!active(s)||s.choosing||typeof action!=='string')return false;
    if(action==='power')return power(s,i);
    if(action==='supply'&&s.reserve){
      equipDagger(s);
      return true;
    }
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
      s.sword+=2;s.upgrade=(s.upgrade||0)+2;s.item=null;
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
    const c=s.room[i], n=rank(s,c);
    if(action==='equip')equip(s,c);
    if(action==='store')s.pocket=cost.store;
    if(action==='drink'){s.hp+=cost.drink;s.drank=true}
    if(action==='smite'){
      if(s.skillRules)s.uses--;
      else s.readyAt=floor(s)+heroFor(s).cooldown;
    }
    if(monster(c)){
      const raw=n+threat(s)+(trapped(s,i)?trapDamage:0);
      const {guard,shield,distort}=action==='smite'?{}:impact(s,i,action==='blade');
      if(distort)s.distort--;
      s.blocked+=raw-cost[action];
      if(guard)s.guard=false;
      if(s.ambush&&action==='fist')s.ambush=false;
      if(shield){s.armed=false;s.item=null}
      if(trapped(s,i))s.trap=null;
      s.hp=Math.max(0,s.hp-cost[action]);
      if(s.hp)s.kills++;
      if(action==='blade'){
        s.cap=limitAfter(s,c);
        if(s.firepower)s.firepower=false;
      }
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
      if(arcade(s)&&[5,10].includes(floor(s))){
        s.status='camp';
        if(journey(s))s.cart=[];
      }
      else advance(s);
    }
    return true;
  }

  const integer=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
  function validTraits(s){
    if(specialists.includes(s.hero)&&!rebalanced(s))return false;
    if(s.skillRules!==undefined&&(s.skillRules!==2||!Object.hasOwn(originalSkills,s.hero)))return false;
    const uses=heroFor(s)?.uses;
    if(uses?!integer(s.uses,0,uses):s.uses!==undefined)return false;
    if(s.hero==='sorcerer'?!integer(s.distort,0,s.readyAt===1?0:heroFor(s).hits):s.distort!==undefined)return false;
    if(s.hero==='assassin'?(typeof s.reserve!=='boolean'||(s.reserve&&s.readyAt===1)):s.reserve!==undefined)return false;
    if(s.hero!=='artificer')return s.values===undefined&&s.firepower===undefined;
    if(typeof s.firepower!=='boolean'||(s.firepower&&s.cap!==null)||!s.values||typeof s.values!=='object'||Array.isArray(s.values))return false;
    const ids=Object.keys(s.values);
    return ids.length<=2*(uses-s.uses)&&ids.every(c=>all.includes(c)&&integer(s.values[c],2,14))&&
      ids.map(val).sort().join()===ids.map(c=>rank(s,c)).sort().join();
  }
  function validBuild(s){
    if(s.offerRoll!==undefined&&(!s.hero||!integer(s.offerRoll,0,15)))return false;
    if(!validTraits(s))return false;
    if(s.arcadeRules!==undefined&&(!rebalanced(s)||!s.hero))return false;
    if(s.choosing!==undefined && (s.choosing!==true||!arcade(s)||s.hero||s.cleared||s.fled||s.armed||!s.item||!active(s)))return false;
    if(s.hero===undefined)return ['gear','weapon','readyAt','guard','ambush','blood','relics'].every(k=>s[k]===undefined);
    if(!arcade(s)||typeof s.hero!=='string'||!Object.hasOwn(heroes,s.hero))return false;
    if(!Array.isArray(s.gear)||s.gear.length!==armory.length||
       !s.gear.every(w=>typeof w==='string'&&Object.hasOwn(weapons,w))||gearKey(s.gear)!==gearKey(s.hero==='sorcerer'?wild:armory)||
       (s.hero==='sorcerer'&&s.gear.slice(5).filter(w=>w==='staff').length<2)||
       !s.gear.includes(s.weapon))return false;
    const cd=heroFor(s).cooldown;
    if(s.readyAt!==1&&(!cd||!integer(s.readyAt,1+cd,floor(s)+cd)))return false;
    if(typeof s.ambush!=='boolean'||(s.ambush&&s.hero!=='rogue'))return false;
    if(typeof s.guard!=='boolean'||typeof s.blood!=='boolean'||(s.guard&&s.hero!=='knight')||
       (s.blood&&s.hero!=='necromancer')||((s.guard||s.ambush||s.blood)&&s.readyAt===1))return false;
    if(!Array.isArray(s.relics)||s.relics.length>(s.lap?8:2)||new Set(s.relics).size!==s.relics.length)return false;
    let last=0;
    for(const id of s.relics){
      if(typeof id!=='string'||!Object.hasOwn(relics,id))return false;
      if(s.lap)continue;
      if(relics[id].room<=last||relics[id].room>=floor(s))return false;
      if(!offered(s,relics[id].room).includes(id))return false;
      last=relics[id].room;
    }
    return s.cap===null||s.cap>=minLimit(s);
  }
  function validJourney(s){
    if(!journey(s))return ['embers','cart','endless','banked'].every(k=>s[k]===undefined);
    if(!arcade(s)||!rebalanced(s)||!s.hero||typeof s.endless!=='boolean'||!integer(s.lap,0,1e9)||
       !integer(s.embers,0,1)||!integer(s.banked,0,3390*s.lap)||!integer(s.offerRoll,0,15)||
       (s.lap&&!s.endless)||(s.endless&&s.recorded))return false;
    if(s.status==='camp')return !!quote(s,s.cart);
    return s.cart===undefined;
  }
  function valid(s){
    if(!s||!modes.includes(s.mode)||!Array.isArray(s.initial)||!Array.isArray(s.room)||!Array.isArray(s.deck))return false;
    if(s.initial.length!==44||new Set(s.initial).size!==44||!s.initial.every(c=>all.includes(c)))return false;
    const rem=s.deck.concat(s.room.filter(c=>c!==null));
    if(s.room.length!==4||rem.length+s.cleared!==44||!rem.every(c=>all.includes(c))||new Set(rem).size!==rem.length)return false;
    if(!integer(s.hp,0,20)||!integer(s.cleared,0,44)||!integer(s.took,0,3)||s.took>s.cleared||
       (s.cleared-s.took)%3!==0||s.room.filter(Boolean).length!==Math.min(4,44-s.cleared+s.took)-s.took)return false;
    // At most three rank exchanges can add 12 each to total monster strength.
    const extra=s.hero==='artificer'?12*heroFor(s).uses:0;
    if(!validBuild(s)||!validJourney(s))return false;
    const attacks=journey(s)?11+26*s.lap:0;
    if(!integer(s.kills,0,26)||!integer(s.blocked,0,208+extra+traps.length*trapDamage+attacks)||
       ![s.recorded,s.armed].every(v=>typeof v==='boolean'))return false;
    if(s.recorded&&!['won','lost'].includes(s.status))return false;
    const cycle=s.itemCycle;
    if(!Array.isArray(cycle)||cycle.length>items.length||new Set(cycle).size!==cycle.length||
       !cycle.every(item=>items.includes(item))||(arcade(s)&&!cycle.length))return false;
    if((s.item!==null&&s.item!==cycle.at(-1))||(s.armed&&s.item!=='shield'))return false;
    if(s.pocket!==0&&!integer(s.pocket,has(s,'ruby')?1:2,capacity(s)))return false;
    if(s.trap!==null&&(!traps.includes(floor(s))||s.skipped||!s.room.includes(s.trap)||!monster(s.trap)))return false;
    if(!arcade(s)&&(s.item||s.pocket||s.trap))return false;
    if(!(s.sword===0&&!arcade(s))&&!integer(s.sword,2,(extra?18:arcade(s)?14:10)+4*(s.lap||0)))return false;
    if(s.upgrade!==undefined&&!integer(s.upgrade,1,s.sword-2))return false;
    if(s.cap!==null&&(!s.sword||!integer(s.cap,2,14)))return false;
    if(![s.drank,s.forged,s.skipped].every(v=>typeof v==='boolean')||!integer(s.fled,0,14)||!integer(s.bonus,0,200))return false;
    if(arcade(s)?!integer(s.score,0,3030+10*extra):s.score!==null&&!integer(s.score,-208,30))return false;
    if(s.status==='camp')return arcade(s)&&s.hp>0&&s.took===3&&[15,30].includes(s.cleared);
    if(s.status==='lost')return s.hp===0&&s.score!==null;
    if(s.status==='won')return s.hp>0&&s.cleared===44&&s.score!==null;
    return active(s)&&s.hp>0&&s.took<=2&&left(s)>0;
  }
  function blankRecord(){
    return {won:0,runs:0,best:null,deepest:0,kills:0,blocked:0,streak:0,longest:0};
  }
  function recordRun(stats,s){
    if(s.endless||s.recorded||!['won','lost'].includes(s.status))return false;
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
      if(r&&integer(r.runs,0,1e9)&&integer(r.won,0,r.runs)&&(r.best===null||integer(r.best,-208,3390)))
      {
        const out=stats[mode];
        Object.assign(out,{runs:r.runs,won:r.won,best:r.best});
        for(const [key,max] of Object.entries({deepest:15,kills:26*r.runs,blocked:270*r.runs,streak:r.won,longest:r.won})){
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
  return {begin,journey,roomNumber,depth,points,chapter,chapters,boss,strike,threat,descend,budget,quote,select,price,heroes,heroFor,offered,unlocks,starters,specialists,rank,weaponEffect,weapons,relics,enlist,weaponFor,base,strength,breakdown,equipment,outOfReach,limitAfter,potionValue,capacity,hazard,cooldown,powerHint,
    rebalanced,tempered,deckCounts,
    fresh,retry,arcade,val,monster,active,canFlee,canForge,canHit,left,floor,forecast,move,rewards,rest,valid,restore,blankRecord,recordRun,trapped,pocketHeal,trapDamage,shieldBlock,pocketMax};
})();
if(typeof module!=='undefined')module.exports=Vault;
