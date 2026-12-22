# Development and publishing

## Layout

| Location | Responsibility |
| --- | --- |
| `docs/index.html` and `docs/game.css` | Screen layout and responsive controls |
| `docs/engine.js` | Deck, legal moves, combat, scoring and save validation |
| `docs/play.js` | Interaction, browser storage, sound and dialogs |
| `docs/pixels.js` | Pixel sprites and wordmark |
| `docs/*.png`, `docs/*.svg`, `docs/*.ttf` | Background, icons and pixel font |
| `tests/` | Node tests for the game engine |

Keep paths relative so the same files work under the project's `/embervault/` URL and on a local server. Keep private configuration out of the public repository.

## Check a change

1. Run `node --test tests/*.test.js` from the root.
2. Serve `docs/` as described in [the README](README.md).
3. Check a narrow portrait screen, landscape phone and laptop. Confirm the action buttons are reachable and there is no sideways scrolling.
4. Select and cancel a card. Equip a sword, fight, heal, flee and try fleeing again. Reload in the middle of a room.
5. Confirm the blade badges update when you change the sword limit. Take a potion, check other potions turn grey and carry one into the next room.
6. In Arcade, reload at a campfire. Take one reward, then reload and confirm the same next room appears without a second reward.
7. Verify a loss, a victory, both restart paths, keyboard controls and the sound toggle. Switch modes and confirm the records stay separate.
8. Try a trap with and without the shield. Check the preview against actual HP loss. Carry the monster to disarm it and try swapping it with a scroll on a different deal.
9. Store a spent potion, reload and drink it in the next room. Check the crystal keeps the rank limit, then replace the sword.
10. Open statistics. Verify a finished run increments the correct mode once, including after a reload.
11. From a fresh save, start six Arcade deals. Check that each group of three contains one of each item, with no consecutive repeats. Reload or retry midway and confirm the same item returns.

## Compare difficulty

Run `node scripts/balance.js 5000` to repeat the [v1.2 comparison](ROADMAP.md#v12-balance-check). The optional argument sets the number of deals per mode. A fixed seed gives both modes the same shuffled deck in each pair. A separate seed controls the Arcade item draw so it cannot change the test decks.

The planner tries legal moves within the visible room. It values health, stored healing, equipment, the card left behind and an unused Reforge. It arms the shield early, uses a crystal on a strong sword or in danger, and swaps out a threat when a room looks particularly risky. The scroll draws an unseen card. At a campfire it heals at 13 HP or below, then prioritises a spent charge, healing and finally sharpening. A room with no surviving path and no legal flee counts as a loss. Each run uses a fresh shuffle, so the fixed opening tutorial hand is excluded. Use these results to compare changes alongside human playtests.

## GitHub Pages

The source lives on `main`. GitHub Pages serves the root of `gh-pages`. Only the contents of `docs/` are published. The empty `.nojekyll` file keeps the assets as ordinary static files.

1. Update the version in `docs/index.html` (including the asset query strings), the in-game credits and the changelog. Commit and push the reviewed changes to `main`.
2. From that clean checkout, run `sh scripts/publish.sh`. It tests the game, creates a release commit from the exact game directory and pushes it to `gh-pages`. It never force-pushes.
3. Check [Actions](https://github.com/StJake93/embervault/actions) for a successful Pages deployment. Open [the game](https://stjake93.github.io/embervault/) and verify the first deal, font, backdrop and controls.
4. To roll back, revert the change on `main`, push the revert and publish again.

If publishing ever needs resetting, use [Settings → Pages](https://github.com/StJake93/embervault/settings/pages) and select **Deploy from a branch**, **gh-pages** and **/(root)**.

[GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
