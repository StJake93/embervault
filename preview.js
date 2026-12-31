'use strict';
// Read-only descriptions. Calculations belong to the same engine as the move.
const Preview=(V=>{
  const rank=n=>n<11?n:'JQKA'[n-11];
  const short=(s,c)=>rank(V.rank(s,c))+({C:'♣',S:'♠',D:'♦',H:'♥'})[c[0]];
  const sign=n=>n>0?'+'+n:n<0?'−'+(-n):'0';
  const name=s=>s.sword?V.weapons[s.weapon||'sword'].name:'Unarmed';
  const limit=s=>s.sword?s.cap??14:'–';
  const lost=s=>[s.upgrade?'+'+s.upgrade+' ATK upgrade':'',s.blood?'Blood pact':''].filter(Boolean);
  const fleeReason=s=>V.canFlee(s)?'':!s.deck.length?'Final room':s.took?'Pick taken':'Just fled';
  function carry(s,i){
    if(V.floor(s)!==14||V.left(s)!==1||!s.room[i])return '';
    const other=s.room.find(c=>c&&c!==s.room[i]);
    return other?'Carry '+short(s,other)+' · Take both next':'';
  }
  function compare(s,i){
    const next=V.equipment(s,s.room[i]);
    const atk=V.base(next),delta=atk-V.base(s);
    const rows=[];
    // Compare the same following pick, with and without a weapon change.
    // Do not reveal a future deal or incorrectly retain a first-pick bonus.
    const remaining=V.left(s)>1;
    let worse=delta<0||lost(s).length>0;
    s.room.forEach((c,j)=>{
      if(!c||!V.monster(c))return;
      const after=view=>{
        const t=remaining?{...view,took:s.took+1,cleared:s.cleared+1}:view;
        return V.canHit(t,c)?V.strength(t,c):null;
      };
      const from=after(s),to=after(next);
      if(from!==null&&to<from)worse=true;
      rows.push([short(s,c),from??'Locked',to]);
    });
    return {next,atk,delta,rows,worse,remaining};
  }
  function diamond(s,i){
    const {next,atk,rows,remaining}=compare(s,i);
    const row=([label,a,b])=>'<tr><th scope="row">'+label+'</th><td>'+a+'</td><td>'+b+'</td></tr>';
    const table=(heading,values)=>'<table class="comparison"><thead><tr><th>'+heading+'</th><th>Now<br>'+name(s)+'</th><th>New<br>'+name(next)+'</th></tr></thead><tbody>'+values.map(row).join('')+'</tbody></table>';
    const stats=[['ATK',V.base(s),atk],['Rank limit',limit(s),14]];
    if(s.blood)stats.push(['Blood pact','+3','Lost']);
    if(s.upgrade)stats.push(['Upgrades','+'+s.upgrade,'Lost']);
    if(s.hero==='artificer')stats.push(['Firepower',s.firepower?'Ready':'Spent','Ready']);
    return table('Equip',stats)+'<p>'+V.weaponEffect(next,next.weapon||'sword')+'</p>'+
      (rows.length?table('vs rank',rows)+'<p>'+(remaining?'Effective ATK on the next pick.':'Current targets for comparison only. This pick ends the room.')+'</p>':'')+
      '<p>Equipping removes bonuses tied to this weapon. Tempered and relics stay.</p>';
  }
  function combat(s,i){
    const c=s.room[i],locked=V.outOfReach(s,i);
    const rows=data=>data.map(([label,x])=>'<div><span>'+label+'</span><b>'+sign(x)+'</b></div>').join('');
    const column=blade=>{
      const result=V.breakdown(s,i,blade),title=blade?name(s):'Bare hands';
      if(!result)return '<section><h3>'+title+'</h3><p>'+(s.sword?'Above limit '+s.cap:'No weapon')+'</p></section>';
      return '<section><h3>'+title+'</h3>'+rows(result.hp)+
        '<strong class="'+(result.loss>=s.hp?'ouch':'')+'">'+result.loss+' HP'+(result.loss>=s.hp?' · Fatal':'')+'</strong>'+
        (blade?'<small>Next limit '+V.limitAfter(s,c)+'</small><h3>Weapon ATK</h3>'+rows(result.atk)+'<strong>'+V.strength(s,c)+' ATK</strong>':'<small>Limit unchanged</small>')+'</section>';
    };
    return '<div class="damage">'+column(true)+column(false)+'</div>'+
      (locked.length?'<p class="ouch">A weapon hit puts '+locked.map(x=>short(s,x)).join(', ')+' out of reach.</p>':'')+
      '<p>Defences show the damage they prevent. Weapon block stops at zero before traps and boss strikes.</p>';
  }
  return {rank,short,sign,fleeReason,carry,compare,combat,diamond,lost};
})(typeof module==='undefined'?Vault:require('./engine.js'));
if(typeof module!=='undefined')module.exports=Preview;
