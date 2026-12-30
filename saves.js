'use strict';
// A slot holds only the run. Records, settings and the next item draw belong
// to the player and must never roll back when loading a snapshot.
const Saves = (V=>{
  const ongoing=s=>!!s&&!s.choosing&&(V.active(s)||s.status==='camp');
  const runId=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  const selection=(state,i)=>V.active(state)&&Number.isInteger(i)&&state.room[i]?i:-1;
  const validId=id=>typeof id==='string'&&id.length>0&&id.length<90;
  const validCycle=a=>Array.isArray(a)&&a.length<=3&&new Set(a).size===a.length&&
    a.every(id=>['shield','crystal','scroll'].includes(id));

  const available=(p,id)=>V.starters.includes(id)||p.unlocked.includes(id);
  function award(p){
    const s=p.state;
    if(!V.arcade(s)||s.status!=='won'||!V.starters.includes(s.hero))return null;
    const id=V.unlocks[s.hero];
    if(available(p,id))return null;
    p.unlocked.push(id);
    return id;
  }
  function read(raw){
    const p=V.restore(raw);
    p.id=validId(raw?.id)?raw.id:runId();
    p.chosen=selection(p.state,raw?.chosen);
    p.draw=validCycle(raw?.draw)?raw.draw.slice():p.state.itemCycle.slice();
    p.still=raw?.still===true;
    p.slots=Array.from({length:3},(_,i)=>{
      const slot=raw?.slots?.[i];
      if(!validId(slot?.id)||!V.valid(slot.state)||!ongoing(slot.state))return null;
      return {id:slot.id,state:structuredClone(slot.state),chosen:selection(slot.state,slot.chosen)};
    });
    p.unlocked=V.specialists.filter(id=>Array.isArray(raw?.unlocked)&&raw.unlocked.includes(id));
    // Older profiles identify the class only for the last retained victory.
    award(p);
    retire(p);
    return p;
  }
  function retire(p){
    if(!V.arcade(p.state)&&p.state.status==='lost'){
      p.slots=p.slots.map(slot=>slot?.id===p.id?null:slot);
    }
  }
  function writeSlot(p,i,replace=false){
    if(!Number.isInteger(i)||i<0||i>2||!ongoing(p.state)||(p.slots[i]&&!replace))return false;
    p.slots[i]={id:p.id,chosen:p.chosen,state:structuredClone(p.state)};
    return true;
  }
  function loadSlot(p,i){
    if(!Number.isInteger(i)||!p.slots[i])return false;
    const slot=p.slots[i];
    p.state=structuredClone(slot.state);
    p.id=slot.id;
    p.chosen=slot.chosen;
    return true;
  }
  function start(p,mode,hero,repeat=false){
    if(!repeat&&mode==='arcade'&&!available(p,hero))return false;
    const previous=p.state;
    if(repeat)p.state=V.retry(previous);
    else{
      if(previous.choosing){
        p.state=mode==='arcade'?previous:V.fresh(false,previous.initial,'classic');
      }else p.state=V.fresh(false,null,mode,{itemCycle:p.draw});
      if(mode==='arcade')V.enlist(p.state,hero);
      p.draw=p.state.itemCycle.slice();
    }
    // A retry starts back in room one. It is a separate attempt even when
    // the deck matches another slot exactly.
    p.id=runId();
    p.chosen=-1;
    return true;
  }
  return {read,available,award,ongoing,writeSlot,loadSlot,start,retire};
})(typeof module==='undefined'?Vault:require('./engine.js'));
if(typeof module!=='undefined')module.exports=Saves;
