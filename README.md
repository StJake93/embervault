# Embervault

A single-player dungeon card game for phones and laptops. Pick three cards, leave one for the next room and survive all 15 rooms. Each monster you defeat with a sword changes what that sword can fight next.

[Play on GitHub Pages](https://stjake93.github.io/embervault/) · [Rules](RULES.md) · [Roadmap](ROADMAP.md) · [Changes](CHANGELOG.md)

## Choose a mode

**Arcade** is the default in v1.2. Start with a strength 5 sword and a single-use item. Save a potion for later, dodge traps and choose a reward after rooms 5 and 10. You keep your points if you die.

**Classic** keeps the original challenge. Start with bare hands, one Reforge and no campfires. Each mode tracks its own runs, wins and best score.

Tap the mode name below the cards or the circular arrow to change modes. Starting a new run replaces the current one.

## New in v1.2

- Select a heart and tap **Store** to pocket up to 5 HP. Tap the bottle below the cards to drink it later.
- Tap the shield, crystal or scroll below the cards to see its effect. Each shuffled set of three new Arcade runs gives you one of each. Retrying a deal restores its original item.
- A red **Trap +3** strip warns of extra damage. Leave that monster for the next room to disarm it.
- Tap the bar chart beside the score or pick count for your statistics in either mode.

## First run

Tap a card to see what it will cost. Tap it again to cancel. Try equipping the 7, fighting the 9 with it and taking the potion. You'll enter the next room on full health with a sword that can hit monsters up to rank 9.

Crossed swords show which monsters you can hit with your weapon. The potion indicator tells you whether you can still heal this room. Use the book for the rules and the speaker for sound. On a keyboard, use 1 to 4 to select a card, Escape to cancel, and Tab and Enter to choose an action.

The game saves automatically in this browser. Existing v1.0 saves at the same site address open in Classic. Existing v1.1 saves keep their mode, hand and score. A new device, browser or domain starts with a separate save.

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

Embervault draws on the dungeon solitaire mechanics of [Scoundrel](https://www.stfj.net/art/2011/Scoundrel.pdf) by Zach Gage and Kurt Bieg (2011). Embervault adds Reforge, Arcade scoring, campfire choices, original pixel graphics and a dungeon backdrop.
