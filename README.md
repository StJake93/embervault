# Embervault

A single-player dungeon card game for phones and laptops. Choose three cards, leave one for the next room and survive all 15 rooms.

[Play Embervault](https://stjake93.github.io/embervault/) · [Rules](RULES.md) · [Roadmap](ROADMAP.md) · [Changes](CHANGELOG.md)

## Play v2.0

**Arcade** starts you with a strength 5 sword, one Reforge and a shield, crystal or scroll. Choose a class before the deal. Your class stays with you for the run.

- **Knight** can block 2 points of the next damaging hit and takes less damage from kings and aces.
- **Rogue** can halve a bare-handed hit and takes less damage from traps.
- **Mage** can raise a weapon’s rank limit and hits high spades harder.
- **Alchemist** can brew a free heal and store larger potions.
- **Necromancer** can trade HP for weapon strength and takes less damage from weak monsters when fighting barehanded.

Tap your portrait below the cards to use a skill or inspect your gear. Each skill recharges after five rooms. Diamonds can be swords, axes, daggers, hammers or staves. Select one to see how it works before equipping it. At the campfires after rooms 5 and 10, choose a standard reward or a relic. Some relics carry a curse that lasts for the rest of the run.

**Classic** keeps the original challenge. Start with bare hands, swords only and one Reforge. There are no classes, items, pockets, traps or campfires. Each mode tracks its own records.

## First room

Tap a card to preview its cost. Tap it again to cancel. Try equipping the 7, fighting the 9 with it and drinking the potion. You’ll start the next room at full health. Crossed swords mark monsters your weapon can hit.

Tap the bottle to use a stored potion, the chart for records, the book for rules or the speaker for sound. On a keyboard, use 1 to 4 to select a card, S to open your class, Escape to cancel, and Tab and Enter to choose an action.

## Returning players

The game saves automatically in this browser. Existing runs and retries keep their old rules. **To choose a class, tap the circular arrow, select Arcade and start a new run.** This replaces your current run. Each set of three new Arcade deals still gives you all three items in shuffled order. Retrying restores the same item, class, deck and weapon types.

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
