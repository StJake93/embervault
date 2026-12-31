'use strict';
(()=>{
 const $=id=>document.getElementById(id), V=Vault, {icon,emblem,info}=Pixels;
 const version=document.querySelector('meta[name=version]').content;
 const {rank}=Preview;
 const suits={S:'spades',C:'clubs',D:'diamonds',H:'hearts'};
 const key='embervault.run.v1';
 const itemNames={shield:'Shield',crystal:'Crystal',scroll:'Scroll'};
 const modes=['arcade','infinite','classic'];
 const gameMode=s=>s.endless?'infinite':s.mode;
 const modeName=mode=>mode[0].toUpperCase()+mode.slice(1);
 let file,local=true,raw=null,welcome=false;
 try{
   raw=localStorage.getItem(key);file=JSON.parse(raw);
   welcome=(!file||file.state?.choosing)&&!localStorage.getItem(key+'.intro');
 }catch{local=false;welcome=true}
 const profile=Saves.read(file);
 $('storage-warning').hidden=local;
 let {state,stats,sound}=profile;
 let selectedMode=gameMode(state),selectedHero=state.hero||'knight';
 const kind=()=>state.weapon||'sword';
 const weaponName=()=>V.weapons[kind()].name;
 function save(){
   if(practice)return false;
   Object.assign(profile,{state,chosen,sound});
   Saves.retire(profile);
   if(!local)return false;
   try{
     if(localStorage.getItem(key)!==raw){location.reload();return false}
     const data=JSON.stringify(profile);
     localStorage.setItem(key,data);raw=data;
     return true;
   }catch{
     local=false;$('storage-warning').hidden=false;
     const edition=$('home').querySelector('.edition');
     if(edition)edition.textContent='Not saving · Keep this tab open';
     return false;
   }
 }
 // A stale tab must not overwrite a newer run or revive a fallen Classic hero.
 window.addEventListener('storage',e=>{if(e.key===key&&e.newValue!==raw)location.reload()});
 function motion(){document.body.classList.toggle('still',profile.still)}
 let chosen=profile.chosen, lastStrike='', timer,context, modalPage='',guardUntil=0;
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

 $('guide').innerHTML=icon('book');$('pause').innerHTML=icon('pause');
 function volume(){
   $('audio').innerHTML=icon(sound?'sound':'quiet');
   $('audio').title='Turn sound '+(sound?'off':'on');
   $('audio').setAttribute('aria-label',$('audio').title);
 }
 $('audio').onclick=()=>{sound=!sound;volume();tone('pick');save()};
 $('guide').onclick=()=>showGuide(Guide.context(state,chosen));
 $('pause').onclick=()=>open('pause');
 $('boss').onclick=()=>open('boss');
 $('mode').onclick=()=>open(state.hero?'hero':'restart');
 $('stock').onclick=()=>open('deck');
 $('points').onclick=()=>open('stats');
 $('tool').onclick=()=>open('tool');
 $('potion').onclick=()=>open('pocket');
 const motes=Array.from({length:38},()=>{
     const w=1+Math.floor(Math.random()*3);
     return '<i style="left:'+Math.random()*99+'%;width:'+w+'px;height:'+w+'px;animation-duration:'+(Math.random()*9+4)+'s;animation-delay:-'+Math.random()*10+'s"></i>';
 }).join('');
 $('embers').innerHTML=motes;
 function pattern(s){
   return '<span class="beats">'+V.boss(s).pattern.map((hit,i)=>
     '<b class="'+(i===s.took?'now':i<s.took?'past':'')+'">'+(hit?'+'+hit:'0')+'</b>').join('')+'</span>';
 }
 function scenery(s){
   const boss=V.boss(s),chapter=V.journey(s)?V.chapter(s):null;
   const zone=chapter?.id||'';
   if(document.body.dataset.zone!==zone){
     document.body.dataset.zone=zone;
     $('terrain').innerHTML=chapter?icon(chapter.scene).repeat(2):'';
   }
   $('title').hidden=!!boss;
   $('boss').hidden=!boss;
   if(boss){
     const current=V.strike(s),next=boss.pattern[s.took+1];
     const picks=V.left(s),hint=picks===2&&V.floor(s)===15?'Take both':picks+' left';
     const later=next===undefined?'Last pick':'Next +'+next;
     const label='Boss · '+boss.boss+' · '+hint+' · Strike +'+current+' · '+later;
     $('boss').innerHTML=icon(boss.id)+'<span class="foe"><small>Boss · '+hint+'</small>'+boss.boss+'</span>'+
       '<span class="forecast"><b>Strike +'+current+'</b><small>'+later+'</small></span>';
     $('boss').setAttribute('aria-label',label+'. Show pattern');
   }else if(chapter){
     let label=$('title').querySelector('small');
     if(!label)label=$('title').appendChild(document.createElement('small'));
     label.textContent=chapter.name+(s.endless?' · Infinite'+(s.lap?' +'+s.lap:''):'');
   }else $('title').querySelector('small')?.remove();
 }
 function hud(){
  const s=state;
  $('life').innerHTML=icon('heart')+'<div class="hp"><div class="numbers">'+s.hp+'<small> / 20 HP</small></div><div class="healthbar" aria-hidden="true">'+Array.from({length:10},(_,i)=>'<i class="'+(2*i+2<=s.hp?'full':2*i+1===s.hp?'half':'')+'"></i>').join('')+'</div></div>';

  scenery(s);
  const room=V.floor(s);
  const complete=room-(s.status==='won'||s.status==='camp'?0:1);
  $('floor').innerHTML='<span class="room">'+(s.endless?'DEPTH '+V.depth(s):'ROOM '+String(room).padStart(2,'0')+'<small> / 15</small>')+'</span>'+
    '<span class="progress" aria-label="'+complete+' of 15 rooms cleared">'+
    Array.from({length:15},(_,i)=>'<i class="'+(V.journey(s)&&i%5===4?'gate ':'')+(i<complete?'done':i===room-1?'current':'')+'"></i>').join('')+'</span>';
  const hero=V.heroes[s.hero],hint=V.powerHint(s);
  if(s.endless&&s.lap)$('floor').insertAdjacentHTML('beforeend','<small class="scaling">Monsters +'+s.lap+'</small>');
  const power=s.reserve?'Stored':s.distort?s.distort+(s.distort===1?' hit':' hits'):
    s.uses!==undefined?s.uses+' left':s.guard||s.ambush?'Armed':s.blood?'Pact':V.cooldown(s)?
    (s.readyAt>15?'Spent':'Rm '+V.roomNumber(s,s.readyAt)):!hint?'Ready':s.hero==='paladin'?'No target':s.hero==='alchemist'?'Full HP':s.hero==='mage'?'Any rank':'Low HP';
  $('mode').className=hero?'portrait '+(s.guard||s.ambush||s.blood||s.distort||s.reserve?'charged':V.cooldown(s)?'waiting':''):'';
  $('mode').innerHTML=hero?icon(s.hero)+'<span>Skill<small>'+power+'</small></span>':V.arcade(s)?'Classes':'Classic';
  $('mode').title=hero?hero.name+' · '+hero.skill+' · '+(hint||power):'Choose a mode for a new run';
  $('mode').setAttribute('aria-label',hero?$('mode').title:modeName(gameMode(s))+' mode. Choose a class or mode for a new run');
  const score=V.arcade(s)||!V.active(s);
  const points=score?V.points(s):s.took+' / '+(room===15?2:3);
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
  const inventory=$('inventory');
  inventory.hidden=!s.hero;
  inventory.classList.remove('earned');
  if(s.hero){
    const rows=inventoryRows(s);
    inventory.setAttribute('aria-label','Inventory · '+rows.map(row=>row[1]).join(' · '));
    inventory.innerHTML='<span class="bag">'+icon('chest')+'Inventory</span>'+
      rows.filter(row=>row[3]).map(([pic,title,,group])=>'<span class="'+group+'">'+icon(pic)+'<b>'+title+'</b></span>').join('');
  }
  const stock=$('stock');
  stock.disabled=!V.arcade(s);
  stock.title=stock.disabled?'':'View remaining cards';
  stock.setAttribute('aria-label',s.deck.length+' in deck'+(stock.disabled?'':'. View remaining card counts'));
  stock.innerHTML=icon('deck')+'<span class="numbers">'+s.deck.length+'<small>In deck</small></span>';
 }
 function equipAttack(s,n){return V.base({...s,sword:n,blood:false})}
 function card(c,i,view=state){
  const [name,sprite,pal]=info(c,view),n=V.rank(view,c),red=!V.monster(c);
  const label=c[0]==='D'?equipAttack(view,n)+' ATK':c[0]==='H'?'+'+V.potionValue(view,c)+' HP':'Rank '+n;
  const spent=c[0]==='H'&&view.drank;
  const able=!red&&V.canHit(view,c);
  const note=red?(spent?'Potion spent':''):(able?'Weapon usable':view.sword?'Above weapon limit':'No weapon');
  const badge=red?'':'<span class="match '+(able?'usable':'locked')+'" title="'+note+'">'+icon(able?'crossed':'broken')+'</span>';
  const trap=V.trapped(view,i);
  const ribbon=trap?'<span class="trap-banner">'+icon('spikes')+'Trap +'+V.hazard(view,i)+'</span>':'<span class="rule"></span>';
  const describe=name+', '+rank(n)+' of '+suits[c[0]]+', '+(spent?'0 HP':label)+(note?', '+note:'')+(trap?', trap adds '+V.hazard(view,i)+' damage':'');
  return '<button class="card '+sprite+'-card '+(red?'red':'')+(spent?' spent':'')+(trap?' trapped':'')+'" aria-label="'+describe+'" aria-pressed="false" data-slot="'+i+'">'+
  '<span class="cut"></span><span class="back"></span><span class="face">'+
  '<span class="corners">'+Pixels.faceRank(n)+icon(c[0],'suit')+'</span>'+badge+'<i class="glint g1"></i><i class="glint g2"></i><i class="glint g3"></i>'+
  '<span class="art">'+icon(sprite,sprite,pal)+'</span>'+ribbon+
  '<span class="identity"><b>'+name+'</b><small>'+(spent?'Spent':label)+'</small></span></span></button>';
 }
 function cardMarker(c,i){
   if(!c)return '';
   const n=V.rank(state,c);
   if(c[0]==='D')return [n,V.weaponFor(state,c),equipAttack(state,n)].join(':');
   if(c[0]==='H')return [n,V.potionValue(state,c),state.drank].join(':');
   return [n,V.hazard(state,i),V.canHit(state,c)?'ready':state.sword?'limited':'unarmed'].join(':');
 }
 function hand(){
   if(!$('hand').children.length)$('hand').innerHTML='<div class="slot"></div>'.repeat(4);
   const locked=V.outOfReach(state,chosen);
   state.room.forEach((c,i)=>{
    const el=$('hand').children[i];
    const changed=el.dataset.card!==String(c);
    const marker=cardMarker(c,i);
    if(changed||el.dataset.marker!==marker){
      el.dataset.card=String(c);el.dataset.marker=marker;el.innerHTML=c?card(c,i):'';
      if(c&&changed){const b=el.firstElementChild;b.classList.add('dealt');b.style.animationDelay=i*30+'ms';b.onanimationend=()=>{b.classList.remove('dealt');b.style.animationDelay=''};}
    }
    if(c){
      const risk=locked.includes(c);
      el.firstElementChild.classList.toggle('at-risk',risk);
      if(risk)el.firstElementChild.setAttribute('aria-description','Out of reach after the selected weapon hit');
      else el.firstElementChild.removeAttribute('aria-description');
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
      (sword?'Limit '+(cap??14):'No weapon')+'</small></span>'+(hero?'</button>':'</div>');
 }
 function attack(which,value){
   const lethal=state.hp<=value,blade=which==='blade';
   const cost=V.forecast(state,chosen);
   const cheaper=cost.blade!==null&&value<(blade?cost.fist:cost.blade);
   const recommend=cheaper&&(!blade||!V.outOfReach(state,chosen).length);
   return button(which,blade?'Use '+kind():'Bare hands',blade?kind():'fist',lethal?'danger':recommend?'gold':'',(value?'−':'')+value+' HP'+(lethal?' · Fatal':''));
 }
 function panel(message=''){
  clearTimeout(timer);
  const s=state,c=s.room[chosen],n=c?V.rank(s,c):0,opts=V.forecast(s,chosen);
  let output=gear(),line='',detail='',extra='';
  if(s.status==='camp'){
   line=V.journey(s)?'Spend your Embers.':'Choose a campfire reward.';
   output+=button('camp','Campfire','fire','gold');
  }else if(!V.active(s)){
   line=s.status==='won'?'The vault is clear.':'Your journey ends here.';
   output+=button('end','Score')+button('new','New Game','crossed','gold');
  } else if(!c){
    const count=V.left(s);
    if(s.deck.length){
      line=count===3?'Choose <em>3 cards</em>.':'Choose <em>'+count+' more</em>.'+(s.drank?' Potion used.':'');
    }else line=count===2?'Final room. Take <em>both cards</em>.':'Take the <em>last card</em> to escape.';
    output+=button('forge',s.forged?'Reforged':'Reforge','anvil',V.canForge(s)?'':'dim')+
        button('flee','Flee room','boot',V.canFlee(s)?'':'dim',Preview.fleeReason(s));
  } else if(c[0]==='H'){
    line=s.drank?'Potion already used. This one gives <em>0 HP</em>.':opts.drink?'Heal to <em class="gain">'+(s.hp+opts.drink)+' / 20 HP</em>.':'Full health. This spends your potion.';

    if(opts.store){
      line=s.drank?'Healing used. Store for another room.':!opts.drink?'Full health. Store this potion for later.':'Store for later or heal to <em>'+(s.hp+opts.drink)+' / 20 HP</em>.';
    }
    const wasted=V.potionValue(s,c)-opts.drink;
    if(!s.drank&&wasted)line=(opts.drink?'Heal to <em>20/20</em>':'Full health')+' · '+wasted+' HP wasted';
    if(!V.arcade(s)&&s.cleared===43&&s.hp+opts.drink===20)line+=' · +'+n+' pts';
    const storing=opts.store&&!opts.drink;
    output+=opts.store?button('store','Store','potion',storing?'gold':'','+'+opts.store+' HP'):button('cancel','Cancel');
    output+=button('drink',s.drank?'Discard':'Drink','potion',storing?'':'gold',s.drank?'0 HP':'+'+opts.drink+' HP');
  } else if(c[0]==='D'){
    const id=V.weaponFor(s,c);
    const {atk,delta,worse}=Preview.compare(s,chosen);
    const lost=Preview.lost(s);
    line=(s.sword?V.base(s)+' → ':'')+'<em class="'+(delta<0?'ouch':'gain')+'">'+atk+' ATK</em> · Limit '+(s.cap&&s.cap!==14?s.cap+' → ':'')+'14';
    if(lost.length)extra='Lose '+lost.join(' and ');
    else if(s.hero==='artificer')extra=s.firepower?'Firepower stays ready':'Firepower resets';
    detail='Compare';
    output+=button('cancel','Cancel')+button('equip','Equip',id,worse?'':'gold',atk+' ATK');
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
    const locked=V.outOfReach(s,chosen);
    if(locked.length)extra='Locks '+locked.map(card=>Preview.short(s,card)).join(', ');
    else extra=[s.guard&&'Bulwark',s.armed&&'Shield',s.distort&&'Distort',s.ambush&&'Ambush',opts.smite===0&&'Smite ready'].filter(Boolean).join(' + ');
    detail='Damage';
  }
  if(!c&&V.boss(s)){
    if(V.floor(s)===15)line=V.left(s)===2?'Final room · <em>Take both cards</em>':'Take the <em>last card</em> to escape.';
    else line=V.strike(s)?'Hearts and diamonds dodge <em>+'+V.strike(s)+'</em>':'<em>No strike</em> on this pick';
  }
  const carry=Preview.carry(s,chosen);
  if(carry)extra=carry;
  const text='<span>'+line+(extra?'<small>'+extra+'</small>':'')+'</span>';
  const prompt=detail?'<button data-preview aria-haspopup="dialog">'+text+'<b>'+detail+' ›</b></button>':text;
  $('actions').innerHTML=output;
  $('prompt').classList.toggle('inspect',!!detail);
  $('prompt').innerHTML=message?'<span>'+message+'</span>':prompt;
  if(message)timer=setTimeout(()=>{$('prompt').innerHTML=prompt},1700);
 }
 $('prompt').onclick=e=>{if(e.target.closest('[data-preview]'))open('details')};
 function render(message){hud();hand();panel(message);save()}
 function choose(i){
   if(!V.active(state)||!state.room[i]||dialog.open)return;
   chosen=chosen===i?-1:i;
   tone(chosen===-1?'back':'pick');hand();panel();save();
 }
 $('hand').onclick=e=>{const card=e.target.closest('[data-slot]');if(card)choose(Number(card.dataset.slot))};
 function act(action){
   if(!practice&&(action==='flee'||action==='forge') && performance.now()<guardUntil)return;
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
 function commit(action,target=chosen){
  const before=state.hp,prev=V.floor(state),old=state.room[target],oldScore=state.score;
  const foe=V.boss(state),strike=V.strike(state),picked=state.cleared;
  const spentForge=state.forged,hadShield=state.armed,hadGuard=state.guard,hadAmbush=state.ambush;
  if(!V.move(state,action,target))return;
  if(!['forge','shield','crystal','sip','power','supply'].includes(action)){chosen=-1;guardUntil=performance.now()+325}
  let msg,unlocked;
  const delta=state.hp-before;
  if(action==='smite'&&!V.monster(old))msg=info(old,state)[0]+' discarded. One pick used.';
  if(action==='flee')msg='Room fled. You must face these cards.';
  if(action==='power'||action==='supply'){
    const effect=state.hero==='assassin'?(state.reserve?'Dagger stored':'Dagger equipped'):
      state.hero==='artificer'?'Ranks swapped':state.distort?state.distort+' hits left':
      state.guard||state.ambush?'Armed':state.blood?'−3 HP, +3 ATK':
      delta?'Healed '+delta+' HP':'Limit raised to '+state.cap;
    msg='<em>'+V.heroes[state.hero].skill+'</em> · '+effect;
  }
  if(action==='forge'&&chosen<0)msg='Reforged! Your weapon can hit any rank.';
  if(action==='equip')msg=weaponName()+' equipped. <em>Any rank.</em>';
  if(action==='store')msg='Stored <em>+'+state.pocket+' HP</em>. Tap the bottle to drink.';
  if(action==='sip')msg='<em class="gain">+'+delta+' HP</em>. Pocket empty.';
  if(action==='shield')msg=state.armed?'Shield armed. Blocks up to <em>4 damage</em>.':'Shield saved for later.';
  if(action==='crystal')msg='Crystal used. '+weaponName()+' strength <em>'+V.base(state)+'</em>.';
  if(action==='scroll')msg=V.rebalanced(state)?'Scroll used. Card moved halfway down.':'Scroll used. Card sent to the bottom.';
  if(action==='drink')msg=delta?'<em class="gain">+'+delta+' HP</em>. Potion used.':'Potion spent. No health gained.';
  if(action==='fist'||action==='blade')msg=info(old,state)[0]+' slain. '+(delta?'<em class="ouch">−'+(-delta)+' HP</em>.':'<em class="gain">No damage.</em>');
  if(prev!==V.floor(state))msg=state.deck.length?'Room '+V.depth(state)+'. Choose <em>3 cards</em>.':'Final room! Resolve <em>both cards</em>.';
  if(V.arcade(state)&&state.score>oldScore&&state.status==='active'){
    msg='<em>+'+(state.score-oldScore)+' pts</em> · '+(prev!==V.floor(state)?'Room '+V.depth(state):delta?'Lost '+(-delta)+' HP':'No damage');
  }
  if((hadGuard&&!state.guard)||(hadAmbush&&!state.ambush))msg=V.heroes[state.hero].skill+' spent. '+(delta?'Lost '+(-delta)+' HP.':'<em class="gain">No damage.</em>');
  if(hadShield&&!state.item)msg='Shield spent. '+(delta?'Lost '+(-delta)+' HP.':'<em class="gain">No damage.</em>');
  if(prev===14&&V.floor(state)===15&&spentForge&&!state.forged)msg='Take both · <em>Reforge restored</em>';
  lastStrike='';
  if(foe&&state.cleared>picked){
    const dodged=action==='smite'||!V.monster(old);
    lastStrike=(dodged?'Dodged +'+strike:strike?'Strike +'+strike:'No strike')+' · '+(delta?Preview.sign(delta)+' HP':'0 HP lost');
    msg=lastStrike;
  }else if(V.boss(state)&&prev!==V.floor(state)){
    msg=V.floor(state)===15?'Take both · '+(spentForge?'Reforge restored':'Final room'):'<em>Boss</em> · '+V.boss(state).boss;
  }
  if(practice&&!lessonStep()&&(!V.active(state)||V.floor(state)!==practice.room)){
    render();finishCourse(!state.hp);return;
  }
  if(state.status==='camp'){render();tone('camp');open('camp');return}
  if(!V.active(state)){
    if(!practice)unlocked=Saves.finish(profile);
    msg='';tone(state.status);
  }else tone(action);
  render(chosen>=0?undefined:msg);
  if(delta<0){$('life').classList.remove('nudge');void $('life').offsetWidth;$('life').classList.add('nudge')}
  $('live').textContent=lastStrike+' '+(V.boss(state)?$('boss').getAttribute('aria-label')+' ':'')+
    state.hp+' HP, room '+V.depth(state)+', '+state.deck.length+' in deck.'+(state.trap?' Trap ahead.':'');
  if(!V.active(state))open(unlocked?'unlocked':'end');
 }
 $('actions').onclick=e=>{let b=e.target.closest('[data-act]');if(b)act(b.dataset.act)};
 // The start screen is a separate surface. Opening it never deals a card.
 const atHome=()=>$('game').hidden;
 const runInfo=s=>(Saves.earlier(s)?'Earlier rules · ':'')+modeName(gameMode(s))+(s.hero?' · '+V.heroes[s.hero].name:'')+' · '+(s.status==='camp'?'Camp ':s.endless?'Depth ':'Room ')+V.depth(s)+' · '+s.hp+' HP';
 function switchScreen(home){
   $('home').hidden=!home;$('game').hidden=home;
   // Only one wordmark can own the SVG gradient and glyph IDs at a time.
   $('title').innerHTML=home?'':emblem();
   if(!home)$('home').replaceChildren();
   if(home)delete document.body.dataset.zone;
   document.body.classList.toggle('lobby',home);
   window.scrollTo(0,0);
 }
 function welcomeDone(){
   welcome=false;
   try{localStorage.setItem(key+'.intro','seen')}catch{/* Offer again next visit if storage is blocked. */}
 }
 function showHome(){
   dialog.close();clearTimeout(timer);
   switchScreen(true);
   const resume=Saves.ongoing(state)||Saves.canDescend(state),intro=welcome&&!resume;
   const primary=(id,pic,title,gold,note='')=>button(id,title,pic,gold?'gold':'',note);
   const sub=(id,pic,title)=>'<button data-act="'+id+'">'+icon(pic)+'<span>'+title+'</span></button>';
   const fan=['potion','sword','slime'].map(pic=>'<i>'+icon(pic)+'</i>').join('');
   $('home').innerHTML='<div class="crest"><h1>'+emblem()+'</h1><div class="subtitle">Dungeon Solitaire</div>'+
     '<div class="fan" aria-hidden="true">'+fan+'</div></div>'+
     '<div class="home-menu"><div class="primary">'+
     (resume?primary(Saves.canDescend(state)?'descend':'resume',state.hero||'go',Saves.canDescend(state)?(state.endless?'Next vault':'Continue into Infinite'):'Resume Game',true,Saves.canDescend(state)?'Next depth '+(V.depth(state)+1):runInfo(state)):'')+
     primary('new','crossed','New Game',!resume)+primary('load','chest','Saved Games',false)+'</div>'+
     (intro?'<div class="welcome"><button data-course="basics">'+icon('knight')+'<span><small>New here? Try</small>The Basics</span>'+icon('go')+'</button><button data-act="skip">Skip</button></div>':'')+
     '<div class="secondary">'+sub('tutorial','scroll','Tutorial')+sub('guide','book','How to Play')+
     sub('stats','runes','Statistics')+sub('settings','cog','Settings')+'</div>'+
     '<div class="edition">'+(local?'v'+version:'Storage unavailable · Play in this tab only')+'</div></div>';
 }
 function resume(){
   dialog.close();switchScreen(false);guardUntil=0;lastStrike='';
   render();
   if(V.boss(state))$('live').textContent=$('boss').getAttribute('aria-label');
   if(state.status==='camp')open('camp');
   if(Saves.canDescend(state))open('end');
 }
 function pauseMenu(){
   if(practice)return button('close','Continue','','gold')+button('leave','Exit tutorial');
   return '<p class="summary">'+runInfo(state)+'</p>'+button('close','Continue','go','gold')+
     (Saves.ongoing(state)?button('save','Save Game','chest'):'')+button('load','Saved Games','deck')+
     button('new','New Game','crossed')+button('guide','How to Play','book')+button('home','Start screen','restart');
 }
 function settings(){
   const toggle=(id,pic,name,value)=>'<button class="reward setting" data-setting="'+id+'" aria-pressed="'+value+'">'+icon(pic)+'<b>'+name+'</b><span>'+(value?'On':'Off')+'</span></button>';
   return toggle('sound',sound?'sound':'quiet','Sound effects',sound)+toggle('still','fire','Reduce motion',profile.still)+
     '<p class="copy">Motion also follows your device settings. '+(local?'Saves and records stay in this browser.':'Storage is unavailable. Keep this tab open to play.')+'</p>'+
     '<p class="copy credits">Embervault '+version+' · Inspired by <a href="https://www.stfj.net/art/2011/Scoundrel.pdf" target="_blank" rel="noopener noreferrer">Scoundrel</a> by Zach Gage and Kurt Bieg.</p>'+button('close','Done','','gold');
 }
 let slotIndex=-1;
 function slots(saving){
   let html='<p class="copy">'+(saving?'Choose a slot for this snapshot. Resume updates separately.':'Load a snapshot from this browser. Your manual save stays in its slot.')+'</p>';
   html+=profile.slots.map((slot,i)=>{
     const title='Slot '+(i+1),detail=slot?runInfo(slot.state)+(profile.credited.includes(slot.id)&&!slot.state.endless?' · Replay':''):'Empty';
     return '<button class="reward slot-row" data-file="'+i+'" '+((!saving&&!slot)||!local?'disabled':'')+'>'+
       icon(slot?.state.hero||'chest')+'<span><b>'+title+'</b><small>'+detail+'</small></span>'+
       '<em>'+(saving?(slot?'Replace':'Save'):slot?'Load':'')+'</em></button>';
   }).join('');
   if(!local)html+='<p class="copy ouch">Storage unavailable. Check your browser settings.</p>';
   else if((saving&&!V.arcade(state))||profile.slots.some(x=>x?.state.mode==='classic')){
     html+='<p class="copy">A Classic defeat clears every snapshot of that attempt.</p>';
   }
   return html+button('close','Back');
 }
 function confirmSlot(overwrite){
   const slot=profile.slots[slotIndex],target=slot.state;
   return '<div class="supply">'+icon(target.hero||'chest')+'<p>'+runInfo(target)+'</p><p>'+
     (overwrite?'Replace this snapshot with '+runInfo(state)+'?':Saves.canDescend(state)?'Loading replaces your pending descent to depth '+(V.depth(state)+1)+'. You will lose this continuation.':Saves.ongoing(state)?'Loading replaces your current autosave. Manual slots stay intact.':'Continue this saved run?')+
     (!overwrite&&profile.credited.includes(slot.id)&&!target.endless?' This attempt already counted. Replaying leaves your records and unlocks unchanged.':'')+
     '</p></div><div class="flex">'+button('slotsBack','Cancel')+button(overwrite?'write':'read',overwrite?'Replace':'Load game','',overwrite?'danger':'gold')+'</div>';
 }
 function writeSnapshot(){
   const old=profile.slots[slotIndex];
   if(!local||!Saves.writeSlot(profile,slotIndex,modalPage==='overwrite'))return;
   if(!save()){
     profile.slots[slotIndex]=old;open('save');return;
   }
   tone('store');open('saved');
 }
 function tutorials(){
   return '<p class="copy">Practise with a Knight. Your run and records stay untouched.</p>'+
     Object.entries(Lessons.courses).map(([id,c])=>'<button class="reward" data-course="'+id+'">'+icon(c.icon)+
       '<span><b>'+c.name+'</b><small>'+c.intro+(id==='basics'?' 3–5 min.':'')+'</small></span></button>').join('')+
     button('close','Back');
 }
 let topic='contents',exampleStep=0,fromGuide=false;
 function guidePage(){
   const index=Guide.ids.indexOf(topic);
   const courseLink='<button class="practice-link" data-act="tutorial">'+icon('scroll')+'Play tutorials</button>';
   if(index<0){
     return courseLink+'<div class="contents">'+Guide.ids.map((id,i)=>{
       const [name,pic]=Guide.topics[id];
       return '<button data-topic="'+id+'">'+icon(pic)+'<span>'+name+'</span></button>';
     }).join('')+'</div>';
   }
   const [,,copy]=Guide.topics[topic];
   const legacy=!atHome()&&V.arcade(state)&&!V.journey(state);
   const demo=Guide.example(topic,exampleStep,profile.unlocked);
   const picture=(part,i)=>{
     const highlight=i===demo.highlight?' lit':'';
     if(typeof part==='string')return '<span class="sample'+highlight+'">'+icon(part)+'</span>';
     const c=demo.s.room[part];
     return '<div class="slot'+highlight+'" inert>'+(c?card(c,part,demo.s):'')+'</div>';
   };
   const link=(id,label)=>'<button data-topic="'+(id||'contents')+'">'+label+'</button>';
   const prev=Guide.ids[index-1],next=Guide.ids[index+1];
   return '<div class="reader-bar">'+link('contents','Contents')+'<small>'+(index+1)+'/'+Guide.ids.length+'</small>'+courseLink+'</div>'+
     '<div class="example"><div class="diagram count-'+demo.pics.length+(demo.highlight===-1?' lit':'')+'">'+demo.pics.map(picture).join('')+'</div>'+
     '<p aria-live="polite">'+demo.caption+'</p><button class="try" data-act="example">'+demo.label+'</button></div>'+
     '<p class="copy">'+copy+'</p>'+(legacy?'<p class="copy">This saved run uses earlier rules. Start a new Arcade game for the updated rules.</p>':'')+'<div class="turn">'+link(prev,'‹ Previous')+link(next,next?'Next ›':'Contents ›')+'</div>';
 }
 function showGuide(id,step=0){
   topic=id;exampleStep=step;open('guide');
 }
 function dismiss(){
   if(modalPage==='unlocked'){open('end');return}
   if(modalPage==='tutorial'&&fromGuide){showGuide(topic,exampleStep);return}
   if(practice){dialog.close();return}
   if(['overwrite','loadConfirm'].includes(modalPage)){open(modalPage==='overwrite'?'save':'load');return}
   if(!atHome()&&['save','load','saved'].includes(modalPage)&&Saves.ongoing(state)){open('pause');return}
   dialog.close();
   if(!atHome()&&state.status==='camp')open('camp');
 }
 function menuAction(b){
   const a=b.dataset.act;
   if(b.dataset.topic){showGuide(b.dataset.topic);return true}
   if(b.dataset.course){startCourse(b.dataset.course);return true}
   if(b.dataset.setting){
     const id=b.dataset.setting;
     if(id==='sound'){sound=!sound;volume();tone('pick')}
     else{profile.still=!profile.still;motion()}
     save();open('settings');$('inside').querySelector('[data-setting="'+id+'"]').focus();return true;
   }
   if(b.dataset.file!==undefined){
     slotIndex=Number(b.dataset.file);
     if(modalPage==='load')open('loadConfirm');
     else if(profile.slots[slotIndex])open('overwrite');
     else writeSnapshot();
     return true;
   }
   switch(a){
     case 'skip':welcomeDone();showHome();break;
     case 'close':case 'slotsBack':dismiss();break;
     case 'resume':resume();break;
     case 'home':showHome();break;
     case 'save':case 'load':case 'stats':case 'settings':case 'pause':open(a);break;
     case 'read':
       if(Saves.loadSlot(profile,slotIndex)){
         state=profile.state;chosen=profile.chosen;resume();
       }
       break;
     case 'write':writeSnapshot();break;
     case 'tutorial':fromGuide=dialog.open&&modalPage==='guide';open('tutorial');break;
     case 'guide':showGuide(atHome()?'contents':Guide.context(state,chosen));break;
     case 'example':{
       const count=Guide.example(topic,exampleStep,profile.unlocked).count;
       const offset=dialog.scrollTop;
       showGuide(topic,(exampleStep+1)%count);
       dialog.scrollTop=offset;
       $('inside').querySelector('.try').focus({preventScroll:true});break;
     }
     case 'new':open('restart');break;
     case 'leave':exitCourse();break;
     case 'real':exitCourse(true);open('restart');break;
     case 'descend':
       if(Saves.descend(profile)){
         state=profile.state;chosen=-1;
         tone('new');resume();guardUntil=performance.now()+325;
       }
       break;
     case 'fresh':case 'repeat':
       if(!Saves.start(profile,selectedMode,selectedHero,a==='repeat'))break;
       welcomeDone();
       state=profile.state;chosen=-1;
       tone('new');resume();guardUntil=performance.now()+325;
       $('live').textContent=modeName(gameMode(state))+' run, 20 HP.';break;
     default:return false;
   }
   return true;
 }
 $('home').onclick=e=>{const b=e.target.closest('button');if(b)menuAction(b)};
 // A lesson temporarily borrows the board. The live state is held by
 // reference and the persistence path is disabled for the entire lesson.
 let practice=null;
 const training=$('training'),coach=$('coach'),spot=$('spot');
 const lessonStep=()=>practice?.course.steps[practice.index];
 function startCourse(id){
   const origin=practice?.origin||{state,chosen,home:atHome(),sound,lastStrike,
     guide:fromGuide&&modalPage==='tutorial',topic,exampleStep};
   if(practice)exitCourse(true);
   lastStrike='';
   if(welcome)welcomeDone();
   practice={id,course:Lessons.courses[id],index:0,origin};
   dialog.close();switchScreen(false);
   state=Lessons.start(id);chosen=-1;guardUntil=0;
   document.body.classList.add('learning');
   render();teach();
 }
 function clearDirection(){
   practice.target?.removeAttribute('aria-describedby');
 }
 function exitCourse(silent=false){
   clearDirection();
   const origin=practice.origin;
   dialog.close();training.hidden=true;document.body.append(training);
   document.body.classList.remove('learning','exercise');
   practice=null;lastStrike=origin.lastStrike;chosen=origin.chosen;state=origin.state;sound=origin.sound;volume();guardUntil=0;
   if(origin.home)showHome();
   else{switchScreen(false);hud();hand();panel()}
   if(silent)return;
   if(origin.guide)showGuide(origin.topic,origin.exampleStep);
   else if(!origin.home&&state.status==='camp')open('camp');
 }
 function teach(){
   const step=lessonStep(),course=practice.course;
   training.hidden=false;
   if(!step){
     practice.room=V.floor(state);
     document.body.classList.add('exercise');
     $('game').prepend(training);
     spot.hidden=true;
     coach.innerHTML='<strong>Your turn · Take 3</strong><button data-coach="hint">Hint</button><button data-coach="exit">Exit</button>';
     clearTimeout(timer);
     $('prompt').textContent='Your turn. Choose any 3 cards.';
     coach.querySelector('[data-coach="hint"]').focus({preventScroll:true});
     return;
   }
   const root=dialog.open?dialog:$('game');
   root.append(training);
   const target=root.querySelector(step.target);
   if(!target)throw Error('Missing lesson target '+step.target);
   practice.target=target;
   coach.innerHTML='<header><strong>'+course.name+'</strong><span>'+(practice.index+1)+' / '+course.steps.length+'</span>'+
     '<button data-coach="exit">Exit</button></header><div><p id="direction" aria-live="polite">'+step.text+'</p>'+
     (step.read?'<button class="next-step" data-coach="next">Next</button>':'')+'</div>';
   const focus=step.read?coach.querySelector('.next-step'):target;
   focus.setAttribute('aria-describedby','direction');
   focus.focus({preventScroll:true});
   if(target.closest('.offers'))target.scrollIntoView({block:'nearest'});
   if(dialog.open){
     const bounds=dialog.getBoundingClientRect(),rect=target.getBoundingClientRect();
     if(rect.top<bounds.top+8||rect.bottom>bounds.bottom-8)
       dialog.scrollTop+=rect.top-bounds.top-(bounds.height-rect.height)/2;
   }
   spot.hidden=false;
   // Compact or zoomed screens may need a small scroll to reach the action bar.
   const rect=target.getBoundingClientRect();
   if(!dialog.open&&(rect.top<4||rect.bottom>window.innerHeight-4))target.scrollIntoView({block:'nearest'});
   placeCoach();
 }
 function placeCoach(){
   if(!lessonStep()||training.hidden)return;
   const r=practice.target.getBoundingClientRect();
   const height=window.innerHeight;
   Object.assign(spot.style,{left:r.left-3+'px',top:r.top-3+'px',width:r.width+6+'px',height:r.height+6+'px'});
   const above=r.top>height-r.bottom;
   coach.classList.toggle('above',above);
 }
 window.addEventListener('resize',placeCoach);
 document.addEventListener('scroll',placeCoach,true);
 function advanceStep(){
   clearDirection();practice.index++;
   teach();
 }
 function finishCourse(lost){
   training.hidden=true;
   open(lost?'tryAgain':'complete');
 }
 function finishText(lost){
   return '<div class="supply">'+icon(lost?'heart':'knight')+'<p>'+
     (lost?'Try the practice room again. Your real run is safe.':practice.course.name+' complete. Your saved games and records are unchanged.')+'</p></div>'+
     (lost?button('retryPractice','Retry room','','gold'):button('real','Start a real game','crossed','gold'))+
     (!lost&&practice.id==='basics'?'<button class="control" data-course="advanced">Advanced Mechanics</button>':'')+
     button('leave',practice.origin.guide?'Return to guide':practice.origin.home?'Return to menu':'Return to game');
 }
 function retryPractice(){
   state=structuredClone(practice.challenge);
   chosen=-1;dialog.close();render();teach();
 }
 // Hit-testing happens before normal event handlers. Advance only after
 // the real control has completed its own click and redrawn the board.
 let guidedClick=null;
 document.addEventListener('click',e=>{
   if(!practice)return;
   const command=e.target.closest('[data-coach]')?.dataset.coach;
   if(command){
     e.stopImmediatePropagation();
     if(command==='exit')exitCourse();
     if(command==='next')advanceStep();
     if(command==='hint')open('hint');
     return;
   }
   if(!lessonStep())return;
   if(lessonStep().read||!practice.target.contains(e.target)){
     e.preventDefault();e.stopImmediatePropagation();
     (lessonStep().read?coach.querySelector('.next-step'):practice.target).focus({preventScroll:true});
     return;
   }
   guidedClick=e;
 },true);
 document.addEventListener('click',e=>{
   if(e!==guidedClick)return;
   guidedClick=null;
   if(practice.index+1===practice.course.steps.length)practice.challenge=structuredClone(state);
   advanceStep();
 });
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
 function deck(){
   const counts=V.deckCounts(state);
   const row=(id,name,count)=>'<li>'+icon(id)+name+'<strong>'+count+'</strong></li>';
   return '<p>'+state.deck.length+' cards left to draw</p><ul class="deck-list">'+
     row('ghost','Monsters',counts.monsters)+row('sword','Weapons',counts.weapons)+row('potion','Potions',counts.potions)+
     '</ul><p class="copy">'+(state.deck.length?'Cards in this room are excluded.':'The deck is empty. Only the cards in this room remain.')+'</p>'+
     button('close','Back to game','','gold');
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
       '<span>'+name+' '+rank(V.rank(s,c))+'<small>'+desc+'</small></span></button>';
   }).join('');
   return '<div class="supply">'+icon('scroll')+'<p>Swap one card now. It returns '+(V.rebalanced(s)?'halfway down the deck':'to the bottom of the deck')+'. Single use, no pick.</p></div>'+
     '<div class="swaps">'+options+'</div>'+button('close','Cancel');
 }
 let statsMode;
 function statistics(){
   const r=stats[statsMode],s=state;
   const tabs=modes.map(m=>'<button data-stats="'+m+'" aria-pressed="'+(statsMode===m)+'">'+modeName(m)+'</button>').join('');
   const table=rows=>'<dl>'+rows.map(([key,value])=>'<div><dt>'+key+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>';
   if(statsMode==='infinite'){
     const {depth,best}=profile.infinite;
     return '<div class="modes" role="group" aria-label="Records by mode">'+tabs+'</div>'+
       (s.endless&&!practice?'<h3>This descent</h3>'+table([['Depth',V.depth(s)],['Score',V.points(s)],['Monster bonus','+'+s.lap]]):'')+
       '<h3>Infinite records</h3>'+table([['Deepest room',depth||'–'],['Best score',depth?best:'–']])+
       '<small>Arcade wins stay banked when you continue.</small>'+button('close','Done','','gold');
   }
   const now=statsMode===gameMode(s)&&!state.choosing&&!practice?'<h3>This run</h3>'+table([['Room',V.floor(s)+' / 15'],['Kills',s.kills],['Damage blocked',s.blocked]]):'';
   return '<div class="modes" role="group" aria-label="Records by mode">'+tabs+'</div>'+now+
     '<h3>Completed runs</h3>'+table([['Runs',r.runs],['Wins',r.won],['Win rate',r.runs?Math.round(1000*r.won/r.runs)/10+'%':'–'],
     ['Best score',r.best??'–'],['Deepest room',r.deepest||'–'],['Total kills',r.kills],['Damage blocked',r.blocked],
     ['Win streak',r.streak],['Best streak',r.longest]])+
     '<small>Saved in this browser. Detailed records start in v1.2.</small>'+button('close','Done','','gold');
 }
 function record(mode){
   if(mode==='infinite')return '<div class="stats">Deepest '+(profile.infinite.depth||'–')+' · Best '+profile.infinite.best+'</div>';
   const r=stats[mode];
   return '<div class="stats">Runs '+r.runs+' · Wins '+r.won+' · Best '+(r.best===null?'–':r.best)+'</div>';
 }
 function heroText(id,h=V.heroes[id],endless=false){
   const frequency=h.uses?h.uses+(endless?' per vault':' per run'):'Every '+h.cooldown+' rooms';
   return '<div class="traits"><div><b>'+(h.trait||'Passive')+'</b><p>'+h.passive+'</p></div>'+
     '<div><b>'+h.skill+'</b> <small>'+frequency+'</small><p>'+h.effect+'</p></div></div>';
 }
 function portrait(id){
   return '<div class="hero-name '+id+'">'+icon(id)+'<strong>'+V.heroes[id].name+'</strong></div>';
 }
 function picker(){
   const arcade=selectedMode!=='classic';
   const tabs=modes.map(mode=>'<button data-mode="'+mode+'" aria-pressed="'+(selectedMode===mode)+'">'+modeName(mode)+'</button>').join('');
   const locked=arcade&&!Saves.available(profile,selectedHero);
   const party=[...V.starters,...V.specialists].map(id=>{
     const hidden=!Saves.available(profile,id),label=V.heroes[id].name+(hidden?', locked':'');
     return '<button data-hero="'+id+'" aria-label="'+label+'" title="'+label+'" aria-pressed="'+(selectedHero===id)+'">'+
       icon(id,hidden?'silhouette':'')+(hidden?icon('lock','padlock'):'')+'</button>';
   }).join('');
   const parent=V.starters[V.specialists.indexOf(selectedHero)];
   const requirement=locked?'<div class="requirement">Win Arcade as '+V.heroes[parent].name+' to unlock</div>':'';
   const preview=arcade?'<div class="party" role="group" aria-label="Choose a class">'+party+'</div>'+
     '<div aria-live="polite">'+portrait(selectedHero)+(locked?requirement:heroText(selectedHero,V.heroes[selectedHero],selectedMode==='infinite'))+'</div>':
     '<div class="intro">'+icon('fist')+'<p>Start unarmed. One Reforge, no classes or campfires. Survive to score your remaining HP.</p></div>';
   const opening=state.choosing;
   return '<div class="modes" role="group" aria-label="Choose mode">'+tabs+'</div>'+preview+
     (selectedMode==='infinite'?'<small>Keep your build. Monsters gain 1 damage every 15 rooms. Only Arcade unlocks classes.</small>':opening?(arcade?'<small>Tap your portrait during play to use your skill.</small>':''):record(selectedMode))+
     (Saves.canDescend(state)?'<small>Starting over replaces your pending Infinite descent.</small>':Saves.ongoing(state)?'<small>Starting a new game replaces your autosave.</small>':'')+
     '<div class="flex">'+button('close','Cancel')+(locked?'<button class="control" disabled>Locked</button>':button('fresh',arcade?(opening?'Play as '+V.heroes[selectedHero].name:'Start game'):'Start Classic','','gold'))+'</div>';
 }
 function relicText(id){
   const r=V.relics[id];
   return r.effect+(r.curse?' <span class="ouch">Curse · '+r.curse+'</span>':'');
 }
 let targets=[];
 function targeting(s,smite,when){
   const count=smite?1:2,ready=targets.length===count;
   const options=s.room.map((c,i)=>{
     if(!c)return '';
     const [name,pic,colours]=info(c,s),picked=targets.includes(i);
     const blocked=smite?V.forecast(s,i)?.smite!==0:!picked&&targets.length>0&&V.rank(s,c)===V.rank(s,s.room[targets[0]]);
     const n=V.rank(s,c),other=s.room[targets.find(t=>t!==i)];
     const outcome=V.monster(c)?' · No damage':' · Discard';
     const change=picked&&ready?(smite?outcome:' → '+V.rank(s,other)):'';
     return '<button class="swap" data-target="'+i+'" aria-pressed="'+picked+'"'+(blocked?' disabled':'')+'>'+
       icon(pic,'',colours)+'<span>'+name+' '+n+change+'<small>'+suits[c[0]]+(V.trapped(s,i)?' · Trap':'')+'</small></span></button>';
   }).join('');
   const discard=smite&&ready&&!V.monster(s.room[targets[0]]);
   const confirm=smite?(discard?'Discard · 1 pick':'Smite · 1 pick'):'Swap ranks';
   const hint=smite?(s.skillRules?'Choose any card':'Choose a monster up to rank 10'):targets.length?'Choose a different rank':'Choose two cards';
   return '<div class="swaps targets">'+options+'</div>'+(ready?button('cast',confirm,'','gold',when):
     '<div class="power-note">'+hint+(smite&&!s.skillRules?'':' · '+when)+'</div>');
 }
 function ability(s,h){
   const hint=V.powerHint(s),room=V.floor(s)+(h.cooldown||0);
   const when=h.uses?s.uses+' of '+h.uses+' left':room>15?(s.endless?'Ready next vault':'Last use this run'):'Ready again in room '+V.roomNumber(s,room);
   const dagger='Replace '+weaponName()+' · '+equipAttack(s,8)+' ATK · Limit 14';
   if(s.reserve&&V.active(s)){
     const status=V.cooldown(s)?(s.readyAt>15?(s.endless?'Last dagger this vault':'Last dagger this run'):'Next summon in room '+V.roomNumber(s,s.readyAt)):'Summon again after equipping';
     return '<div class="power-note">'+status+'</div>'+button('supply','Equip reserved dagger','dagger','gold',dagger);
   }
   if(hint){
     const label=s.guard||s.ambush?h.skill+' armed':s.blood?'Blood pact active':hint;
     return '<div class="power-note">'+label+(label!==hint&&V.cooldown(s)?' · '+hint:'')+
       (h.uses&&s.uses?' · '+when:'')+'</div>';
   }
   if(s.hero==='artificer'||s.hero==='paladin')return targeting(s,s.hero==='paladin',when);
   if(s.hero==='assassin')return '<div class="power-note">'+when+'</div>'+
     button('equipNow','Equip dagger','dagger','gold',dagger)+
     button('reserve','Keep in reserve','','','Summon now, equip later');
   const preview=s.hero==='cleric'?'Heal to '+Math.min(20,s.hp+10)+' HP':
     s.hero==='alchemist'?'Heal to '+Math.min(20,s.hp+3)+' HP':s.hero==='mage'?'Raise limit to '+Math.min(14,s.cap+4):
     s.hero==='necromancer'?'Pay 3 HP · '+(s.hp-3)+' left':'Arm '+h.skill;
   return button('power',preview,'','gold',when);
 }
 $('inventory').onclick=()=>open('inventory');
 function inventoryRows(s){
   const rows=[[kind(),weaponName()+' '+V.base(s)+' ATK',
     'Limit '+(s.cap??14)+' · '+V.weaponEffect(s,kind())+(s.firepower?' Firepower ready.':''),'loadout']];
   if(s.embers)rows.push(['ember','1 Ember','Saved for your next campfire.','boon']);
   if(s.endless)rows.push(['wyrm','Vault '+(s.lap+1),'Monsters deal +'+s.lap+' damage before protection. Rank limits stay the same.',null]);
   if(s.blood)rows.push(['necromancer','Blood pact','+3 ATK until you replace this weapon.','boon']);
   if(V.tempered(s))rows.push(['anvil','Tempered','+1 ATK with every weapon for this run.','boon']);
   for(const id of s.relics)rows.push([id,V.relics[id].name,relicText(id),V.relics[id].curse?'hex':'boon']);
   if(s.reserve)rows.push(['dagger','Dagger in reserve','Equip from your class panel.','loadout']);
   const item=s.itemCycle.at(-1);
   rows.push([item,itemNames[item]+(s.armed?' armed':s.item?'':' spent'),s.item?'Tap the item on the board to manage it.':'Used this run.',s.item?'supply-icon':null]);
   rows.push(['potion',s.pocket?'Pocket +'+s.pocket+' HP':'Pocket empty',s.drank?'Already drank this room.':'One drink available this room.',s.pocket?'supply-icon':null]);
   rows.push(['anvil',s.forged?'Reforge spent':'Reforge ready',s.forged?'No charge left.':'Resets a lowered weapon limit.',null]);
   return rows;
 }
 function inventoryView(){
   return inventoryRows(state).map(([pic,title,detail])=>'<div class="kit">'+icon(pic)+
     '<div><b>'+title+'</b><small>'+detail+'</small></div></div>').join('')+button('close','Back to game');
 }
 function sheet(){
   const s=state,h=V.heroFor(s),action=ability(s,h);
   const loot=s.relics.map(id=>'<div class="kit">'+icon(id)+'<div><b>'+V.relics[id].name+'</b><small>'+relicText(id)+'</small></div></div>').join('');
   return portrait(s.hero)+heroText(s.hero,h,s.endless)+action+
     '<div class="kit">'+icon(kind())+'<div><b>'+weaponName()+' · '+V.base(s)+' ATK</b><small>'+V.weaponEffect(s,kind())+(s.firepower?' Firepower ready.':'')+'</small></div></div>'+
     (V.tempered(s)?'<div class="kit">'+icon('anvil')+'<div><b>Tempered · +1 ATK</b><small>Included on every weapon for the rest of this run.</small></div></div>':'')+
     loot+button('close','Back to game');
 }
 function shop(){
   const s=state,r=V.rewards(s),plan=V.quote(s,s.cart),spent=V.budget(s)-plan.left;
   const row=(id,pic,title,note)=>{
     const selected=s.cart.includes(id),enabled=selected||V.quote(s,s.cart.concat(id));
     return '<button data-buy="'+id+'" class="reward'+(V.relics[id]?.curse?' cursed':'')+'" aria-pressed="'+selected+'" '+(enabled?'':'disabled')+'>'+
       icon(pic)+'<span><b>'+title+'</b><small>'+note+'</small></span><span class="cost">'+
       (selected?'✓ ':'')+V.price(id)+icon('ember')+'</span></button>';
   };
   const offers=V.offered(s,V.floor(s)).map(id=>row(id,id,V.relics[id].name,relicText(id))).join('');
   const curse=s.cart.find(id=>V.relics[id]?.curse);
   const carry=plan.left?'Save 1 Ember'+(plan.left>1?' · Lose '+(plan.left-1):''):'0 Embers left';
   return (practice?'':'<button class="close" data-act="pause" aria-label="Pause menu">'+icon('pause')+'</button>')+
     '<h2 id="heading">'+icon('fire')+'Campfire</h2>'+
     '<div class="defeated">'+V.chapter(s).boss+' defeated'+(lastStrike?' · '+lastStrike:'')+'</div>'+
     '<div class="purse">'+icon('ember')+'3 Embers'+(s.embers?' + 1 saved':'')+' · '+plan.left+' left</div>'+
     (V.depth(s)===5?'<div class="free">Free · Tempered +1 ATK on all weapons</div>':'')+
     '<div class="offers" tabindex="0" role="region" aria-label="Campfire purchases">'+
     row('heal','heart','Rest',r.heal?'Recover '+r.heal+' HP':'Already at full health')+
     row('recharge','anvil','Recharge',r.recharge?'Restore Reforge':'Reforge ready')+
     row('upgrade',kind(),'Sharpen','+1 ATK until replaced')+
     (offers?'<h3>Relics · Choose up to one</h3>'+offers:'<small>All relics from this camp collected</small>')+
     '</div><div class="checkout"><div aria-live="polite">HP '+s.hp+' → '+plan.hp+' &nbsp; ATK '+V.base(s)+' → '+plan.atk+
     (curse?'<small class="ouch">Curse · '+V.relics[curse].curse+'</small>':'')+
     '<small>'+carry+'</small></div>'+
     button('checkout',spent?'Confirm · Spend '+spent:'Leave · Lose '+(plan.left-1),'',spent?'gold':'')+'</div>';
 }
 function camp(){
   if(V.journey(state))return shop();
   const r=V.rewards(state);
   const unlock=V.rebalanced(state)&&V.floor(state)===5;
   const atk=V.base(state)+(unlock?1:0);
   const row=(id,pic,title,note,enabled)=>'<button data-reward="'+id+'" class="reward" '+(enabled?'':'disabled')+'>'+
     icon(pic)+'<span><b>'+title+'</b><small>'+note+'</small></span></button>';
   const offers=(state.hero?V.offered(state,V.floor(state)):[]).map(id=>row(id,id,V.relics[id].name,relicText(id),true)).join('');
   return (practice?'':'<button class="close" data-act="pause" aria-label="Pause menu">'+icon('pause')+'</button>')+
     '<div class="fire">'+icon('fire')+'</div><h2 id="heading">Campfire</h2>'+
     '<p>Room '+V.floor(state)+' cleared · '+state.hp+' / 20 HP</p>'+
     (unlock?'<div class="unlock">'+icon('anvil')+'<span>Tempered · +1 ATK<small>All weapons for the rest of this run</small></span></div>':'')+
     '<p>Choose one reward</p>'+
     '<div class="offers" tabindex="0" role="region" aria-label="Campfire purchases">'+
     row('heal','heart','Rest',r.heal?'Heal '+r.heal+' HP to reach '+(state.hp+r.heal)+' / 20':'Already at full health',r.heal)+
     row('recharge','anvil','Recharge Reforge',r.recharge?'Restore one spent charge':'Charge still available',r.recharge)+
     row('upgrade',kind(),'Sharpen '+kind(),'Strength '+atk+' to '+(atk+1)+' until replaced',true)+
     (offers?'<h3>Relics · Last until the run ends</h3>'+offers:'<small>Sharpening keeps your current rank limit.</small>');
 }
 function end(){
   const won=state.status==='won';
   let detail;
   if(won)detail=V.arcade(state)?state.hp+' HP · Includes '+state.bonus+' escape points':state.hp+' HP'+(state.bonus?' + '+state.bonus+' final potion bonus.':' remaining.');
   else detail='Room '+V.depth(state)+' · '+state.cleared+' / 44 cards'+(V.arcade(state)?'':'<br>'+(-state.score)+' monster damage left.');
   if(state.endless)detail='Depth '+V.depth(state)+' · Vault '+(state.lap+1)+' · '+state.hp+' HP';
   detail+='<br>'+(state.endless?'This vault · ':'')+state.kills+' kills · '+state.blocked+' blocked';
   if(lastStrike)detail+='<br>'+lastStrike;
   if(!state.endless&&profile.replay)detail+='<br>Replay · Records unchanged';
   const more=Saves.canDescend(state);
   return '<div class="end">'+icon(won?'sword':'skull')+'<div class="score">'+V.points(state)+' pts</div><p>'+(state.hero?V.heroes[state.hero].name:modeName(gameMode(state)))+' · '+detail+'</p>'+record(gameMode(state))+'</div>'+
     (more?'<p class="summary">'+(state.endless?'Vault complete.':profile.replay?'Vault cleared.':local?'Arcade win saved.':'Arcade win.')+' Keep your gear, heal up to 5 HP. Monsters deal +'+(state.lap+1)+' damage.</p>'+
       button('descend',state.endless?'Next vault':'Continue into Infinite','go','gold'):'')+
     button('new','New Game','crossed',more?'':'gold')+(state.lap?'':button('repeat','Retry this deal','', '', Saves.earlier(state)?'Earlier rules':''))+
     (profile.slots.some(Boolean)?button('load','Saved Games','chest'):'')+button('home','Start screen');
 }
 function open(page){
   modalPage=page;
   let title,body;
   if(page==='details'){
     const c=state.room[chosen];
     if(!c||c[0]==='H')return;
     title=c[0]==='D'?'Compare weapons':Preview.short(state,c)+' · Damage';
     body=(c[0]==='D'?Preview.diamond(state,chosen):Preview.combat(state,chosen))+button('close','Back to game');
   }
   if(page==='boss'){
     const boss=V.boss(state);
     title=boss.boss;
     body='<div class="adversary">'+icon(boss.id)+pattern(state)+'</div><p>'+boss.name+' · Pick '+(state.took+1)+' of '+boss.pattern.length+'</p>'+
       '<p>Fights take the highlighted damage after weapon protection. Play a heart or diamond to dodge. Each pick advances the pattern.</p>'+
       '<p>Clear the room to beat the boss. Flee changes the hand only.</p>'+button('close','Back to game','','gold');
   }
   if(page==='inventory'){title='Inventory';body=inventoryView()}
   if(page==='deck'){title='In the deck';body=deck()}
   if(page==='hero'){targets=[];title=modeName(gameMode(state));body=sheet()}
   if(page==='unlocked'){
     const id=V.unlocks[state.hero];
     title='New class unlocked!';
     body=portrait(id)+'<div class="requirement">Vault cleared as '+V.heroes[state.hero].name+'</div>'+
       heroText(id)+button('close','View results','','gold');
   }
   if(page==='stats'){title='Statistics';statsMode=gameMode(state);body=statistics()}
   if(page==='pocket'){title=V.arcade(state)?'Pocket potion':'Potions';body=pocket()}
   if(page==='tool'){title=itemNames[state.item]||'Item used';body=tool()}
   if(page==='guide'){title=Guide.topics[topic]?.[0]||'How to Play';body=guidePage()}
   if(page==='settings'){title='Settings';body=settings()}
   if(page==='pause'){title='Paused';body=pauseMenu()}
   if(page==='load'||page==='save'){title=page==='load'?'Saved Games':'Save Game';body=slots(page==='save')}
   if(page==='loadConfirm'||page==='overwrite'){title=(page==='overwrite'?'Replace':'Load')+' slot '+(slotIndex+1)+'?';body=confirmSlot(page==='overwrite')}
   if(page==='saved'){title='Saved to slot '+(slotIndex+1);body='<p class="summary">'+runInfo(state)+'</p>'+button('resume','Continue','','gold')+button('home','Start screen')}
   if(page==='tutorial'){title='Tutorial';body=tutorials()}
   if(page==='hint'){title='Room hint';body='<p class="copy">'+practice.course.hint(state)+'</p>'+button('close','Keep playing','','gold')}
   if(page==='complete'||page==='tryAgain'){title=page==='complete'?'Room cleared!':'You fell';body=finishText(page==='tryAgain')}
   if(page==='forge'){
    title=state.forged?'Reforge spent':'Reforge';
    body=state.forged?'<p>Equip a new weapon to clear the limit.'+(V.arcade(state)&&V.floor(state)<=10?' You can recharge at the next campfire.':'')+'</p>':'<p>Spend your charge to reset your weapon’s limit so it can hit any monster. Its strength stays the same.</p>';
    if(V.rebalanced(state)&&V.floor(state)<15)body+='<p>Enter room '+V.roomNumber(state,15)+' with a fresh charge, even if you spend this one.</p>';
    if(V.canForge(state)){
      body+='<p>Clear the current limit of '+state.cap+'?</p><div class="flex">'+button('close','Cancel')+button('confirm','Reforge','','gold')+'</div>';
    }else{
      if(!state.forged)body+='<p>'+(state.sword?'Your weapon can already hit any monster.':'Equip a sword and defeat a monster below rank 14 to unlock Reforge.')+'</p>';
      body+=button('close','Back to game','','gold');
    }
   }
   if(page==='restart'){selectedMode=gameMode(state);selectedHero=state.hero||'knight';title='New Game';body=picker()}
   if(page==='end'){title=state.status==='won'?(V.journey(state)?'Frost Wyrm defeated!':'Vault cleared!'):'You fell';body=end()}
   $('inside').className='view-'+page;
   const close=['complete','tryAgain'].includes(page)?'':'<button class="close" data-act="close" aria-label="Close">×</button>';
   $('inside').innerHTML=page==='camp'?camp():close+'<h2 id="heading">'+title+'</h2><div id="content">'+body+'</div>';
   if(practice&&!lessonStep()&&!['complete','tryAgain','pause'].includes(page)){
     $('inside').insertAdjacentHTML('beforeend','<button class="practice-link" data-act="leave">Exit tutorial</button>');
   }
   if(!dialog.open)dialog.showModal();
   dialog.scrollTop=0;
 }
 function cancelDialog(){
   if(lessonStep()||modalPage==='camp')return;
   if(modalPage==='complete'||modalPage==='tryAgain'){exitCourse();return}
   dismiss();
 }
 dialog.oncancel=e=>{e.preventDefault();cancelDialog()};
 dialog.onclick=e=>{
   if(e.target===dialog){
     const r=dialog.getBoundingClientRect();
     if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)cancelDialog();
     return;
   }
   const b=e.target.closest('button');if(!b||b.disabled)return;
   if(b.dataset.act==='retryPractice'){retryPractice();return}
   if(b.dataset.target!==undefined){
     const i=Number(b.dataset.target);
     targets=targets.includes(i)?targets.filter(t=>t!==i):state.hero==='paladin'?[i]:[...targets.slice(-1),i];
     $('content').innerHTML=sheet();
     $('content').querySelector('[data-target="'+i+'"]').focus({preventScroll:true});
     tone('pick');return;
   }
   if(menuAction(b))return;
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
   if(b.dataset.buy){
     if(V.select(state,b.dataset.buy)){
       save();tone('pick');
       const scroll=dialog.querySelector('.offers').scrollTop;
       $('inside').innerHTML=shop();
       dialog.querySelector('.offers').scrollTop=scroll;
       const offer=$('inside').querySelector('[data-buy="'+b.dataset.buy+'"]');
       offer.focus({preventScroll:true});
       offer.scrollIntoView({block:'nearest'});
     }
     return;
   }
   if(b.dataset.act==='checkout'){
     if(!V.rest(state))return;
     dialog.close();guardUntil=performance.now()+325;tone('forge');
     render(V.depth(state)===6?'Room 6 · <em>Tempered +1 ATK</em>':'Camp complete · <em>'+V.chapter(state).name+'</em>');
     $('inventory').classList.add('earned');
     return;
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
     const unlocked=V.tempered(state)&&V.floor(state)===6;
     render(unlocked?'Room 6 · <em>Tempered +1 ATK</em>':'Room '+V.depth(state)+'. Choose <em>3 cards</em>.');
     if(unlocked||V.relics[id])$('inventory').classList.add('earned');
     return;
   }
   const action=b.dataset.act;
   if(action==='back'){open('camp');$('inside').querySelector('[data-reward]:enabled').focus();return}
   dialog.close();
   if(action==='cast'){
     if(state.hero==='paladin')commit('smite',targets[0]);
     else commit('power',targets);
     return;
   }
   if(action==='equipNow'||action==='reserve'){commit('power',action==='equipNow'?'equip':'reserve');return}
   if(action==='supply'){commit('supply');return}
   if(action==='scroll')chosen=Number(b.dataset.index);
   if(['shield','scroll','crystal','sip','power'].includes(action)){commit(action);return}
   if(action==='confirm'&&modalPage==='forge')commit('forge');
 };
 document.addEventListener('keydown',e=>{
   if(e.repeat||atHome()||e.ctrlKey||e.altKey||e.metaKey)return;
   if(lessonStep()){
     if(e.key==='Escape'){e.preventDefault();exitCourse()}
     if(e.key==='Tab'){
       e.preventDefault();
       const exit=coach.querySelector('[data-coach="exit"]');
       const next=lessonStep().read?coach.querySelector('.next-step'):practice.target;
       (document.activeElement===exit?next:exit).focus();
     }
     return;
   }
   if(dialog.open)return;
   if(['1','2','3','4'].includes(e.key))choose(+e.key-1);
   if(e.key==='Escape'){if(chosen>=0)choose(chosen);else open('pause')}
   if(e.key.toLowerCase()==='v'&&$('prompt').querySelector('[data-preview]'))open('details');
   if(e.key==='?')showGuide(Guide.context(state,chosen));
   if(e.key.toLowerCase()==='d'&&V.arcade(state))open('deck');
   if(e.key.toLowerCase()==='i'&&state.hero)open('inventory');
   if(e.key.toLowerCase()==='s'&&state.hero)open('hero');
 });
 volume();motion();showHome();
})();
