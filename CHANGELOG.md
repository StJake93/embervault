# Changelog

## 2.3.1

- Bosses now announce the current strike, next strike and picks left. Room 14 shows the carry. Room 15 keeps the two-card reminder.
- Redrew the J, Q, K and A, the Wraith, the Goblin and the Thorn King. Monster ranks stay fixed when boss damage changes.
- Added Damage and Compare previews, limit warnings, wasted healing and Flee reasons. Ties and costly weapon changes stay neutral.
- Fixed repeated result credit across snapshots and protected pending Infinite descents. Added earlier-rules labels and persistent storage warnings.
- Kept navigation accessible with a full inventory. Campfire offers scroll separately from the confirmation and curse summary.
- No balance, skill, item, camp price or scoring changes. Added browser regressions and tests for saved attempts and combat previews.

## 2.3.0

- Added Thornwood, Iron Foundry and Frostvault with a boss every five rooms. The highlighted strike updates on each pick. Fight previews include the extra damage.
- Added campfire shopping, 3 Embers per visit, one saved Ember, free Tempered and an 8 HP Rest. Pending selections survive saving and closing the game.
- Added Infinite mode, including the option to continue a recorded Arcade win. Keep your equipment as enemies grow stronger. Track depth and cumulative score separately.
- Updated How to Play and Advanced Mechanics. Older deals and their retries keep their original campfires and combat. Classic is unchanged.
- Added save, purchase, boss and descent checks, plus a comparison of three spending strategies in the balance simulator.

## 2.2.1

- Hid ability descriptions for locked classes in the picker and guide. The unlock condition stays visible.
- Added Inventory on phones and a sidebar on wide screens. Press **I** or tap Inventory to inspect equipment, bonuses, curses and supplies.
- Added Sun crest, Night fang, Last bell and War mask. Each camp offers one regular and one cursed relic. Reloads and retries keep the same pair.
- Fixed traps appearing on carried monsters. Only newly dealt monsters are eligible.
- Retuned four unlockable classes. Existing saves and their retries keep the original ability limits and relic offers. Start a fresh Arcade run for the changes.

## 2.2.0

- Added Paladin, Sorcerer, Cleric, Artificer and Assassin. Each unlocks after a win with its paired starting class.
- Added five pixel portraits, locked previews, a victory reveal, skill counters, a dagger reserve and confirmations for targeted skills.
- Preserved unlocks across snapshots. Credited a retained Arcade victory when the old save identifies its class.
- Added an illustrated unlock guide, an advanced tutorial step and regression tests for the new classes. Kept Classic and all five starting classes on their existing rules.
- Compared ten classes on matched deals with and without their active skills. See the [roadmap](ROADMAP.md#v22--unlockable-classes).

## 2.1.2

- Protected new Arcade deals and flee redraws through room 5. Each includes at least one weapon or potion.
- Added Tempered at the first campfire. Every weapon gains +1 ATK for the run alongside the chosen reward.
- Restored a spent Reforge on entering room 15. Scroll swaps now return the chosen card halfway down the remaining deck.
- Added remaining card counts to the Arcade deck button and the D key. Updated weapon previews, tutorials and How to Play.
- Kept Classic and earlier runs on their existing rules, including retries. Added regression tests and a second set of simulation seeds.

## 2.1.1

- Redrew the axe and dagger with matching edges, balanced the hammer and centred the staff's orb.
- Gave the ghost a rounder head, bright eyes and four even folds. Tidied the Watcher, skull, slime, demon and its Wraith variant.
- Adjusted four class portraits, the potion, the Bone charm and the crossed swords. Added tests for sprite colours and symmetry.

## 2.1.0

- Added a start screen on every launch, a pause menu and a reduced-motion setting.
- Added three manual save slots alongside automatic resume. Existing v2.0 hands, campfires and records carry over. Classic defeat removes every snapshot of that attempt. Arcade saves remain playable.
- Rebuilt How to Play with 15 interactive examples. Selecting a card opens its topic and closing the guide restores the selection.
- Added two replayable Knight tutorials with highlighted controls, scripted rooms and a final room to solve independently. Practice leaves real runs and records untouched.
- Added regression tests for save migration, permadeath, the item draw, guide examples and both tutorials.

## 2.0.0

- Added Knight, Rogue, Mage, Alchemist and Necromancer to new Arcade runs. Each class has a passive and a skill that recharges after five rooms.
- Added original pixel portraits and distinct swords, axes, daggers, hammers and staves. Combat previews include weapon effects, abilities, traps and relics.
- Added two relic choices to each campfire. A cursed relic shows its cost and asks for confirmation.
- Preserved Classic, existing runs, records and the shuffled item cycle. Retrying a class run restores its class, card order, weapon assignments and original item.
- Added tests for class interactions and a repeatable balance comparison for all five classes and every relic pair.

## 1.2.1

- Fixed the opening hand always awarding a shield. Arcade now draws items separately from the cards.
- Each shuffled set of three new Arcade runs includes a shield, a crystal and a scroll. Consecutive new runs always have different items.
- Reloading, retrying a deal or playing Classic keeps your place in the draw. Existing runs retain their original item and whether it was used.

## 1.2.0

- Added a refillable pocket for up to 5 HP and one single-use shield, crystal or scroll to each Arcade deal.
- Marked trapped monsters in five Arcade rooms. Attack previews include the penalty and any shield protection. Leaving, fleeing or swapping the marked card disarms the trap.
- Added live and historical statistics for both modes. Tap the chart under the cards to see them.
- Kept Classic gameplay and scoring intact. Existing runs retain their cards, health and score. Detailed records start in v1.2.
- Added save, combat, item and statistics tests and updated the repeatable balance comparison.

## 1.1.0

- Added Arcade as the default for new players. Start with a strength 5 sword, earn points for monsters and rooms, and keep earned points on defeat.
- Added campfires after rooms 5 and 10. Rest, recharge Reforge or sharpen the equipped sword.
- Kept the original rules and scoring in Classic. Each mode has separate records. Existing v1.0 saves on the same site continue in Classic.
- Added sword badges, a 15-room progress bar and a potion indicator. Spent potions turn grey.
- Added gameplay tests for Arcade and a repeatable comparison of both modes on matching deals.

## 1.0.1

- Redrew the restart arrow with a distinct arrowhead and open arc.
- Prepared the static game for GitHub Pages. Included the rules, project roadmap, local development instructions and gameplay checks.

## 1.0.0

- Introduced the 15-room dungeon, 44-card deck and one-use Reforge.
- Added combat previews, local saves, replayable deals, pixel art and sound effects.
