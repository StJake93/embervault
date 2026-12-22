'use strict';
(()=>{
 const $=id=>document.getElementById(id), V=Vault, {icon,emblem,info}=Pixels;
 const rank=n=>[0,1,2,3,4,5,6,7,8,9,10,'J','Q','K','A'][n];
 const suits={S:'spades',C:'clubs',D:'diamonds',H:'hearts'};
 const key='embervault.run.v1';
 let state,stats={won:0,runs:0,best:null},sound=false,local=true;
 try{
  const file=JSON.parse(localStorage.getItem(key));
  if(file && V.valid(file.state)){state=file.state;stats=file.stats;sound=file.sound}
 }catch{local=false}
 if(!state)state=V.fresh(true);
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
    const seq={pick:[520],back:[330],drink:[523,659,784,1047],equip:[370,740],fist:[154,82],blade:[698,247,165],flee:[440,370,294],forge:[261,784,1046,1568],lost:[330,277,247,165],won:[523,659,784,1047,1319]}[event]||[392,523];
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
 const motes=Array.from({length:38},()=>{
     const w=1+Math.floor(Math.random()*3);
     return '<i style="left:'+Math.random()*99+'%;width:'+w+'px;height:'+w+'px;animation-duration:'+(Math.random()*9+4)+'s;animation-delay:-'+Math.random()*10+'s"></i>';
 }).join('');
 $('embers').innerHTML=motes;
 function hud(){
  const s=state;
  $('life').innerHTML=icon('heart')+'<div class="hp"><div class="numbers">'+s.hp+'<small> / 20 HP</small></div><div class="healthbar" aria-hidden="true">'+Array.from({length:10},(_,i)=>'<i class="'+(2*i+2<=s.hp?'full':2*i+1===s.hp?'half':'')+'"></i>').join('')+'</div></div>';
  const dots=V.floor(s)===15?2:3;
  $('floor').innerHTML='<span class="room">ROOM '+String(V.floor(s)).padStart(2,'0')+'</span><span class="pips" aria-label="'+s.took+' of '+dots+' cards taken">'+Array.from({length:dots},(_,i)=>'<i class="'+(i<s.took?'on':'')+'"></i>').join('')+'</span>';
  $('stock').innerHTML=icon('deck')+'<div class="numbers">'+s.deck.length+'<small>In deck</small></div>';
 }
 function card(c,i){
  const [name,sprite,pal]=info(c),n=V.val(c),red=!V.monster(c),label=c[0]==='D'?n+' ATK':c[0]==='H'?'+'+n+' HP':n+' DMG';
  const describe=name+', '+rank(n)+' of '+suits[c[0]]+', '+label;
  return '<button class="card '+sprite+'-card '+(red?'red':'')+'" aria-label="'+describe+'" aria-pressed="false" data-slot="'+i+'">'+
  '<span class="cut"></span><span class="back"></span><span class="face">'+
  '<span class="corners">'+rank(n)+icon(c[0],'suit')+'</span><i class="glint g1"></i><i class="glint g2"></i><i class="glint g3"></i>'+
  '<span class="art">'+icon(sprite,sprite,pal)+'</span><span class="rule"></span>'+
  '<span class="identity"><b>'+name+'</b><small>'+label+'</small></span></span></button>';
 }
 function hand(){
   if(!$('hand').children.length)$('hand').innerHTML='<div class="slot"></div>'.repeat(4);
   state.room.forEach((c,i)=>{
    const el=$('hand').children[i];
    if(el.dataset.card!==String(c)){
      el.dataset.card=String(c);el.innerHTML=c?card(c,i):'';
      if(c){const b=el.firstElementChild;b.classList.add('dealt');b.style.animationDelay=i*30+'ms';b.onanimationend=()=>{b.classList.remove('dealt');b.style.animationDelay=''};}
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
    const {sword,cap}=state;
    const art=sword?icon('sword','',info('D'+sword)[2]):icon('fist');
    return '<div class="equipment"><span class="gear-icon">'+art+'</span><span><b>'+(sword?'Sword '+sword:'Bare hands')+'</b><small>'+(sword?(cap===null||cap===14?'Any monster':'Hits up to '+cap):'No weapon')+'</small></span></div>';
 }
 function attack(which,value){
   const lethal=state.hp<=value;
   return button(which,which==='blade'?'Use sword':'Bare hands',which==='blade'?'sword':'fist',lethal?'danger':which==='blade'||V.forecast(state,chosen).blade===null?'gold':'',(value?'−':'')+value+' HP'+(lethal?' · Fatal':''));
 }
 function panel(message=''){
  clearTimeout(timer);
  const s=state,c=s.room[chosen],n=c?V.val(c):0,opts=V.forecast(s,chosen);
  let output=gear(),line='';
  if(!V.active(s)){
   line=s.status==='won'?'The vault is clear.':'Your journey ends here.';
   output+=button('end','Score')+button('new','New run','restart','gold');
  } else if(!c){
    const count=V.left(s);
    line=s.deck.length? (count===3?'Choose <em>3 cards</em>. The fourth stays.':'Choose <em>'+count+' more</em>. '+(s.drank?'Potion used.':'The fourth stays.')):count===2?'Final room. Take <em>both cards</em>.':'Take the <em>last card</em> to escape.';
    output+=button('forge',s.forged?'Reforged':'Reforge','anvil',V.canForge(s)?'':'dim')+
        button('flee','Flee room','boot',V.canFlee(s)?'':'dim');
  } else if(c[0]==='H'){
    line=s.drank?'Potion already used. This one gives <em>0 HP</em>.':opts.drink?'Heal to <em class="gain">'+(s.hp+opts.drink)+' / 20 HP</em>.':'Full health. This spends your potion.';
    if(s.cleared===43 && s.hp+opts.drink===20)line='Finish on <em>20 HP</em> and earn <em>+'+n+' points</em>.';
    output+=button('cancel','Cancel')+button('drink',s.drank?'Discard':'Drink','potion','gold',s.drank?'0 HP':'+'+opts.drink+' HP');
  } else if(c[0]==='D'){
    line=s.sword?'Replace your '+s.sword+' sword. Reset the limit.':'This sword blocks up to <em>'+n+' damage</em>.';
    output+=button('cancel','Cancel')+button('equip','Equip','sword','gold',n+' ATK');
  } else {
    if(opts.blade!==null){
      line='This hit sets the sword limit to <em>'+n+'</em>.';
      if(n===s.cap||n===14)line='Your sword can still hit <em>'+n+' or lower</em>.';
      output+=attack('blade',opts.blade);
    }else if(!s.sword){
      line='No sword equipped. Take <em class="ouch">'+n+' damage</em>.';
      output+=button('cancel','Cancel');
    }else{
      line='Rank <em>'+n+'</em> exceeds your sword limit of <em>'+s.cap+'</em>.';
      output+=V.canForge(s)?button('forge','Reforge','anvil'):button('cancel','Cancel');
    }
    output+=attack('fist',opts.fist);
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
   if(action==='end'){open('end');return}
   if(action==='new'){open('restart');return}
   if(action==='forge'){open('forge');return}
   if(action==='flee'&&!V.canFlee(state)){
    panel(!state.deck.length?'You must finish the final room.':state.took?'You can only flee before taking a card.':'You cannot flee two rooms in a row.');return;
   }
   commit(action);
 }
 function commit(action){
  const before=state.hp,prev=V.floor(state),old=state.room[chosen];
  if(!V.move(state,action,chosen))return;
  if(action!=='forge'){chosen=-1;guardUntil=performance.now()+325}
  let msg;
  const delta=state.hp-before;
  if(action==='flee')msg='Room fled. You must face these cards.';
  if(action==='forge'&&chosen<0)msg='Reforged! Your sword can hit any rank.';
  if(action==='equip')msg='Sword equipped. Blocks up to <em>'+state.sword+' damage</em>.';
  if(action==='drink')msg=delta?'<em class="gain">+'+delta+' HP</em>. Potion used.':'Potion spent. No health gained.';
  if(action==='fist'||action==='blade')msg=info(old)[0]+' slain. '+(delta?'<em class="ouch">−'+(-delta)+' HP</em>.':'<em class="gain">No damage.</em>');
  if(prev!==V.floor(state))msg=state.deck.length?'Room '+V.floor(state)+'. Choose <em>3 cards</em>.':'Final room! Resolve <em>both cards</em>.';
  if(!V.active(state)){
    stats.runs++;if(state.status==='won')stats.won++;
    stats.best=stats.best===null?state.score:Math.max(state.score,stats.best);
    msg='';tone(state.status);
  }else tone(action);
  render(msg);
  if(delta<0){$('life').classList.remove('nudge');void $('life').offsetWidth;$('life').classList.add('nudge')}
  $('live').textContent=state.hp+' HP, room '+V.floor(state)+', '+state.deck.length+' in deck.';
  if(!V.active(state))open('end');
 }
 $('actions').onclick=e=>{let b=e.target.closest('[data-act]');if(b)act(b.dataset.act)};
 function details(title,content){return '<details><summary>'+title+'</summary>'+content+'</details>'}
 function rules(){
   return '<p>Clear 15 rooms with at least 1 HP. Tap a card to preview it. Tap again to put it back.</p>'+
   details('Rooms and fleeing','<p>Start with 20 HP. Take three of four cards in any order. The one left stays in place for the next room. The diamonds under the room number show your progress.</p><p>Flee before taking a card to send all four to the bottom of the deck. You stay on the same room number and must face the next deal. You cannot flee the last room. Clear both final cards to win.</p>')+
   details('Monsters and combat','<p>Spades ♠ and clubs ♣ are monsters. Jacks deal 11 damage, queens 12, kings 13 and aces 14.</p><p>Bare hands cost the full amount and preserve your sword limit. With a sword, lose only the damage above its strength. Either way, one attack resolves the card. At 0 HP the run ends.</p>')+
   details('Swords and Reforge','<p>Each diamond ♦ replaces your sword and resets its limit. A 7 sword against a 9 costs 2 HP. It can then hit monsters of 9 or lower. Use it against a 4 and the limit falls to 4, even though you took no damage.</p><p>Reforge once per run to lift that limit without changing your sword’s strength. It becomes available after your sword has a limit below 14.</p>')+
   details('Potions','<p>Hearts ♥ heal up to 20 HP. Only the first potion you take each room works, even if you are at full health. Further potions count as picks but give no health.</p>')+
   details('Deck and score','<p>The 44 cards are all 26 black cards and the 2 to 10 of both red suits. The first run opens with a fixed hand, then a shuffled deck. New runs shuffle all 44.</p><p>Win and score your remaining health. Finish on a potion at 20 HP and also score its full value. The highest score is 30. Lose and your score is zero minus the strength of all monsters left in the room and deck.</p>')+
   details('Controls and credits','<p>Use keys 1 to 4 to select a card. Escape cancels. Tab and Enter also work. The speaker toggles sound, the book opens this guide and the circular arrow starts a new run.</p><p>'+(local?'Your run and records save automatically in this browser.':'Browser storage is unavailable. Keep this tab open to retain your run.')+'</p><p>Embervault is an original dungeon solitaire game inspired by <a href="https://www.stfj.net/art/2011/Scoundrel.pdf" rel="noopener noreferrer" target="_blank">Scoundrel by Zach Gage and Kurt Bieg (2011)</a>. Reforge is unique to this version.</p>')+
   button('close','Back to game','','gold');
 }
 const record=()=>'<div class="stats">Runs '+stats.runs+' · Wins '+stats.won+' · Best '+(stats.best===null?'–':stats.best)+'</div>';
 function open(page){
   modalPage=page;
   let title,body;
   if(page==='guide'){title='How to play';body=rules()}
   if(page==='forge'){
    title=state.forged?'Reforge spent':'Reforge';
    body=state.forged?'<p>You have already used Reforge. Equip another sword to clear the limit.</p>':'<p>Once per run, reset your sword’s limit so it can hit any monster. Its strength stays the same.</p>';
    if(V.canForge(state)){
      body+='<p>Clear the current limit of '+state.cap+'?</p><div class="flex">'+button('close','Cancel')+button('confirm','Reforge','','gold')+'</div>';
    }else{
      if(!state.forged)body+='<p>'+(state.sword?'Your sword can already hit any monster.':'Equip a sword and defeat a monster below rank 14 to unlock Reforge.')+'</p>';
      body+=button('close','Back to game','','gold');
    }
   }
   if(page==='restart'){
    title='New run?';body='<p>Shuffle all 44 cards and start again with 20 HP? This replaces your current run.</p>'+record()+'<div class="flex">'+button('close','Cancel')+button('fresh','New run','','gold')+'</div>';
   }
   if(page==='end'){
    const won=state.status==='won';
    title=won?'Vault cleared!':'You fell';
    body='<div class="end">'+icon(won?'sword':'skull')+'<div class="score">'+state.score+' pts</div><p>'+(won?state.hp+' HP'+(state.bonus?' + '+state.bonus+' final potion bonus.':' remaining.'):'Room '+V.floor(state)+' · '+state.cleared+' / 44 cards<br>'+(-state.score)+' monster damage left.')+'</p>'+record()+'</div>'+button('fresh','New run','restart','gold')+button('repeat','Retry this deal');
   }
   $('inside').innerHTML='<button class="close" data-act="close" aria-label="Close">×</button><h2 id="heading">'+title+'</h2>'+body;
   if(!dialog.open)dialog.showModal();
   dialog.scrollTop=0;
 }
 dialog.onclick=e=>{
   if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();return}
   const b=e.target.closest('[data-act]');if(!b)return;
   const action=b.dataset.act;dialog.close();
   if(action==='confirm'&&modalPage==='forge')commit('forge');
   if(action==='fresh'||action==='repeat'){
     state=V.fresh(false,action==='repeat'?state.initial:null);chosen=-1;$('live').textContent='New run, 20 HP.';tone('new');render();
   }
 };
 document.addEventListener('keydown',e=>{
   if(e.repeat||dialog.open||e.ctrlKey||e.altKey||e.metaKey)return;
   if(['1','2','3','4'].includes(e.key))choose(+e.key-1);
   if(e.key==='Escape'&&chosen>=0)choose(chosen);
   if(e.key==='?')open('guide');
 });
 volume();render();
 if(!V.active(state))open('end');
})();
