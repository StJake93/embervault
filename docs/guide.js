'use strict';
// Build every example from scratch. Even a lethal demo or a second visit to
// the same topic cannot affect the hand sitting behind the guide.
const Guide=((V,L)=>{
  const topics={
    rooms:['Rooms and health','heart','Clear 15 rooms with at least 1 HP. Take three of four cards in any order. The fourth stays in its slot. In room 15, resolve both remaining cards. Arcade and Infinite deals and flee redraws include a weapon or potion through room 5. Tap the deck to see counts.'],
    combat:['Fighting monsters','crossed','Clubs and spades are monsters. J, Q, K and A have ranks 11, 12, 13 and 14. Tap Damage or press V to see both HP costs. A weapon blocks up to its ATK. Bare hands preserve your limit. At 0 HP you fall.'],
    limits:['Limits and Reforge','anvil','A weapon hit sets the highest rank it can hit next. Equal ranks are allowed. Crossed swords mean a hit is legal. A broken blade marks a monster out of reach. Red slashes warn which monsters a weapon hit would lock out. All modes start with one Reforge. Arcade and Infinite restore it on entering room 15.'],
    weapons:['Weapons','sword','Diamonds replace your weapon and clear the limit. The corner shows rank. Tap Compare or press V to preview the switch against visible monsters. Check which upgrades you would lose. Classic has swords only.'],
    potions:['Drinking potions','potion','Hearts heal up to 20 HP. Only the first drink each room works, even at full health. Check wasted HP before drinking. Grey hearts still cost a pick. Leave one for later or store it in Arcade or Infinite.'],
    flee:['Fleeing','boot','Flee before taking a card to move the entire hand to the bottom. The room number stays the same. You must face the replacement hand. You cannot flee the final room.'],
    skills:['Class skills','knight','In Arcade or Infinite, tap your portrait or equipped weapon to see your class. Passives work automatically. Check your class panel for the pick cost, remaining uses or recharge time. Armed effects cannot stack.'],
    unlocks:['Unlocking classes','paladin','Clear Arcade with a top-row class to unlock the portrait below it. Only the first result counts for each attempt. Retry starts a fresh attempt. Classic and practice do not. Skills are revealed when you unlock the class. Unlocks stay in this browser across save slots.'],
    pocket:['Potion pocket','potion','In Arcade and Infinite, Store costs a pick and works even on a spent heart. Most classes can store 5 HP. Tap the bottle to check your capacity. Tap the bottle to drink later without a pick. This still uses your one drink for the room.'],
    items:['Single-use items','shield','Each new Arcade or Infinite deal gives one item. Each set of three deals includes all three items in shuffled order. Use one without spending a pick. A retry restores the original item.'],
    traps:['Traps','spikes','In Arcade and Infinite rooms 3, 6, 9, 12 and 14, only the first newly dealt monster gets a trap. A carried card stays safe. Add 3 damage after weapon protection, or 1 for a Rogue. Leave it behind, flee, swap it or use a staff to disarm it.'],
    boss:['Bosses','stag','In Arcade and Infinite, bosses attack on picks in rooms 5, 10 and 15. Strike applies now. Next applies after one pick. Fights take this much extra damage after weapon protection. Red cards and instant kills dodge it. Free actions keep the same number. Clear the room to win.'],
    camp:['Spending Embers','ember','After rooms 5 and 10, spend 3 Embers plus up to 1 saved. Rest heals up to 8 HP or recharge a spent Reforge for 1. Sharpen costs 2 for +1 ATK until you switch weapons. Buy each once. Tap again to remove, then confirm. Your first camp grants Tempered (+1 ATK on every weapon) for free.'],
    relics:['Relics and curses','ruby','Buy one relic per camp. A regular relic costs 3 Embers. Cursed relics cost 2 and have a drawback. Review the curse before confirming. Relics last for this run. Open Inventory to check your build. Offers stay the same on a retry. Infinite skips relics you already own.'],
    infinite:['Infinite mode','wyrm','Choose Infinite or continue after an Arcade win. Each new vault reshuffles the deck. Keep your class, gear, relics, pocket, saved Ember and unused item. Heal up to 5 HP. Reforge and limited skills refill. A spent item is replaced. Only Arcade wins unlock classes.'],
    score:['Modes and scoring','runes','The deck holds 26 monsters and the 2 to 10 of both red suits. Tap the chart to see statistics. Arcade and Classic record wins and streaks. Infinite tracks your best score and greatest depth separately.'],
    saves:['Saving a run','chest','Pause to save a snapshot in one of three slots. Resume Game opens your latest autosave. Saves stay in this browser. A Classic defeat clears every snapshot of that attempt. Arcade snapshots survive defeat. Replaying a finished attempt leaves records unchanged.'],
    controls:['Controls','pause','Tap a card to preview it and again to cancel. Press 1–4 to choose, S for your class, D for the Arcade deck, I for inventory, Escape to cancel or pause, and ? for help. Tab and Enter also work. Select a card before opening the book for its topic.']
  };
  const ids=Object.keys(topics);
  function context(s,i){
    const c=s.room[i];
    if(!c)return V.boss(s)?'boss':'contents';
    if(c[0]==='D')return 'weapons';
    if(c[0]==='H')return 'potions';
    if(V.trapped(s,i))return 'traps';
    return s.sword&&!V.canHit(s,c)?'limits':'combat';
  }
  function example(id,step,unlocked=[]){
    const s=id==='traps'?L.deal(['D7','H6','S9','C4'],3):
      id==='potions'?L.deal(['C4','H8','S9','H6']):L.deal(['C4','S3','S9','H6','C7','D10','H8','C12']);
    // Point at the relevant part of the hand before and after each move.
    const focus={rooms:[3,2],combat:[1,2,2],limits:[0,2,2],potions:[1,2],
      pocket:[0,1,1],traps:[0,1],saves:[0,1],flee:[-1,-1]};
    const highlight=focus[id]?.[step]??0;
    const result=(pics,label,caption,count=2)=>({s,pics,label,caption,count,highlight});
    const move=(name,i)=>{if(!V.move(s,name,i))throw Error('Invalid guide move '+name)};
    switch(id){
      case 'rooms':
        s.hp=14;
        move('blade',0);move('blade',1);
        if(step)move('drink',3);
        return result([0,1,2,3],step?'Reset room':'Drink +6 HP',step?'Room 2 · 20 HP. The 9 stayed. Three new cards filled the gaps.':'Room 1 · 14 HP. Take the potion as your third pick. Watch the 9.');
      case 'combat':
        if(step)move(step===1?'blade':'fist',2);
        return result(['sword',2,'heart'],['Use sword','Try bare hands','Reset fight'][step],
          ['Sword 5 vs bat 9. Compare two ways to fight from 20 HP.','16 HP left. You blocked 5 and set your limit to 9.','11 HP left. You kept the weapon free to hit any rank.'][step],3);
      case 'limits':
        if(step)move('blade',0);
        if(step===2)move('forge');
        return result([0,1,2],['Hit the 4','Reforge','Reset example'][step],
          ['Any rank. Hit the slime and watch the symbols above the other monsters.','Limit 4. You can hit the 3, but the 9 is out of reach.','Any rank. The 9 is back in reach. Your charge is spent.'][step],3);
      case 'weapons':{
        const types=Object.keys(V.weapons),kind=types[step],w=V.weapons[kind];
        s.weapon=kind;s.sword=7;
        return result([kind,2],'Try '+types[(step+1)%types.length],w.name+' 7 vs 9 · Lose '+V.forecast(s,2).blade+' HP. '+w.effect,types.length);
      }
      case 'potions':
        s.hp=17;
        if(step)move('drink',3);
        return result(['heart',3,1],step?'Reset potions':'Drink the 6',step?'20 HP. The 8 turns grey and heals 0 HP this room.':'17 HP. Only 3 HP will fit, even with a 6.');
      case 'flee':
        if(step)move('flee');
        return result([0,1,2,3],step?'Reset room':'Flee room',step?'Still room 1. You must play this hand.':'Room 1. Send these four cards to the bottom.');
      case 'unlocks':{
        const base=V.starters[step],id=V.unlocks[base],h=V.heroes[id];
        const earned=unlocked.includes(id);
        const caption=earned?h.name+' unlocked by '+V.heroes[base].name+'. '+h.skill+' · '+h.effect:
          'Win as '+V.heroes[base].name+' to unlock '+h.name+'.';
        return result([earned?id:'lock',base],'Next pair',caption,V.starters.length);
      }
      case 'skills':{
        const names=V.starters.concat(V.specialists.filter(id=>unlocked.includes(id))),h=V.heroes[names[step]];
        return result([names[step]],'Meet '+V.heroes[names[(step+1)%names.length]].name,h.name+' · '+h.passive+' '+h.skill+' · '+h.effect+(h.uses?' '+h.uses+' per run.':''),names.length);
      }
      case 'pocket':
        s.hp=11;
        if(step)move('store',3);
        if(step===2)move('sip');
        return result([3,'potion'],['Store','Drink +5 HP','Reset pocket'][step],
          ['11 HP. Store the 6 instead of drinking it.','11 HP. Pocket +5. You still have your drink.','16 HP. Pocket empty. You have two picks left.'][step],3);
      case 'items':
        return result([['shield','crystal','scroll'][step]],['Show crystal','Show scroll','Show shield'][step],
          ['Shield · Arm to block up to 4 on the next damaging hit, including traps. Lower it to save it.','Crystal · Add 2 ATK until you change weapons. The rank limit stays.','Scroll · Swap one card with the top of the deck. The old card returns halfway down the deck.'][step],3);
      case 'traps':
        if(step)move('shield');
        return result([2,'shield'],step?'Lower shield':'Arm shield', 'Sword 5 vs 9 plus a trap. '+(step?'Shield blocks 4. ':'')+'Lose '+V.forecast(s,2).blade+' HP.');
      case 'boss':{
        const chapter=V.chapters[step];
        return result([chapter.id],'Next boss',chapter.boss+' · Damage per pick · '+chapter.pattern.map(n=>'+'+n).join(' / '),3);
      }
      case 'infinite':
        return result(step?['wyrm','heart']:['sword','runes'],step?'Show victory':'Descend',step?
          'Depth 16 · Each monster gains 1 damage before protection. Ranks and limits stay the same. Each further vault adds another 1.':
          'Depth 15 · Your Arcade win is safe. Continue into Infinite with your score and equipment.');
      case 'camp':
        return result([['heart','anvil','sword'][step]],['Try Recharge','Try Sharpen','Try Rest'][step],
          ['Rest · At 17 HP, resting gives 3 HP.','Recharge · Restore a spent charge. Use Reforge separately to clear the limit.','Sharpen · Sword 7 becomes Sword 8. Your current limit stays.'][step],3);
      case 'relics':{
        const ids=Object.keys(V.relics),r=V.relics[ids[step]];
        return result([ids[step]],'Next relic','Room '+r.room+' · '+r.name+' · '+r.effect+(r.curse?' Curse · '+r.curse:''),ids.length);
      }
      case 'score':
        return result(step?['fist','heart']:['sword','runes'],step?'Show Arcade':'Show Classic',step?
          'Classic · Start unarmed. Score remaining HP on escape. Finish on a potion at 20 HP to add its rank. On defeat, subtract the ranks of all remaining monsters from zero.':
          'Arcade · Start with Sword 5. Earn 10 × monster rank, 50 per room and 10 per HP on escape. A fatal attack earns nothing. Keep points on defeat.');
      case 'saves':
        s.hp=12;
        if(step)move('drink',3);
        return result(['chest',step?'heart':3],step?'Reset example':'Drink +6 HP',step?'Slot 1 still holds 12 HP and the potion. Resume now restores 18 HP.':'Slot 1 and Resume both hold this hand at 12 HP. Drink the 6.');
      case 'controls':
        return result([['pause','book','sound'][step]],['Show book','Show speaker','Show pause'][step],
          ['Pause · Continue, save or return to the start screen.','Book · Browse topics or replay a tutorial at any time.','Speaker · Toggle sound. Settings also lets you reduce motion.'][step],3);
    }
  }
  return {topics,ids,example,context};
})(typeof module==='undefined'?Vault:require('./engine.js'),typeof module==='undefined'?Lessons:require('./lessons.js'));
if(typeof module!=='undefined')module.exports=Guide;
