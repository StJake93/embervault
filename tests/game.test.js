const a=require('node:assert/strict'),V=require('../docs/engine.js');
function order(...cards){
 const set=V.fresh().initial;
 return V.fresh(false,cards.concat(set.filter(c=>!cards.includes(c))));
}
let s=V.fresh(true);
a.equal(s.initial.length,44);
a.equal(s.initial.filter(c=>V.monster(c)).length,26);
a.equal(s.initial.filter(c=>c[0]==='D').length,9);
a.equal(s.initial.filter(c=>c[0]==='H').length,9);
a.equal(new Set(s.initial).size,44);
a.equal(s.hp,20);
a.equal(V.canForge(s),false);
a.equal(V.move(s,'blade',0),false);
a.equal(V.move(s,'equip',1),true);
a.equal(V.move(s,'flee'),false);
a.deepEqual(V.forecast(s,2),{blade:2,fist:9});
V.move(s,'blade',2);
a.equal(s.cap,9);a.equal(s.hp,18);a.ok(V.canForge(s));
V.move(s,'drink',3);
a.equal(s.hp,20);a.equal(s.room[0],'C4');a.equal(s.drank,false);a.equal(s.deck.length,37);
a.equal(V.floor(s),2);
const before=s.room.slice();
a.ok(V.move(s,'flee'));a.deepEqual(s.deck.slice(-4),before);
a.equal(V.move(s,'flee'),false);
s=order('D5','S11','C11','C12','C6','S8','D2');
a.ok(V.move(s,'equip',0));
a.ok(V.move(s,'blade',1));a.equal(s.hp,14);
a.ok(V.move(s,'blade',2));a.equal(s.hp,8);a.equal(s.cap,11);
a.ok(!V.move(s,'blade',3));a.ok(V.move(s,'blade',0));a.equal(s.cap,6);
a.ok(!V.move(s,'blade',1));a.ok(V.move(s,'forge'));a.ok(!V.move(s,'forge'));
a.ok(V.move(s,'blade',1));a.equal(s.cap,8);a.equal(s.hp,4);
a.ok(V.move(s,'equip',2));a.equal(s.cap,null);a.equal(s.sword,2);a.ok(s.forged);
s=order('D8','S2','C5','H8');V.move(s,'equip',0);V.move(s,'blade',1);V.move(s,'fist',2);
a.equal(s.cap,2);a.equal(s.hp,15);a.ok(V.canFlee(s));
s=order('H6','C11','H7','C2');
V.move(s,'drink',0);V.move(s,'fist',1);
a.deepEqual(V.forecast(s,2),{drink:0});V.move(s,'drink',2);a.equal(s.hp,9);
s=order('S14','C14','D10','H10');V.move(s,'fist',0);V.move(s,'fist',1);
a.equal(s.status,'lost');a.equal(s.score,-180);a.ok(!V.move(s,'drink',3));
s=order('D7','H10');Object.assign(s,{room:['D7','H10',null,null],cleared:42,deck:[],hp:17});
a.equal(V.floor(s),15);a.equal(V.left(s),2);a.equal(V.canFlee(s),false);
V.move(s,'equip',0);a.equal(s.status,'active');a.equal(V.left(s),1);
V.move(s,'drink',1);a.equal(s.status,'won');a.equal(s.score,30);
a.equal(s.hp,20);a.ok(V.valid(s));
console.log('Deck, draw, fleeing, cap, equal ranks, bare hands, reforge, new swords, health limit, potion discard, defeat and final bonus passed.');
// Exercise real, full-length games using only visible choices.
let wins=0,losses=0,turns=0,seed=542;
Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
for(let game=0;game<3000;game++){
 s=V.fresh(game%10===0);let steps=0;
 const seen=new Set();
 while(V.active(s)){
  a.ok(V.valid(s));a.ok(++steps<=60);
  a.equal(s.cleared,seen.size);
  a.equal(s.cleared+s.deck.length+s.room.filter(Boolean).length,44);
  a.ok(s.hp>0&&s.hp<=20);
  let options=[];
  s.room.forEach((c,i)=>{
   if(!c)return;
   const n=V.val(c),f=V.forecast(s,i);
   if('drink' in f)options.push([s.drank?-6:f.drink===n?28:n-f.drink<=2?11:f.drink?4:-3,'drink',i]);
   if('equip' in f)options.push([!s.sword?30+n:(s.cap!==null&&s.cap<7?14+n:9+n-s.sword),'equip',i]);
   if(f.fist){
    options.push([n>=s.hp?-50:8-n,'fist',i]);
    if(f.blade!==null)options.push([f.blade>=s.hp?-40:(n+10)-f.blade*.5,'blade',i]);
   }
  });
  options.sort((a,b)=>b[0]-a[0]);
  let [priority,action,i]=options[0];
  if(priority<=6&&V.canFlee(s)){a.ok(V.move(s,'flee'));continue}
  if(priority<3&&V.canForge(s)){a.ok(V.move(s,'forge'));continue}
  if(game%7===0)[priority,action,i]=options[Math.floor(Math.random()*options.length)];
  a.ok(!seen.has(s.room[i]));seen.add(s.room[i]);a.ok(V.move(s,action,i));turns++;
 }
 a.ok(V.valid(s));a.deepEqual(V.fresh(false,s.initial).initial,s.initial);
 if(s.status==='won'){wins++;a.equal(seen.size,44);a.ok(s.score>0&&s.score<=30)}
 else {a.ok(s.score<=0);losses++}
}
a.ok(wins>0&&losses>0);console.log({wins,losses,turns});
s=order('C2','C7','C11','C3');
for(let i=0;i<3;i++)V.move(s,'fist',i);
a.equal(s.status,'lost');a.equal(V.floor(s),1);
