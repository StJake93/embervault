'use strict';
(()=>{
 const $=id=>document.getElementById(id), V=Vault, {icon,emblem,info}=Pixels;
 const rank=n=>[0,1,2,3,4,5,6,7,8,9,10,'J','Q','K','A'][n];
 const suits={S:'spades',C:'clubs',D:'diamonds',H:'hearts'};
 const key='embervault.run.v1';
 const itemNames={shield:'Shield',crystal:'Crystal',scroll:'Scroll'};
 const modeName=mode=>mode==='arcade'?'Arcade':'Classic';
 let file,local=true;
 try{file=JSON.parse(localStorage.getItem(key))}catch{local=false}
 let {state,stats,sound}=V.restore(file);
 let selectedMode=state.mode,selectedHero=state.hero||'knight';
 const kind=()=>state.weapon||'sword';
 const weaponName=()=>V.weapons[kind()].name;
 function save(){
   try{localStorage.setItem(key,JSON.stringify({state,stats,sound}))}catch{local=false}
 }
 let chosen=-1, timer,context, modalPage='',guardUntil=0;
 const dialog=$('modal');
 function tone(event){
  if(!sound||!(window.AudioContext||window.webkitAudioContext))return;
  try{
    if(!context)context=new (window.AudioContext||window.webkitAudioContext)();
    if(context.state==='suspended')context.resume().catch(()=>{});
    const seq={shield:[294,440],crystal:[440,660,880],scroll:[698,440,698],store:[523,784],sip:[523,659,784,1047],camp:[330,494,659,784],pick:[520],back:[330],drink:[523,659,784,1047],equip:[370,740],fist:[154,82],blade:[698,247,165],flee:[440,370,294],forge:[261,784,1046,1568],lost:[330,277,247,165],won:[523,659,784,1047,1319]}[event]||[392,523];
    seq.forEach((f,i)=>{
      const osc=context.createOscillator(),g=context.createGain(),t=context.currentTime+i*(event==='lost'?.15:.068);
      osc.type=event==='fist'||event==='blade'?'sawtooth':'square';osc.frequency.value=f;
      g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.027,t+.006);
      g.gain.exponentialRampToValueAtTime(.0001,t+.22);
      osc.connect(g);g.connect(context.destination);osc.start(t);osc.stop(t+.25);
    });
  }catch{}
 }
 $('title').innerHTML=emblem();
 $('guide').innerHTML=icon('book');$('restart').innerHTML=icon('restart');
 function volume(){
   $('audio').innerHTML=icon(sound?'sound':'quiet');
   $('audio').title='Turn sound '+(sound?'off':'on');
   $('audio').setAttribute('aria-label',$('audio').title);
 }
 $('audio').onclick=()=>{sound=!sound;volume();tone('pick');save()};
 $('guide').onclick=()=>open('guide');
 $('restart').onclick=()=>open('restart');
 $('mode').onclick=()=>open(state.hero?'hero':'restart');
 $('points').onclick=()=>open('stats');
 $('tool').onclick=()=>open('tool');
 $('potion').onclick=()=>open('pocket');
 const motes=Array.from({length:38},()=>{
     const w=1+Math.floor(Math.random()*3);
     return '<i style="left:'+Math.random()*99+'%;width:'+w+'px;height:'+w+'px;animation-duration:'+(Math.random()*9+4)+'s;animation-delay:-'+Math.random()*10+'s"></i>';
 }).join('');
 $('embers').innerHTML=motes;
 function hud(){
  const s=state;
  $('life').innerHTML=icon('heart')+'<div class="hp"><div class="numbers">'+s.hp+'<small> / 20 HP</small></div><div class="healthbar" aria-hidden="true">'+Array.from({length:10},(_,i)=>'<i class="'+(2*i+2<=s.hp?'full':2*i+1===s.hp?'half':'')+'"></i>').join('')+'</div></div>';

  const room=V.floor(s);
  const complete=room-(s.status==='won'||s.status==='camp'?0:1);
  $('floor').innerHTML='<span class="room">ROOM '+String(room).padStart(2,'0')+'<small> / 15</small></span>'+
    '<span class="progress" aria-label="'+complete+' of 15 rooms cleared">'+
    Array.from({length:15},(_,i)=>'<i class="'+(i<complete?'done':i===room-1?'current':'')+'"></i>').join('')+'</span>';
  const hero=V.heroes[s.hero],hint=V.powerHint(s);
  const power=s.guard||s.ambush?'Armed':s.blood?'Pact':V.cooldown(s)?
    (s.readyAt>15?'Spent':'Rm '+s.readyAt):!hint?'Ready':s.hero==='alchemist'?'Full HP':s.hero==='mage'?'Any rank':'Low HP';
  $('mode').className=hero?'portrait '+(s.guard||s.ambush||s.blood?'charged':V.cooldown(s)?'waiting':''):'';
  $('mode').innerHTML=hero?icon(s.hero)+'<span>Skill<small>'+power+'</small></span>':V.arcade(s)?'Classes':'Classic';
  $('mode').title=hero?hero.name+' · '+hero.skill+' · '+(hint||'Ready'):'Choose a mode for a new run';
  $('mode').setAttribute('aria-label',hero?$('mode').title:modeName(s.mode)+' mode. Choose a class or mode for a new run');
  const score=V.arcade(s)||!V.active(s);
  const points=score?s.score:s.took+' / '+(room===15?2:3);
  $('points').innerHTML=icon('runes')+points+'<span>'+(score?'pts':'picks')+'</span>';
  $('points').setAttribute('aria-label','Statistics, '+points+(score?' points':' picks'));
  $('ledger').classList.toggle('classic',!V.arcade(s));
  const item=s.armed?'Armed':itemNames[s.item]||'Used';
  $('tool').innerHTML=V.arcade(s)?icon(s.itemCycle.at(-1))+'<span>'+item+'</span>':'';
  $('tool').setAttribute('aria-label',s.item?itemNames[s.item]+(s.armed?' armed':''):'Item used');
  $('tool').title=itemNames[s.item]||'Item used';
  $('tool').className=s.armed?'armed':s.item?'':'spent';
  const status=s.drank?'Used':'Ready';
  $('potion').innerHTML=icon('potion')+'<span>'+status+'</span>'+(s.pocket?'<b>+'+s.pocket+'</b>':'');
  $('potion').className=(s.drank?'spent ':'')+(s.pocket?'filled':'');
  $('potion').setAttribute('aria-label','Potion '+status+(V.arcade(s)?(s.pocket?', pocket +'+s.pocket+' HP':', pocket empty'):''));
  $('stock').innerHTML=icon('deck')+'<div class="numbers">'+s.deck.length+'<small>In deck</small></div>';
 }
 function card(c,i){
  const [name,sprite,pal]=info(c,state),n=V.val(c),red=!V.monster(c);
  const label=c[0]==='D'?n+' ATK':c[0]==='H'?'+'+V.potionValue(state,c)+' HP':n+' DMG';
  const spent=c[0]==='H'&&state.drank;
  const able=!red&&V.canHit(state,c);
  const note=red?(spent?'Potion spent':''):(able?'Weapon usable':state.sword?'Above weapon limit':'No weapon');
  const badge=red?'':'<span class="match '+(able?'usable':'locked')+'" title="'+note+'">'+icon(able?'crossed':'broken')+'</span>';
  const trap=V.trapped(state,i);
  const ribbon=trap?'<span class="trap-banner">'+icon('spikes')+'Trap +'+V.hazard(state,i)+'</span>':'<span class="rule"></span>';
  const describe=name+', '+rank(n)+' of '+suits[c[0]]+', '+(spent?'0 HP':label)+(note?', '+note:'')+(trap?', trap adds '+V.hazard(state,i)+' damage':'');
  return '<button class="card '+sprite+'-card '+(red?'red':'')+(spent?' spent':'')+(trap?' trapped':'')+'" aria-label="'+describe+'" aria-pressed="false" data-slot="'+i+'">'+
  '<span class="cut"></span><span class="back"></span><span class="face">'+
  '<span class="corners">'+rank(n)+icon(c[0],'suit')+'</span>'+badge+'<i class="glint g1"></i><i class="glint g2"></i><i class="glint g3"></i>'+
  '<span class="art">'+icon(sprite,sprite,pal)+'</span>'+ribbon+
  '<span class="identity"><b>'+name+'</b><small>'+(spent?'Spent':label)+'</small></span></span></button>';
 }
 function hand(){
   if(!$('hand').children.length)$('hand').innerHTML='<div class="slot"></div>'.repeat(4);
   state.room.forEach((c,i)=>{
    const el=$('hand').children[i];
    const changed=el.dataset.card!==String(c);
    const marker=(c?.[0]==='D'?V.weaponFor(state,c):c?.[0]==='H'?V.potionValue(state,c):String(V.hazard(state,i)))+String(c&&(V.monster(c)?(V.canHit(state,c)?'ready':state.sword?'limited':'unarmed'):c[0]==='H'&&state.drank?'spent':''));
    if(changed||el.dataset.marker!==String(marker)){
      el.dataset.card=String(c);el.dataset.marker=String(marker);el.innerHTML=c?card(c,i):'';
      if(c&&changed){const b=el.firstElementChild;b.classList.add('dealt');b.style.animationDelay=i*30+'ms';b.onanimationend=()=>{b.classList.remove('dealt');b.style.animationDelay=''};}
    }
    if(c){
      el.firstElementChild.classList.toggle('picked',chosen===i);
      el.firstElementChild.setAttribute('aria-pressed',String(chosen===i));
    }
   });
 }
 function button(action,word,pic='',style='',desc=''){
  return '<button data-act="'+action+'" class="control '+style+(desc?' two':'')+'">'+(pic?icon(pic):'')+'<span><b>'+word+'</b>'+(desc?'<small>'+desc+'</small>':'')+'</span></button>';
 }
 function gear(){
    const {sword,cap,hero}=state;
    const art=sword?icon(kind(),'',info('D'+sword)[2]):icon('fist');
    const start=hero?'<button data-act="hero" class="equipment" aria-haspopup="dialog" title="Equipment and relics">':'<div class="equipment">';
    return start+'<span class="gear-icon">'+art+'</span><span><b>'+(sword?weaponName()+' '+V.base(state):'Bare hands')+'</b><small>'+
      (sword?(cap===null||cap===14?'Any monster':'Hits up to '+cap):'No weapon')+'</small></span>'+(hero?'</button>':'</div>');
 }
 function attack(which,value){
   const lethal=state.hp<=value,blade=which==='blade';
   const cost=V.forecast(state,chosen);
   const best=cost.blade!==null&&cost.blade<=cost.fist?'blade':'fist';
   return button(which,blade?'Use '+kind():'Bare hands',blade?kind():'fist',lethal?'danger':which===best?'gold':'',(value?'−':'')+value+' HP'+(lethal?' · Fatal':''));
 }
 function panel(message=''){
  clearTimeout(timer);
  const s=state,c=s.room[chosen],n=c?V.val(c):0,opts=V.forecast(s,chosen);
  let output=gear(),line='';
  if(s.status==='camp'){
   line='Choose a campfire reward.';
   output+=button('camp','Campfire','fire','gold');
  }else if(!V.active(s)){
   line=s.status==='won'?'The vault is clear.':'Your journey ends here.';
   output+=button('end','Score')+button('new','New run','restart','gold');
  } else if(!c){
    const count=V.left(s);
    line=s.deck.length? (count===3?'Choose <em>3 cards</em>. The fourth stays.':'Choose <em>'+count+' more</em>. '+(s.drank?'Potion used.':'The fourth stays.')):count===2?'Final room. Take <em>both cards</em>.':'Take the <em>last card</em> to escape.';
    output+=button('forge',s.forged?'Reforged':'Reforge','anvil',V.canForge(s)?'':'dim')+
        button('flee','Flee room','boot',V.canFlee(s)?'':'dim');
  } else if(c[0]==='H'){
    line=s.drank?'Potion already used. This one gives <em>0 HP</em>.':opts.drink?'Heal to <em class="gain">'+(s.hp+opts.drink)+' / 20 HP</em>.':'Full health. This spends your potion.';
    if(!V.arcade(s)&&s.cleared===43 && s.hp+opts.drink===20)line='Finish on <em>20 HP</em> and earn <em>+'+n+' points</em>.';
    if(opts.store){
      line=s.drank?'Healing used. Store for another room.':!opts.drink?'Full health. Store this potion for later.':'Store for later or heal to <em>'+(s.hp+opts.drink)+' / 20 HP</em>.';
    }
    const storing=opts.store&&!opts.drink;
    output+=opts.store?button('store','Store','potion',storing?'gold':'','+'+opts.store+' HP'):button('cancel','Cancel');
    output+=button('drink',s.drank?'Discard':'Drink','potion',storing?'':'gold',s.drank?'0 HP':'+'+opts.drink+' HP');
  } else if(c[0]==='D'){
    const id=V.weaponFor(s,c);
    line=s.hero?V.weapons[id].effect:s.sword?'Replace your '+s.sword+' sword. Reset the limit.':'This sword blocks up to <em>'+n+' damage</em>.';
    const atk=V.base({...s,sword:n,blood:false});
    output+=button('cancel','Cancel')+button('equip',s.blood?'Equip, lose pact':'Equip',id,'gold',atk+' ATK');
  } else {
    if(opts.blade!==null){
      line='<em>'+V.strength(s,c)+' ATK</em> · Next limit <em>'+V.limitAfter(s,c)+'</em>';
      if(V.trapped(s,chosen))line+=s.weapon==='staff'?' · Staff disarms trap':' · Trap +'+V.hazard(s,chosen);
      output+=attack('blade',opts.blade);
    }else if(!s.sword){
      line='No sword equipped. Take <em class="ouch">'+n+' damage</em>.';
      output+=button('cancel','Cancel');
    }else{
      line='Rank <em>'+n+'</em> exceeds your limit of <em>'+s.cap+'</em>.';
      output+=V.canForge(s)?button('forge','Reforge','anvil'):button('cancel','Cancel');
    }
    output+=attack('fist',opts.fist);
    const effects=[];
    if(s.ambush)effects.push('Ambush');
    if(s.guard)effects.push('Bulwark');
    if(s.armed)effects.push('Shield');
    if(effects.length)line+=' · <em>'+effects.join(' + ')+'</em>';
  }
  $('actions').innerHTML=output;
  $('prompt').innerHTML='<span>'+(message||line)+'</span>';
  if(message)timer=setTimeout(()=>{$('prompt').innerHTML='<span>'+line+'</span>'},1700);
 }
 function render(message){hud();hand();panel(message);save()}
 function choose(i){
   if(!V.active(state)||!state.room[i]||dialog.open)return;
   chosen=chosen===i?-1:i;
   tone(chosen===-1?'back':'pick');hand();panel();
 }
 $('hand').onclick=e=>{const card=e.target.closest('[data-slot]');if(card)choose(Number(card.dataset.slot))};
 function act(action){
   if((action==='flee'||action==='forge') && performance.now()<guardUntil)return;
   if(action==='cancel'){choose(chosen);return}
   if(action==='hero'){open('hero');return}
   if(action==='camp'){open('camp');return}
   if(action==='end'){open('end');return}
   if(action==='new'){open('restart');return}
   if(action==='forge'){open('forge');return}
   if(action==='flee'&&!V.canFlee(state)){
    panel(!state.deck.length?'You must finish the final room.':state.took?'You can only flee before taking a card.':'You cannot flee two rooms in a row.');return;
   }
   commit(action);
 }
 function commit(action){
  const before=state.hp,prev=V.floor(state),old=state.room[chosen],oldScore=state.score;
  const hadShield=state.armed,hadGuard=state.guard,hadAmbush=state.ambush;
  if(!V.move(state,action,chosen))return;
  if(!['forge','shield','crystal','sip','power'].includes(action)){chosen=-1;guardUntil=performance.now()+325}
  let msg;
  const delta=state.hp-before;
  if(action==='flee')msg='Room fled. You must face these cards.';
  if(action==='power')msg='<em>'+V.heroes[state.hero].skill+'</em> · '+(state.guard||state.ambush?'Armed':state.blood?'−3 HP, +3 ATK':delta?'Healed '+delta+' HP':'Limit raised to '+state.cap);
  if(action==='forge'&&chosen<0)msg='Reforged! Your weapon can hit any rank.';
  if(action==='equip')msg=weaponName()+' equipped. <em>Any rank.</em>';
  if(action==='store')msg='Stored <em>+'+state.pocket+' HP</em>. Tap the bottle to drink.';
  if(action==='sip')msg='<em class="gain">+'+delta+' HP</em>. Pocket empty.';
  if(action==='shield')msg=state.armed?'Shield armed. Blocks up to <em>4 damage</em>.':'Shield saved for later.';
  if(action==='crystal')msg='Crystal used. '+weaponName()+' strength <em>'+V.base(state)+'</em>.';
  if(action==='scroll')msg='Scroll used. Card sent to the bottom.';
  if(action==='drink')msg=delta?'<em class="gain">+'+delta+' HP</em>. Potion used.':'Potion spent. No health gained.';
  if(action==='fist'||action==='blade')msg=info(old)[0]+' slain. '+(delta?'<em class="ouch">−'+(-delta)+' HP</em>.':'<em class="gain">No damage.</em>');
  if(prev!==V.floor(state))msg=state.deck.length?'Room '+V.floor(state)+'. Choose <em>3 cards</em>.':'Final room! Resolve <em>both cards</em>.';
  if(V.arcade(state)&&state.score>oldScore&&state.status==='active'){
    msg='<em>+'+(state.score-oldScore)+' pts</em> · '+(prev!==V.floor(state)?'Room '+V.floor(state):delta?'Lost '+(-delta)+' HP':'No damage');
  }
  if((hadGuard&&!state.guard)||(hadAmbush&&!state.ambush))msg=V.heroes[state.hero].skill+' spent. '+(delta?'Lost '+(-delta)+' HP.':'<em class="gain">No damage.</em>');
  if(hadShield&&!state.item)msg='Shield spent. '+(delta?'Lost '+(-delta)+' HP.':'<em class="gain">No damage.</em>');
  if(state.status==='camp'){render();tone('camp');open('camp');return}
  if(!V.active(state)){
    V.recordRun(stats,state);
    msg='';tone(state.status);
  }else tone(action);
  render(chosen>=0?undefined:msg);
  if(delta<0){$('life').classList.remove('nudge');void $('life').offsetWidth;$('life').classList.add('nudge')}
  $('live').textContent=state.hp+' HP, room '+V.floor(state)+', '+state.deck.length+' in deck.'+(state.trap?' Trap ahead.':'');
  if(!V.active(state))open('end');
 }
 $('actions').onclick=e=>{let b=e.target.closest('[data-act]');if(b)act(b.dataset.act)};
 function details(title,content){return '<details><summary>'+title+'</summary>'+content+'</details>'}
 function rules(){
   return '<p>Clear 15 rooms with at least 1 HP. Tap a card to preview it. Tap again to put it back.</p>'+
   details('Arcade and Classic','<p>Choose an Arcade class and start with a strength 5 sword. Tap your portrait or equipped weapon for your skill, gear and relics. Classic starts unarmed and has swords only, with no classes or campfires.</p><p>The circular arrow starts a new run. Each mode has its own records. Older runs and retries keep their original rules.</p>')+
   details('Class skills','<p>Passives work automatically. Skills cost no pick. Use a skill in room 1 and it recharges in room 6. Fleeing never advances the counter. Armed skills last until triggered and cannot stack.</p>'+
     Object.values(V.heroes).map(h=>'<p><strong>'+h.name+'</strong> · '+h.passive+' <strong>'+h.skill+'</strong> · '+h.effect+'</p>').join(''))+
   details('Campfires and relics','<p>After rooms 5 and 10, take one reward. Rest for up to 5 HP, restore a spent Reforge or sharpen your weapon for +1 strength until replaced. Sharpening keeps your limit.</p><p>In a class run you can instead take a relic until the run ends. You always get a second chance to decline a curse.</p>'+
     Object.entries(V.relics).map(([id,r])=>'<p><strong>Room '+r.room+' · '+r.name+'</strong> · '+relicText(id)+'</p>').join(''))+
   details('Pocket potion','<p>In Arcade, select a potion and tap Store to keep up to 5 HP in your pocket or 7 as the Alchemist. Storing costs one pick and works even on a grey potion. Tap the bottle below the cards to drink from your pocket without using a pick. You can only drink once per room, from either source. You can refill an empty pocket.</p>')+
   details('Single-use items','<p>New Arcade runs give you each item once per shuffled set of three. Tap the item below the cards to use it without spending a pick. Choose <strong>Retry this deal</strong> to replay the same cards with the same item, class and weapons.</p><p>The shield blocks up to 4 damage on the next hit that hurts. The crystal adds 2 to your weapon strength until you replace it. The scroll swaps a chosen card with the top of the deck and sends the old card to the bottom.</p>')+
   details('Traps','<p>In Arcade rooms 3, 6, 9, 12 and 14, the first monster in reading order carries a trap. A trap adds 3 damage after weapon protection, or 1 for the Rogue. A staff hit disarms it. The attack buttons show the final HP cost. Bulwark blocks before the shield.</p><p>Leave the marked card for the next room, flee or swap it with a scroll to disarm the trap. A room with no monsters has no trap.</p>')+
   details('Rooms and fleeing','<p>Start with 20 HP. Take three of four cards in any order. The one left stays in place for the next room. The bar shows your progress through 15 rooms.</p><p>Flee before taking a card to send all four to the bottom of the deck. You stay on the same room number and must face the next deal. You cannot flee the last room. Clear both final cards to win.</p>')+
   details('Monsters and combat','<p>Spades ♠ and clubs ♣ are monsters. Crossed swords mean your weapon can hit. A broken blade means it cannot. Jacks deal 11 damage, queens 12, kings 13 and aces 14.</p><p>Bare hands preserve your weapon limit. A weapon blocks damage equal to its effective ATK. Select a monster to see the exact cost for each option. Either way, one attack resolves the card. At 0 HP the run ends.</p>')+
   details('Weapons and Reforge','<p>Each diamond ♦ replaces your weapon and resets its limit. The card shows base ATK. Select it to check its special rules. A 7 sword against a 9 costs 2 HP. It can then hit monsters of 9 or lower. Use it against a 4 and the limit falls to 4, even though you took no damage.</p><p>Use a Reforge charge to lift that limit without changing your weapon’s base strength. You start with one charge in each mode. It is usable when the limit is below 14.</p>'+
     Object.values(V.weapons).map(w=>'<p><strong>'+w.name+'</strong> · '+w.effect+'</p>').join(''))+
   details('Potions','<p>Hearts ♥ heal up to 20 HP. Only the first potion you drink each room works, even if you are at full health. Grey potions marked Spent still count as picks and give no health. Leave one for the next room or store it in Arcade.</p>')+
   details('Deck and score','<p>The 44 cards are all 26 black cards and the 2 to 10 of both red suits. The first run opens with a fixed hand, then a shuffled deck. New runs shuffle all 44.</p><p>In Arcade, earn 10 points per monster rank defeated, 50 per room cleared and 10 for each HP left on escape. A fatal attack earns nothing. Your earned points stay on defeat.</p><p>In Classic, win and score your remaining health. Finish on a potion at 20 HP and also score its full value. The highest score is 30. Lose and your score is zero minus the strength of all monsters left in the room and deck.</p>')+
   details('Controls and credits','<p>Use keys 1 to 4 to select a card. Press S for your skill. Escape cancels. Tab and Enter also work. Tap the chart by the score or pick count to open statistics. The speaker toggles sound, the book opens this guide and the circular arrow opens the mode picker.</p><p>'+(local?'Your run and records save automatically in this browser.':'Browser storage is unavailable. Keep this tab open to retain your run.')+'</p><p>Embervault is an original dungeon solitaire game inspired by <a href="https://www.stfj.net/art/2011/Scoundrel.pdf" rel="noopener noreferrer" target="_blank">Scoundrel by Zach Gage and Kurt Bieg (2011)</a>. Version 2.0.0.</p>')+
   button('close','Back to game','','gold');
 }
 function usePanel(pic,description,action='',label=''){
   const confirm=action&&V.active(state);
   return '<div class="supply">'+icon(pic)+'<p>'+description+'</p></div>'+
     (confirm?'<div class="flex">'+button('close','Cancel')+button(action,label,'','gold')+'</div>':button('close','Back to game','','gold'));
 }
 function pocket(){
   const s=state,amount=V.pocketHeal(s);
   if(!V.arcade(s))return usePanel('potion',s.drank?'You have used the potion for this room. Leave a spare heart for the next room.':'Drink one potion per room to recover up to 20 HP. Classic has no pocket.');
   if(!s.pocket)return usePanel('potion','Select a potion, then choose Store. You can keep up to '+V.capacity(s)+' HP for later, even from a grey potion. Storing costs one pick.');
   const hint=s.drank?'You already drank this room. Try again in the next one.':!amount?'You are at full health.':'Heal to '+(s.hp+amount)+' / 20 HP. This uses your potion for the room and costs no pick.';
   return usePanel('potion','Stored +'+s.pocket+' HP. '+hint,amount?'sip':'','Drink +'+amount);
 }
 function tool(){
   const s=state;
   if(!s.item)return usePanel(s.itemCycle.at(-1),'You used your item. Each Arcade deal comes with one shield, crystal or scroll.');
   if(s.item==='shield')return usePanel('shield',s.armed?'Your shield will block up to 4 damage on the next hit that hurts. Lower it to save it for later.':'Block up to 4 damage on the next hit that hurts, including traps. A harmless hit keeps the shield ready. Single use, no pick.','shield',s.armed?'Lower shield':'Arm shield');
   if(s.item==='crystal')return usePanel('crystal','Raise weapon strength from '+V.base(s)+' to '+(V.base(s)+2)+' until you replace it. The rank limit stays the same. Single use, no pick.','crystal','Power up');
   if(!s.deck.length||!V.active(s))return usePanel('scroll','The scroll needs a card in the deck. The deck is empty or the run has ended.');
   const options=s.room.map((c,i)=>{
     if(!c)return '';
     const [name,sprite,palette]=info(c,s);
     const desc=V.trapped(s,i)?'Disarm trap':suits[c[0]];
     return '<button data-act="scroll" data-index="'+i+'" class="swap">'+icon(sprite,'',palette)+
       '<span>'+name+' '+rank(V.val(c))+'<small>'+desc+'</small></span></button>';
   }).join('');
   return '<div class="supply">'+icon('scroll')+'<p>Pick a card to send to the bottom of the deck. Draw its replacement now. Single use, no pick.</p></div>'+
     '<div class="swaps">'+options+'</div>'+button('close','Cancel');
 }
 let statsMode;
 function statistics(){
   const r=stats[statsMode],s=state;
   const tabs=['arcade','classic'].map(m=>'<button data-stats="'+m+'" aria-pressed="'+(statsMode===m)+'">'+modeName(m)+'</button>').join('');
   const table=rows=>'<dl>'+rows.map(([key,value])=>'<div><dt>'+key+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>';
   const now=statsMode===s.mode?'<h3>This run</h3>'+table([['Room',V.floor(s)+' / 15'],['Kills',s.kills],['Damage blocked',s.blocked]]):'';
   return '<div class="modes" role="group" aria-label="Records by mode">'+tabs+'</div>'+now+
     '<h3>Completed runs</h3>'+table([['Runs',r.runs],['Wins',r.won],['Win rate',r.runs?Math.round(1000*r.won/r.runs)/10+'%':'–'],
     ['Best score',r.best??'–'],['Deepest room',r.deepest||'–'],['Total kills',r.kills],['Damage blocked',r.blocked],
     ['Win streak',r.streak],['Best streak',r.longest]])+
     '<small>Saved in this browser. Detailed records start in v1.2.</small>'+button('close','Back to game','','gold');
 }
 function record(mode){
   const r=stats[mode];
   return '<div class="stats">Runs '+r.runs+' · Wins '+r.won+' · Best '+(r.best===null?'–':r.best)+'</div>';
 }
 function heroText(id){
   const h=V.heroes[id];
   return '<div class="traits"><div><b>Passive</b><p>'+h.passive+'</p></div>'+
     '<div><b>'+h.skill+'</b> <small>Every '+h.cooldown+' rooms</small><p>'+h.effect+'</p></div></div>';
 }
 function portrait(id){
   return '<div class="hero-name '+id+'">'+icon(id)+'<strong>'+V.heroes[id].name+'</strong></div>';
 }
 function picker(){
   const arcade=selectedMode==='arcade';
   const tabs=['arcade','classic'].map(mode=>'<button data-mode="'+mode+'" aria-pressed="'+(selectedMode===mode)+'">'+modeName(mode)+'</button>').join('');
   const party=Object.entries(V.heroes).map(([id,h])=>'<button data-hero="'+id+'" aria-label="'+h.name+'" title="'+h.name+'" aria-pressed="'+(selectedHero===id)+'">'+icon(id)+'</button>').join('');
   const preview=arcade?'<div class="party" role="group" aria-label="Choose a class">'+party+'</div>'+
     '<div aria-live="polite">'+portrait(selectedHero)+heroText(selectedHero)+'</div>':
     '<div class="intro">'+icon('fist')+'<p>Start unarmed. One Reforge, no classes or campfires. Survive to score your remaining HP.</p></div>';
   const opening=state.choosing;
   return '<div class="modes" role="group" aria-label="Choose mode">'+tabs+'</div>'+preview+
     (opening?(arcade?'<small>Tap your portrait during play to use your skill.</small>':''):record(selectedMode))+
     (!opening&&V.active(state)?'<small>Starting a new run replaces this one.</small>':'')+
     '<div class="flex">'+(opening?'':button('close','Cancel'))+button('fresh',arcade?(opening?'Play as '+V.heroes[selectedHero].name:'Start run'):'Start Classic','','gold')+'</div>';
 }
 function relicText(id){
   const r=V.relics[id];
   return r.effect+(r.curse?' <span class="ouch">Curse · '+r.curse+'</span>':'');
 }
 function sheet(){
   const s=state,h=V.heroes[s.hero],hint=V.powerHint(s),room=V.floor(s)+h.cooldown;
   const preview=s.hero==='alchemist'?'Heal to '+Math.min(20,s.hp+3)+' HP':s.hero==='mage'?'Raise limit to '+Math.min(14,s.cap+4):
     s.hero==='necromancer'?'Pay 3 HP · '+(s.hp-3)+' left':'Arm '+h.skill;
   const label=s.guard||s.ambush?h.skill+' armed':s.blood?'Blood pact active':hint;
   const action=hint?'<div class="power-note">'+label+(label!==hint&&V.cooldown(s)?' · '+hint:'')+'</div>':
     button('power',preview,'','gold',room>15?'Last use this run':'Ready again in room '+room);
   const loot=s.relics.map(id=>'<div class="kit">'+icon(id)+'<div><b>'+V.relics[id].name+'</b><small>'+relicText(id)+'</small></div></div>').join('');
   return portrait(s.hero)+heroText(s.hero)+action+
     '<div class="kit">'+icon(kind())+'<div><b>'+weaponName()+' · '+V.base(s)+' ATK</b><small>'+V.weapons[kind()].effect+'</small></div></div>'+
     loot+button('close','Back to game');
 }
 function camp(){
   const r=V.rewards(state);
   const row=(id,pic,title,note,enabled)=>'<button data-reward="'+id+'" class="reward" '+(enabled?'':'disabled')+'>'+
     icon(pic)+'<span><b>'+title+'</b><small>'+note+'</small></span></button>';
   const offers=Object.keys(V.relics).filter(id=>r[id]).map(id=>row(id,id,V.relics[id].name,relicText(id),true)).join('');
   return '<div class="fire">'+icon('fire')+'</div><h2 id="heading">Campfire</h2>'+
     '<p>Room '+V.floor(state)+' cleared · '+state.hp+' / 20 HP</p><p>Choose one reward</p>'+
     row('heal','heart','Rest',r.heal?'Heal '+r.heal+' HP to reach '+(state.hp+r.heal)+' / 20':'Already at full health',r.heal)+
     row('recharge','anvil','Recharge Reforge',r.recharge?'Restore one spent charge':'Charge still available',r.recharge)+
     row('upgrade',kind(),'Sharpen '+kind(),'Strength '+V.base(state)+' to '+(V.base(state)+1)+' until replaced',true)+
     (offers?'<h3>Relics · Last until the run ends</h3>'+offers:'<small>Sharpening keeps your current rank limit.</small>');
 }
 function end(){
   const won=state.status==='won';
   let detail;
   if(won)detail=V.arcade(state)?state.hp+' HP · Includes '+state.bonus+' escape points':state.hp+' HP'+(state.bonus?' + '+state.bonus+' final potion bonus.':' remaining.');
   else detail='Room '+V.floor(state)+' · '+state.cleared+' / 44 cards'+(V.arcade(state)?'':'<br>'+(-state.score)+' monster damage left.');
   detail+='<br>'+state.kills+' kills · '+state.blocked+' blocked';
   return '<div class="end">'+icon(won?'sword':'skull')+'<div class="score">'+state.score+' pts</div><p>'+(state.hero?V.heroes[state.hero].name:modeName(state.mode))+' · '+detail+'</p>'+record(state.mode)+'</div>'+
     button('new','New run','restart','gold')+button('repeat','Retry this deal')+button('stats','Statistics','runes');
 }
 function open(page){
   modalPage=page;
   let title,body;
   if(page==='hero'){title='Arcade';body=sheet()}
   if(page==='stats'){title='Statistics';statsMode=state.mode;body=statistics()}
   if(page==='pocket'){title=V.arcade(state)?'Pocket potion':'Potions';body=pocket()}
   if(page==='tool'){title=itemNames[state.item]||'Item used';body=tool()}
   if(page==='guide'){title='How to play';body=rules()}
   if(page==='forge'){
    title=state.forged?'Reforge spent':'Reforge';
    body=state.forged?'<p>Equip a new weapon to clear the limit.'+(V.arcade(state)&&V.floor(state)<=10?' You can recharge at the next campfire.':'')+'</p>':'<p>Spend your charge to reset your weapon’s limit so it can hit any monster. Its strength stays the same.</p>';
    if(V.canForge(state)){
      body+='<p>Clear the current limit of '+state.cap+'?</p><div class="flex">'+button('close','Cancel')+button('confirm','Reforge','','gold')+'</div>';
    }else{
      if(!state.forged)body+='<p>'+(state.sword?'Your weapon can already hit any monster.':'Equip a sword and defeat a monster below rank 14 to unlock Reforge.')+'</p>';
      body+=button('close','Back to game','','gold');
    }
   }
   if(page==='restart'){selectedMode=state.mode;selectedHero=state.hero||'knight';title=state.choosing?'Choose your hero':'New run';body=picker()}
   if(page==='end'){title=state.status==='won'?'Vault cleared!':'You fell';body=end()}
   $('inside').className='view-'+page;
   const close=state.choosing?'':'<button class="close" data-act="close" aria-label="Close">×</button>';
   $('inside').innerHTML=page==='camp'?camp():close+'<h2 id="heading">'+title+'</h2><div id="content">'+body+'</div>';
   if(!dialog.open)dialog.showModal();
   dialog.scrollTop=0;
 }
 dialog.oncancel=e=>{if(modalPage==='camp'||state.choosing)e.preventDefault()};
 dialog.onclick=e=>{
   if(e.target===dialog){
     if(modalPage==='camp'||state.choosing)return;
     const r=dialog.getBoundingClientRect();
     if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
     return;
   }
   const b=e.target.closest('button');if(!b||b.disabled)return;
   if(b.dataset.stats){
     statsMode=b.dataset.stats;
     $('content').innerHTML=statistics();
     $('content').querySelector('[aria-pressed=true]').focus({preventScroll:true});
     return;
   }
   if(b.dataset.hero){
     selectedHero=b.dataset.hero;
     $('content').innerHTML=picker();
     $('content').querySelector('[data-hero][aria-pressed=true]').focus({preventScroll:true});
     tone('pick');return;
   }
   if(b.dataset.mode){
     selectedMode=b.dataset.mode;
     $('content').innerHTML=picker();
     $('content').querySelector('[aria-pressed=true]').focus({preventScroll:true});
     tone('pick');return;
   }
   if(b.dataset.reward){
     const id=b.dataset.reward;
     if(V.relics[id]?.curse&&!b.hasAttribute('data-accept')){
       $('inside').innerHTML='<div class="fire">'+icon(id)+'</div><h2 id="heading">'+V.relics[id].name+'</h2>'+
         '<p>Lasts until the run ends</p><p>'+relicText(id)+'</p><div class="flex">'+button('back','Back')+
         '<button class="control danger" data-accept data-reward="'+id+'"><b>Take curse</b></button></div>';
       dialog.scrollTop=0;$('inside').querySelector('[data-act="back"]').focus();return;
     }
     if(!V.rest(state,b.dataset.reward))return;
     dialog.close();guardUntil=performance.now()+325;
     tone(b.dataset.reward==='heal'?'drink':b.dataset.reward==='upgrade'?'equip':'forge');
     render('Room '+V.floor(state)+'. Choose <em>3 cards</em>.');
     return;
   }
   const action=b.dataset.act;
   if(action==='back'){open('camp');$('inside').querySelector('[data-reward]:enabled').focus();return}
   if(action==='stats'){open('stats');$('content').querySelector('[aria-pressed=true]').focus();return}
   if(action==='new'){open('restart');$('content').querySelector('[aria-pressed=true]').focus();return}
   dialog.close();
   if(action==='scroll')chosen=Number(b.dataset.index);
   if(['shield','scroll','crystal','sip','power'].includes(action)){commit(action);return}
   if(action==='confirm'&&modalPage==='forge')commit('forge');
   if(action==='fresh'||action==='repeat'){
     if(action==='repeat')state=V.retry(state);
     else {
       if(state.choosing){
         if(selectedMode==='classic')state=V.fresh(false,state.initial,'classic');
       }else state=V.fresh(false,null,selectedMode,state);
       if(V.arcade(state))V.enlist(state,selectedHero);
     }
     chosen=-1;guardUntil=performance.now()+325;
     $('live').textContent=modeName(state.mode)+' run, 20 HP.';
     tone('new');render();
   }
 };
 document.addEventListener('keydown',e=>{
   if(e.repeat||dialog.open||e.ctrlKey||e.altKey||e.metaKey)return;
   if(['1','2','3','4'].includes(e.key))choose(+e.key-1);
   if(e.key==='Escape'&&chosen>=0)choose(chosen);
   if(e.key==='?')open('guide');
   if(e.key.toLowerCase()==='s'&&state.hero)open('hero');
 });
 volume();render();
 if(state.choosing)open('restart');
 else if(state.status==='camp')open('camp');
 else if(!V.active(state))open('end');
})();
