# Embervault

A single-player dungeon card game for phones and laptops. Pick three cards, leave one for the next room and survive all 15 rooms. Each monster you defeat with a sword changes what that sword can fight next.

[Play on GitHub Pages](https://stjake93.github.io/embervault/) · [Rules](RULES.md) · [Roadmap](ROADMAP.md) · [Changes](CHANGELOG.md)

## First run

Tap a card to see what it will cost. Tap it again to cancel. Try equipping the 7, fighting the 9 with it and taking the potion. You'll enter the next room on full health with a sword that can hit monsters up to rank 9.

Use the book for the rules, the speaker for sound and the circular arrow to start again. On a keyboard, use 1 to 4 to select a card, Escape to cancel, and Tab and Enter to choose an action.

The game saves locally in the current browser. A new device, browser or site address has its own run and records.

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

Embervault draws on the dungeon solitaire mechanics of [Scoundrel](https://www.stfj.net/art/2011/Scoundrel.pdf) by Zach Gage and Kurt Bieg (2011). Embervault adds Reforge, its own pixel graphics and an original dungeon backdrop.
