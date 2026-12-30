'use strict';
// All teaching examples use fixed decks and rolls. Nothing here reads the
// player's draw cycle, settings, current run or records.
const Lessons=(V=>{
  const cards=V.fresh(false,null,'classic',null,()=>0).initial.sort();
  function deal(order,room=1){
    const deck=order.concat(cards.filter(c=>!order.includes(c)));
    const s=V.fresh(false,deck,'arcade',null,()=>0);
    V.enlist(s,'knight',()=>.999);
    V.begin(s);
    s.gear=['axe','hammer','dagger','staff','staff','sword','axe','dagger','hammer'];
    s.cleared=(room-1)*3;
    if(s.cleared){
      // The advanced lesson starts after two completed rooms.
      s.initial=s.deck.splice(-s.cleared).concat(s.room,s.deck);
      s.trap=s.room.find(V.monster)||null;
    }
    return s;
  }
  function start(id){
    if(id==='basics'){
      return deal(['C4','D7','S9','H6', 'S12','C8','H5', 'C11','D3','S13', 'D8','C5','S10','H4']);
    }
    const s=deal(['D8','C13','H8','S4', 'D9','C6','H3', 'D10','D5','S11', 'C7','H7','S9'],3);
    s.hp=14;
    return s;
  }
  const look=(target,text)=>({target,text,read:true});
  const tap=(target,text)=>({target,text});
  const pick=(slot,text)=>tap('[data-slot="'+slot+'"]',text);
  const act=(action,text)=>tap('[data-act="'+action+'"]',text);
  const courses={
    basics:{
      name:'The Basics',icon:'sword',
      intro:'Equip a sword, fight, heal and find a route through the first rooms.',
      hint:s=>s.room.includes('D8')?'Try the axe before fighting. You can leave the rank 10 Watcher behind.':
        s.room.includes('H4')&&s.hp<20?'Drink the 4 to recover health. You only need three cards.':
        'Check both attacks before committing. Leave the most expensive fight behind.',
      steps:[
        look('#life','Stay alive through 15 rooms. This is your health. At 0 HP, the run ends.'),
        look('#floor','The gold bar tracks rooms cleared. Take three cards in each room. The fourth stays.'),
        look('#stock','40 cards remain. During play, tap the deck to count monsters, weapons and potions. In the last room, take both cards.'),
        pick(1,'Diamonds are weapons. Tap the 7 to preview the sword.'),
        act('equip','Your starting sword blocks 5. Equip this one to block 7.'),
        pick(2,'Spades and clubs are monsters. Tap the bat to see both ways to fight.'),
        act('blade','The bat deals 9. Your sword blocks 7, so you’ll lose 2 HP. Use the sword.'),
        look('.equipment','You survived with 18 HP. Your weapon can now hit monsters up to rank 9.'),
        pick(3,'Hearts restore health. Tap the potion to check how much it will heal.'),
        act('drink','Only one drink works each room. Drink now to reach 20 HP.'),
        pick(0,'The slime stayed when the other cards refilled. Tap the slime.'),
        act('fist','Using your sword would drop its limit to 4. Take 4 damage with bare hands to keep the limit at 9.'),
        pick(1,'The broken blade marks a monster above your limit. Tap the queen, worth 12.'),
        act('forge','Tap Reforge. Even if you spend your charge now, you’ll get it back in room 15.'),
        act('confirm','Confirm Reforge to remove the limit. This costs no card pick.'),
        act('blade','Your sword can hit the queen now. Use it to block 7 of the 12 damage.'),
        pick(3,'You have one pick left. Tap the 5 of hearts.'),
        act('drink','Drink to recover 5 HP and leave the 8 for the next room.'),
        look('#points','Defeating monsters and clearing rooms earn points in Arcade. Tap this chart during a run to see your records.'),
        look('#audio','The speaker turns sound effects on and off.'),
        look('#guide','The book opens How to Play. Select a card first to go straight to its topic.'),
        look('#pause','Pause here to save a snapshot or return to the start screen. Practice leaves all real games untouched.'),
        act('flee','Tap Flee room before your first pick to send all four cards to the bottom. You must play the next hand.')
      ]
    },
    advanced:{
      name:'Advanced Mechanics',icon:'crystal',
      intro:'Try a class skill, counter a trap and weigh a curse at a campfire.',
      hint:s=>s.trap&&(s.weapon==='staff'||s.room.includes('D5'))?'A staff ignores the trap when you attack with it. Check the damage preview before you commit.':
        s.room.includes('H7')?'Try storing the heart if you are at full health. It still counts as a pick.':
        'Compare the damage previews. Leave the hardest fight for later and take the other three cards.',
      steps:[
        look('#floor','You’re a Knight in room 3. Each Arcade class has a passive effect and a skill you can activate.'),
        look('#mode','Win Arcade as a Knight to unlock the Paladin. Each starting class unlocks the portrait below it. Practice wins don’t count.'),
        tap('#mode','Tap your Knight portrait to inspect your passive and skill.'),
        act('power','Kings and aces automatically deal 1 less. Arm Bulwark to block another 2 on the next hit that hurts.'),
        pick(0,'Your skill is armed. Tap the 8 of diamonds to inspect the axe.'),
        act('equip','Axes gain 2 ATK against jacks through aces and lose 2 against lower ranks. Equip it for the king.'),
        tap('#tool','Your single-use item is a shield. Other deals can give a crystal for +2 ATK or a scroll to swap a card. Tap the shield.'),
        act('shield','Arm the shield. It absorbs up to 4 damage after Bulwark, including damage from traps.'),
        pick(1,'The red trap adds 3 damage. You can leave it, flee or swap the card to disarm it. Tap the trapped king.'),
        act('blade','The axe blocks 10. The Knight, Bulwark and shield cover the rest, including the trap. Use the axe.'),
        look('#mode','The shield is spent. Bulwark recharges five rooms after activation, in room 8. Fleeing won’t speed it up.'),
        pick(2,'Tap the heart. You can store a potion instead of drinking it.'),
        act('store','Store 5 HP for later. This costs a pick, even if you already drank this room.'),
        tap('#potion','Your potion came with you into room 4. Tap the bottle under the cards.'),
        act('sip','Drink from your pocket. It uses this room’s drink, but costs no pick.'),
        pick(0,'Tap the dagger. Its limit never falls below 7, but it loses 3 ATK against higher ranks.'),
        act('equip','Equip the dagger. Switching weapons clears the old limit.'),
        pick(3,'Tap the rank 4 ghost to see what the dagger does.'),
        act('blade','Use the dagger. The next limit will be 7 instead of 4.'),
        pick(1,'The dagger can still hit the 6. Tap the goblin.'),
        act('blade','Use the dagger and carry the spent potion into the next room.'),
        look('#boss','The Thorn King adds 2 damage to the first pick, 0 on pick two and 1 on pick three. Pick a red card to dodge a strike.'),
        pick(0,'Tap the hammer. Its first strike gains 2 ATK. Later hits lose 3 until you Reforge.'),
        act('equip','Equip the hammer for a strong opening strike.'),
        pick(3,'Tap the jack. Its rank is 11.'),
        act('blade','Your first strike blocks 12. Use the hammer.'),
        pick(2,'That potion is ready again. Tap it.'),
        act('drink','Drink to finish room 5. A campfire appears after rooms 5 and 10.'),
        tap('[data-buy="ruby"]','You get Tempered for free and 3 Embers to spend. Tap the Blood ruby to preview its curse.'),
        tap('[data-buy="ruby"]','The ruby adds 2 ATK, but future hearts heal 3 less. Tap it again to remove it.'),
        tap('[data-buy="ring"]','Choose the Flint ring for 3 Embers. It adds 1 ATK against clubs for the whole run.'),
        act('checkout','Confirm your purchase. At each camp, you can save one unused Ember for later.')
      ]
    }
  };
  return {deal,start,courses};
})(typeof module==='undefined'?Vault:require('./engine.js'));
if(typeof module!=='undefined')module.exports=Lessons;
