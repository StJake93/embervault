# Development and publishing

## Layout

| Location | Responsibility |
| --- | --- |
| `docs/index.html`, `docs/game.css` and `docs/menus.css` | Screen layout and responsive controls |
| `docs/engine.js` | Deck, legal moves, combat, scoring and save validation |
| `docs/preview.js` | Read-only weapon comparison, carry and damage descriptions |
| `docs/play.js` | Interaction, browser storage, sound and dialogs |
| `docs/saves.js` | Local profile, snapshot isolation, validation and Classic permadeath |
| `docs/lessons.js` | Fixed practice deals, instructions, target selectors and hints |
| `docs/guide.js` | Topic selection and isolated examples |
| `docs/pixels.js` | Pixel sprites and wordmark |
| `docs/*.png`, `docs/*.svg`, `docs/*.ttf` | Background, icons and pixel font |
| `tests/` | Node tests for game rules, saves, tutorials, guide examples and sprite outlines |

Keep paths relative so the same files work under the project's `/embervault/` URL and on a local server. Keep private configuration out of the public repository.

## Save compatibility

From v2.3.1, call `Saves.finish(profile)` once a live run ends. It awards the first result, carries a bounded list of credited attempt IDs outside snapshots and skips Infinite. An Arcade replay may still descend. Keep IDs while any slot or Resume references them. Older profiles can identify a retained recorded result, but earlier duplicate totals cannot be reconstructed. Never infer an unlock from an aggregate count.

The optional `upgrade` amount tracks Crystal and Sharpen bonuses already included in `sword`. It is display information only. Do not add it to ATK twice. It follows the weapon through a descent and clears on replacement. A missing value preserves earlier saves.

For v2.3 deals, call `Vault.begin` after enlisting. A missing `lap` keeps legacy combat and camp choices. The engine shares Arcade mechanics between Arcade and Infinite. Check `endless` before granting wins or unlocks. Use `floor` for deck rules, `depth` for cumulative progress and `points` for cumulative score. Infinite personal bests live outside slots.

Only camp states have a pending `cart`. Use `quote` to preview and `select` to toggle. Only `rest` applies the purchases and advances the room. The saved `embers` field is the carry, never the grant. Use `Saves.descend` only after recording an Arcade victory or completing an Infinite vault.

New class runs carry `arcadeRules: 2`. Missing markers preserve older rules, including on retry. Tempered derives from the room after the first reward. The last Reforge refresh happens only when dealing room 15, never on reload.

The v2.2 profile adds an `unlocked` array outside slots. Award only after a live Arcade victory. On read, also credit a valid retained victory. Use `Saves.start` for the class gate. The simulator can enlist any class directly. Use `Vault.rank(s,c)` for displayed and effective rank. The original ID still determines weapon type, suit and trap identity. Retries keep the same gear distribution and discard any swapped ranks.

New v2.2.1 deals set `skillRules: 2` for the four changed classes. Use `heroFor(state)` in a run and the current hero table in the picker. A missing marker preserves v2.2.0 powers. The four bits in `offerRoll` determine the four relic offers. Missing rolls preserve the original four relics. Both fields belong to the run. Copy them on retry.

Keep the `embervault.run.v1` browser key. The v2.0 top-level `state`, `stats` and `sound` fields still work. The v2.1 profile adds an attempt ID, selected card, three slots, the current item draw cycle and a reduced-motion preference. Only game state, attempt ID and card selection belong to a snapshot. A retry gets its own ID even if the deck is identical. Classic defeat clears slots by ID before saving. A change from another tab reloads the older view.

Guide examples create independent hands. A tutorial temporarily swaps in a practice hand and disables profile writes and record updates. The first-visit prompt uses a separate `embervault.run.v1.intro` flag.

## Check a change

For browser regressions serve the repository root with `python3 -m http.server 8080 --bind 127.0.0.1` and open [the checks](http://127.0.0.1:8080/tests/browser.html). The page runs in disposable frames with an isolated storage key. The tests stay outside the Pages directory. Check the result line for failures.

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
12. Start an Arcade run as each class. Select a monster and use a skill. Check the cost updates immediately, only Smite costs a pick and charges, cooldowns and reserves persist after reloading.
13. Equip each type of weapon. Check the next limit, effective ATK and HP paid. Reforge a used hammer. Test a Rogue’s bare-handed hit with and without Ambush.
14. Choose a cursed relic, go back, then accept. Reload and check the class panel and combat or healing preview. Retry and verify the same class, deck, gear assignments and item without any relics.
15. Open a v1.2.1 save, resume it and confirm diamonds are still swords. Choose **Pause → New Game** to start a new Arcade class run.
16. Check a fresh launch and reload after Skip. Test the device and in-game reduced-motion settings. Verify Resume appears only during a run.
17. Load a v2.0 hand and a campfire. Save both in different slots, confirm and cancel overwrites, and check the exact cards, selection, effects and records after reloading.
18. Save one Classic attempt twice and a different run once. Lose the first attempt. Verify only its two slots disappear. Repeat in Arcade and load the earlier snapshot after defeat.
19. Select a trapped monster. Open the guide, try the example and enter a tutorial. Exit mid-step, close the guide and check the same monster is selected. Test the guide navigation on a phone.
20. Complete both courses with taps and keyboard controls. Try an unrelated card during a guided step. In the last room, ask for a hint and find a different solution. Compare the real profile before and after practice.
21. Preview a locked class, win as its paired starter and dismiss the reveal. Load a pre-win slot and confirm the new class stays unlocked. Replay the same win and confirm the reveal appears only once.
22. Check Smite and Experiment on a small phone. Cancel from the preview, reopen and confirm. Check the rank, trap, attack and pick indicators before and after each action.
23. Open a locked class and cycle through the guide. Verify the skill stays hidden until a qualifying win. Check every regular and cursed relic pairing, then reopen Inventory after switching weapons.
24. Carry a monster into a trap room and confirm only a fresh monster receives a trap. Smite an ace and discard a weapon. Check the two picks, one kill and unchanged equipment.

25. Check the three attack patterns. Compare both attack previews with actual health, dodge with red cards and check that a free action holds the current strike.
26. Save a mixed basket and reload. Check the carry, expired Embers, free Tempered and single relic limit. Confirm and reload again.
27. Continue a recorded Arcade win. Verify equipment, score and depth 16 after reload. Check class unlocks, Arcade streaks and Infinite records after defeat and loading a snapshot.

## Compare difficulty

For v2.3, run both standard batches. Add `--legacy` to reproduce v2.2.1. The two additional passive-only batches reproduce the v2.2 comparison on that release. Sum each class across both batches. Exclude the Classic and classless Arcade controls. The optional HP-first comparison uses `--hp-first` in place of `--passives-only`. To reproduce older results, use the corresponding historical checkout.

```sh
node scripts/balance.js 500
node scripts/balance.js 500 --batch=2
node scripts/balance.js 500 --passives-only
node scripts/balance.js 500 --passives-only --batch=2
```

Use `--classes=paladin,cleric` to check a subset. For the alternative Rest trial, change only the healing cap in `rewards` to 10 in a disposable checkout. Use the same two batches and the five starting classes.

The HP-first comparison maximises health at the end of each room and flees when the best surviving path costs more than 7 HP or no path survives. The optional number of deals per class defaults to 1,000. The first two rows use Classic and the v1.2.1 Arcade rules as controls. Separate fixed seeds match decks, items and weapon rolls across all ten classes. Wild Magic changes only the resulting weapon distribution.

The planner tries legal moves within the visible room. It values health, stored healing, equipment, the card left behind and an unused Reforge. It arms the shield early, uses a crystal on a strong weapon or in danger, and swaps out a threat when a room looks particularly risky. The scroll draws an unseen card. At a campfire it prioritises Rest, then Recharge and finally Sharpen when affordable. A room with no surviving path and no legal flee counts as a loss. Each run uses a fresh shuffle, so the fixed opening tutorial hand is excluded.

The planner arms Bulwark and Ambush when available, raises the limit when a monster is out of reach and brews when missing at least 3 HP or in the last room. It casts Blood pact at 6 HP or higher with at least 5 base strength and a limit of at least 9. It does not optimise for each weapon or predict unseen draws.

The planner values unspent Smite charges at six points each early, three from room 12 and zero in the final room. It includes all eligible targets in its search, arms Distort when available and heals with Holy Light at 11 HP or less or in the final room. It swaps the strongest monster with the lowest red card for a difference of at least 7 ranks, or 3 from room 12. It reserves a dagger when available and considers equipping during room planning. The comparison with active skills disabled keeps the same passives, draws and evaluation strategy.

Run `node scripts/balance.js 100 --camp` for the v2.3 camp comparison. Each policy buys the same type at both camps and adds Rest whenever possible.

Run `node scripts/balance.js 1000 --rotating` to compare regular and cursed choices across the 16 possible camp menus. Use `node scripts/balance.js 1000 relics` for the four original pairings. It takes the specified relic whenever it reaches a camp, even at low HP. This measures the risk of always choosing a pairing. Use human playtests to check how players adapt to the hand and the choice of rewards.

## GitHub Pages

The source lives on `main`. GitHub Pages serves the root of `gh-pages`. Only the contents of `docs/` are published. The empty `.nojekyll` file keeps the assets as ordinary static files.

1. Update the version in `docs/index.html` (including the asset query strings), the in-game credits and the changelog. Commit and push the reviewed changes to `main`.
2. From that clean checkout, run `sh scripts/publish.sh`. It tests the game, creates a release commit from the exact game directory and pushes it to `gh-pages`. It never force-pushes.
3. Check [Actions](https://github.com/StJake93/embervault/actions) for a successful Pages deployment. Open [the game](https://stjake93.github.io/embervault/) and verify the first deal, font, backdrop and controls.
4. To roll back, revert the change on `main`, push the revert and publish again.

If publishing ever needs resetting, use [Settings → Pages](https://github.com/StJake93/embervault/settings/pages) and select **Deploy from a branch**, **gh-pages** and **/(root)**.

[GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
