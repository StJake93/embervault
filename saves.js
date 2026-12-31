'use strict';
// A slot holds only the run. Records, settings and the next item draw belong
// to the player and must never roll back when loading a snapshot.
const Saves = (V=>{
  const canDescend=s=>!!s&&V.journey(s)&&s.status==='won'&&(s.recorded||s.endless);
  const earlier=s=>V.arcade(s)&&!s.choosing&&!V.journey(s);
  const ongoing=s=>!!s&&!s.choosing&&(V.active(s)||s.status==='camp');
  const runId=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  const selection=(state,i)=>V.active(state)&&Number.isInteger(i)&&state.room[i]?i:-1;
  const validId=id=>typeof id==='string'&&id.length>0&&id.length<90;
  const validCycle=a=>Array.isArray(a)&&a.length<=3&&new Set(a).size===a.length&&
    a.every(id=>['shield','crystal','scroll'].includes(id));

  const available=(p,id)=>V.starters.includes(id)||p.unlocked.includes(id);
  // Keep one completion per attempt outside the rewindable game state.
  // At most four IDs can still be reached (Resume and three manual slots).
  function prune(p){
    p.credited=p.credited.filter(id=>id===p.id||p.slots.some(slot=>slot?.id===id));
  }
  function finish(p){
    const s=p.state;
    if(s.endless||s.recorded||!['won','lost'].includes(s.status))return null;
    p.replay=p.credited.includes(p.id);
    if(p.replay){
      s.recorded=true; // Replays can still descend after a win.
      return null;
    }
    if(!V.recordRun(p.stats,s))return null;
    const unlocked=award(p);
    p.credited.push(p.id);
    return unlocked;
  }
  function award(p){
    const s=p.state;
    if(s.endless||!V.arcade(s)||s.status!=='won'||!V.starters.includes(s.hero))return null;
    const id=V.unlocks[s.hero];
    if(available(p,id))return null;
    p.unlocked.push(id);
    return id;
  }
  function read(raw){
    const p=V.restore(raw);
    const counter=n=>Number.isSafeInteger(n)&&n>=0?n:0;
    p.infinite={depth:counter(raw?.infinite?.depth),best:counter(raw?.infinite?.best)};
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
    p.credited=Array.isArray(raw?.credited)?[...new Set(raw.credited.filter(validId))]:[];
    p.replay=!!p.state.recorded&&raw?.replay===true;
    // A retained pre-2.3.1 result is the only past attempt we can identify.
    if(!p.credited.includes(p.id)){
      award(p);
      if(p.state.recorded)p.credited.push(p.id);
    }
    retire(p);
    return p;
  }
  function track(p){
    if(!p.state.endless)return;
    p.infinite.depth=Math.max(p.infinite.depth,V.depth(p.state));
    p.infinite.best=Math.max(p.infinite.best,V.points(p.state));
  }
  function descend(p,random=Math.random){
    const next=V.descend(p.state,random);
    if(!next)return false;
    p.replay=false;
    p.state=next;
    p.chosen=-1;
    track(p);
    return true;
  }
  function retire(p){
    track(p);
    if(!V.arcade(p.state)&&p.state.status==='lost'){
      p.slots=p.slots.map(slot=>slot?.id===p.id?null:slot);
    }
    prune(p);
  }
  function writeSlot(p,i,replace=false){
    if(!Number.isInteger(i)||i<0||i>2||!ongoing(p.state)||(p.slots[i]&&!replace))return false;
    p.slots[i]={id:p.id,chosen:p.chosen,state:structuredClone(p.state)};
    prune(p);
    return true;
  }
  function loadSlot(p,i){
    if(!Number.isInteger(i)||!p.slots[i])return false;
    const slot=p.slots[i];
    p.state=structuredClone(slot.state);
    p.replay=false;
    p.id=slot.id;
    p.chosen=slot.chosen;
    prune(p);
    return true;
  }
  function start(p,mode,hero,repeat=false){
    const endless=mode==='infinite';
    if(endless)mode='arcade';
    if(!repeat&&mode==='arcade'&&!available(p,hero))return false;
    const previous=p.state;
    if(repeat)p.state=V.retry(previous);
    else{
      if(previous.choosing){
        p.state=mode==='arcade'?previous:V.fresh(false,previous.initial,'classic');
      }else p.state=V.fresh(false,null,mode,{itemCycle:p.draw});
      if(mode==='arcade'){
        V.enlist(p.state,hero);
        V.begin(p.state,endless);
      }
      p.draw=p.state.itemCycle.slice();
    }
    // A retry starts back in room one. It is a separate attempt even when
    // the deck matches another slot exactly.
    p.replay=false;
    p.id=runId();
    prune(p);
    p.chosen=-1;
    return true;
  }
  return {canDescend,earlier,finish,track,descend,read,available,award,ongoing,writeSlot,loadSlot,start,retire};
})(typeof module==='undefined'?Vault:require('./engine.js'));
if(typeof module!=='undefined')module.exports=Saves;
