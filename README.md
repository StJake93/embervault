# Embervault

A single-player dungeon card game for phones and laptops. Choose three cards, leave one for the next room and survive all 15 rooms.

[Play Embervault](https://stjake93.github.io/embervault/) · [Rules](RULES.md) · [Roadmap](ROADMAP.md) · [Changes](CHANGELOG.md)

## Play v2.3.1

Choose **New Game → Arcade**. Win with any top-row class to unlock the portrait directly below it. Tap a locked portrait to see the required win. Abilities appear once you earn the class. Your unlocks stay in this browser when you change save slots.

Open **Inventory** or press **I** to see your weapon, supplies, Tempered and relics. On laptops the inventory collapses when the full list would cover controls. On phones, tap the strip below the actions or the chest in landscape. Each new Arcade class deal draws one regular and one cursed relic for each campfire. Retrying keeps those offers. Traps only appear on newly dealt monsters.

Rooms 1–5 always open with a weapon or potion, even after fleeing. The first campfire grants **Tempered** (+1 ATK on all weapons for the rest of the run) for free. Room 15 restores a spent Reforge. Scrolls now return the swapped card halfway down the deck.

Tap **In deck** or press **D** in Arcade to count remaining monsters, weapons and potions. Existing saves and retries keep their original rules.

Choose **New Game** to pick a mode or **Resume Game** to continue your latest hand or campfire. A completed vault offers the next descent until you replace the autosave.

New here? Try **Tutorial → The Basics**. The Knight walks you through the first few rooms, then you clear one on your own. **Advanced Mechanics** covers class skills, items, traps, boss attacks and spending Embers. You can take either lesson at any time without affecting your game.

Open **How to Play** for illustrated topics. During a run, select a card and tap the book to jump to its topic. Try a move, then close the guide to return to the same selection.

## Choose a mode

**Arcade** starts you with a strength 5 sword, one Reforge and a shield, crystal or scroll. Choose a class before the deal. Your class stays with you for the run.

- **Knight** can block 2 points of the next damaging hit and takes less damage from kings and aces.
- **Rogue** can halve a bare-handed hit and takes less damage from traps.
- **Mage** can raise a weapon’s rank limit and hits high spades harder.
- **Alchemist** can brew a free heal and store larger potions.
- **Necromancer** can trade HP for weapon strength and takes less damage from weak monsters when fighting barehanded.

Tap your portrait below the cards to use a skill or inspect your gear. The class panel shows how many uses remain or when the skill recharges. Diamonds can be swords, axes, daggers, hammers or staves. Select one to see how it works before equipping it. Watch the boss pattern in rooms 5, 10 and 15. The boss shows the current strike, next strike and picks left. A red card dodges the current strike.

Camp after rooms 5 and 10. Spend **3 Embers** on Rest, Recharge, Sharpen or a relic. Preview your choices before confirming. Save up to one Ember for next time.

**Infinite** starts at depth 1 from New Game or depth 16 after an Arcade win. Each new vault keeps your gear and score, restores up to 5 HP and adds 1 damage to every monster. Infinite tracks your best score and deepest room separately. Your Arcade win and any class unlock are already saved.

**Classic** keeps the original challenge. Start with bare hands, swords only and one Reforge. There are no classes, items, pockets, traps or campfires. Each mode tracks its own records.

## First room

Tap a card to preview its cost. Tap it again to cancel. On your first deal, try equipping the 7, fighting the 9 with it and drinking the potion. Check the damage preview as different weapons block different amounts. Crossed swords mark monsters your weapon can hit. A red slash warns which targets would fall outside your next limit. Tap **Damage** to see the arithmetic or **Compare** to inspect a new weapon. Press **V** for either preview.

Tap the bottle to use a stored potion, the chart for records, the book for rules or the speaker for sound. On a keyboard, use 1 to 4 to select a card, S to open your class, Escape to cancel or pause, ? for help, and Tab and Enter to choose an action.

## Save and return

The game updates one autosave after each move. Choose **Pause → Save Game** to keep a separate copy in one of three slots. Open **Saved Games** to load a snapshot. Loading a slot or starting a new game replaces the autosave. Save your current run first if you want to keep it. Loading over a pending Infinite descent requires confirmation. The first result counts once per attempt across every slot. **Retry this deal** starts a new attempt.

- **Arcade** and **Infinite** let you load a snapshot after defeat.
- **Classic** removes all snapshots of the defeated attempt. Other runs are safe.

Saves, unlocks and records stay in this browser on this device. Clearing site data removes them. Existing v2.0 runs and records carry over automatically on the same site. Older classless runs keep their original rules. Start a new Arcade game to choose a class.

New Arcade deals give all three items in shuffled order before repeating. Loading or retrying preserves the next draw.

## Run locally

From the repository root, start any static server. For example, with Python 3 installed, run

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open [localhost:8000](http://localhost:8000/). The game has no build step, external assets or package dependencies.

## Test and publish

Run the game checks with Node.js 22 or newer.

```sh
node --test tests/*.test.js
```

See [Development and publishing](DEVELOPMENT.md) for the file layout, phone checks and Pages setup.

## Credits

Embervault draws on the dungeon solitaire mechanics of [Scoundrel](https://www.stfj.net/art/2011/Scoundrel.pdf) by Zach Gage and Kurt Bieg (2011). Embervault adds classes, weapon effects, relics, curses, Reforge, Arcade scoring, original pixel graphics and a dungeon backdrop.
