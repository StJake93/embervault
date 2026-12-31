'use strict';
// Serve the repository root over HTTP and open /tests/browser.html.
// Exercise the actual controls with an isolated profile, never the live save.
(async()=>{
 const V=Vault,report=document.querySelector('#report');
 const key='embervault-test-'+Date.now();
 const file=path=>fetch('../docs/'+path).then(r=>r.text());
 const [html,controller]=await Promise.all([file('index.html'),file('play.js')]);
 if(!controller.includes("const key='embervault.run.v1'"))throw Error('Check storage isolation');
 const isolated=controller.replace("const key='embervault.run.v1'","const key='"+key+"'");
 const source=html.replace('<head>','<head><base href="../docs/">')
   .replace(/<script defer src="play.js[^"]+"><\/script>/,'')
   .replace('</body>','<script>document.addEventListener("DOMContentLoaded",()=>{'+isolated+'})</script></body>');
 if(source.includes('src="play.js'))throw Error('Check controller isolation');
 const frame=document.body.appendChild(document.createElement('iframe'));
 const keydown=key=>frame.contentDocument.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true}));
 const get=selector=>frame.contentDocument.querySelector(selector);
 const click=selector=>get(selector).click();
 const action=id=>click('[data-act="'+id+'"]');
 const assert=(value,label)=>{if(!value)throw Error(label)};
 const hud=()=>get('#game').innerText;
 const saved=()=>JSON.parse(localStorage.getItem(key));
 function hand(n,full=false){
   const cards=n===15?['S8','H10']:['C11','S12','C13','S14'];
   const deck=cards.concat(V.fresh().initial.filter(c=>!cards.includes(c)));
   const s=V.fresh(false,deck,'arcade',null,()=>0);
   V.enlist(s,full?'assassin':'knight',()=>.999);
   V.begin(s,full);
   Object.assign(s,{cleared:3*(n-1),deck:deck.slice(cards.length,44-3*(n-1)),room:cards.concat(Array(4-cards.length).fill(null))});
   if(full)Object.assign(s,{lap:4,embers:1,banked:11200,pocket:5,sword:12,armed:true,readyAt:12,reserve:true,relics:Object.keys(V.relics)});
   assert(V.valid(s),'Invalid specimen');
   return s;
 }
 async function open(profile,w,h){
   frame.width=w;frame.height=h;
   if(profile)localStorage.setItem(key,JSON.stringify({still:true,...profile}));
   await new Promise(resolve=>{frame.onload=resolve;frame.srcdoc=source});
   await frame.contentDocument.fonts.ready;
 }
 function accessible(button,label){
   const r=button.getBoundingClientRect();
   const hit=frame.contentDocument.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
   assert(button.contains(hit)&&r.left>=0&&r.top>=0&&r.right<=+frame.width+1&&r.bottom<=+frame.height+1,label+' blocked at '+frame.width+'×'+frame.height);
 }
 const pass=text=>{report.textContent+='\nPASS '+text};
 try{
   for(const [w,h] of [[320,568],[375,667],[390,844],[568,320],[667,375],[1366,650],[1366,768]]){
     await open({state:hand(10,true)},w,h);
     action('resume');click('[data-slot="0"]');
     for(const id of ['boss','guide','pause','audio','inventory'])accessible(get('#'+id),id);
     for(const b of get('#actions').children)accessible(b,b.innerText);
     assert(get('.at-risk')&&get('#boss').innerText.includes('Next +3'),'Attack preview');
     if(w<700)click('[data-preview]');
     else keydown('v');
     assert(get('.damage'),'Damage detail');
     click('dialog [data-act="close"]');
     assert(get('.picked'),'Selection lost');
     action('blade');assert(get('#boss').innerText.includes('Strike +3'),'Boss step');
     pass('Boss, actions and inventory at '+w+'×'+h);
   }
   const weapon=hand(8);
   weapon.room=['D3','D4','C11','S14'];
   weapon.deck=weapon.initial.filter(c=>!weapon.room.includes(c)).slice(0,44-weapon.cleared-4);
   weapon.sword=10;weapon.cap=12;weapon.blood=false;
   assert(V.valid(weapon),'Weapon fixture');
   await open({state:weapon},320,568);action('resume');
   keydown('1');
   assert(!get('[data-act="equip"]').classList.contains('gold'),'Gold downgrade');
   keydown('v');assert(get('.comparison'),'Keyboard comparison');
   click('dialog [data-act="close"]');
   assert(get('.picked')&&saved().chosen===0,'Weapon selection lost');
   keydown('Escape');assert(!get('.picked'),'Keyboard cancel');
   pass('Keyboard, weapon comparison and neutral downgrade');
   const p=Saves.read({state:hand(15)});
   Saves.writeSlot(p,0);
   await open(p,375,667);action('resume');
   assert(/take both/i.test(hud()),'Final reminder');
   click('[data-slot="0"]');action('blade');click('[data-slot="1"]');action('drink');
   const result=saved();
   assert(result.stats.arcade.won===1&&Saves.canDescend(result.state),'First win');
   await open(null,375,667);
   action('load');click('[data-file="0"]');
   assert(get('#inside').innerText.includes('pending descent'),'Missing descent warning');
   action('slotsBack');click('dialog [data-act="close"]');
   assert(JSON.stringify(saved())===JSON.stringify(result),'Cancel changed the save');
   action('descend');assert(saved().state.lap===1,'Descend from home');
   pass('Cancel preserves the exact descent. Home continues directly');
   for(const id of ['basics','advanced']){
     await open(null,320,568);action('tutorial');click('[data-course="'+id+'"]');
     for(let n=0;n<60&&!get('.exercise');n++){
       const step=get('[aria-describedby="direction"]');
       assert(step,'Missing '+id+' step '+n);
       if(step.dataset.buy)accessible(step,step.dataset.buy);
       step.click();
     }
     assert(get('.exercise'),'Did not reach practice');
     click('[data-coach="exit"]');
     assert(saved().state.lap===1&&saved().stats.arcade.runs===1,'Training affected progression');
     pass(id+' tutorial including practice hand');
   }
   await open({state:hand(5)},375,667);
   action('resume');
   // Simulate an unavailable storage backend in the disposable game frame.
   frame.contentWindow.Storage.prototype.setItem=()=>{throw Error('Write failed')};
   click('[data-slot="0"]');keydown('Escape');
   assert(get('#storage-warning').offsetHeight>0,'Hidden write failure');
   pass('Storage failure stays visible after cancelling');
   pass('All browser checks complete');
 }finally{
   localStorage.removeItem(key);localStorage.removeItem(key+'.intro');
 }
})().catch(e=>document.querySelector('#report').textContent+='\nFAIL '+e.message+'\n'+e.stack);
