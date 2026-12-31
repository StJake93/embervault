# Embervault roadmap

Keep the four cards easy to read and every action previewable on a phone. Place bigger decisions between rooms. The priorities below describe the next playable versions. Later mechanics are proposals for playtesting.

## v1.0 · Dungeon solitaire

- [x] 44 cards, 15 rooms, combat, fleeing, potions and one Reforge
- [x] Local saves, best score, retrying a deal and optional sound
- [x] Touch and keyboard controls, in-game rules and a clearer restart arrow

## v1.1 · Balance

- [x] Keep Classic's rules and scoring. Add Arcade and remember the last mode.
- [x] Start Arcade with a strength 5 sword and award points for kills and cleared rooms.
- [x] Show sword eligibility, potion availability and progress through all 15 rooms.
- [x] Offer a campfire after rooms 5 and 10. Choose 5 HP, a Reforge recharge or +1 strength on the equipped sword.
- [x] Keep records separate and preserve existing Classic runs on the same browser origin.

### Balance check

In v1.1.0 the same automated player tried 5,000 shuffled deals in both modes. It chose moves using only the visible room.

| Mode | Lost by room 5 | Reached room 15 | Won |
| --- | ---: | ---: | ---: |
| Classic | 140 (2.8%) | 2,138 (42.8%) | 384 (7.7%) |
| Arcade | 17 (0.3%) | 3,583 (71.7%) | 1,436 (28.7%) |

These figures describe one strategy. The playtest goal is for experienced players to win roughly 20–30% of Arcade runs.

## v1.2 · Variety

- [x] Give Arcade players one refillable potion pocket and one shield, crystal or scroll per deal.
- [x] Mark traps before combat. Let players carry, flee or swap the trapped card to avoid damage.
- [x] Track deepest room, kills, damage blocked, win rate and streaks locally for both modes.

### v1.2 balance check

The planner used the same 5,000 deals as the v1.1 test. The v1.2.1 Arcade results use the new shuffled item draw. It could now store potions, use items and weigh trap damage.

| Mode | Lost by room 5 | Reached room 15 | Won |
| --- | ---: | ---: | ---: |
| Classic | 140 (2.8%) | 2,138 (42.8%) | 384 (7.7%) |
| Arcade v1.2.0 | 10 (0.2%) | 3,783 (75.7%) | 1,542 (30.8%) |
| Arcade v1.2.1 | 12 (0.2%) | 3,753 (75.1%) | 1,497 (29.9%) |

[Repeat the comparison](DEVELOPMENT.md#compare-difficulty). This is an automated benchmark. For human playtests, check whether players spot traps before attacking, use all three items across deals and remember to drink stored potions. Compare final-room visits and victories before changing the balance again.

## v2.0 · Characters and equipment

- [x] Choose a Knight, Rogue, Mage, Alchemist or Necromancer before a new Arcade run. Each has a passive and a skill that recharges after five rooms.
- [x] Give swords, axes, daggers, hammers and staves distinct effects. Show the next rank limit and actual damage before each hit.
- [x] Offer a relic and an optional cursed relic alongside the normal rewards after rooms 5 and 10. Explain the cost before confirmation.
- [x] Check combat previews across classes, weapons and relic pairs. Preserve Classic, existing runs, item draws and retries.

### v2.0 balance check

The same room planner played 5,000 matching deals per row. Each class received the same cards, weapon assignments and item on each deal. It used class skills and chose from Rest, Recharge and Sharpen at campfires. The first two rows repeat the previous rules for comparison.

| Rules or class | Lost by room 5 | Reached room 15 | Won | Win rate |
| --- | ---: | ---: | ---: | ---: |
| Classic | 140 | 2,138 | 384 | 7.68% |
| Arcade v1.2.1 | 12 | 3,753 | 1,497 | 29.94% |
| Knight | 10 | 3,325 | 1,323 | 26.46% |
| Rogue | 16 | 3,261 | 1,189 | 23.78% |
| Mage | 14 | 3,383 | 1,383 | 27.66% |
| Alchemist | 7 | 3,345 | 1,299 | 25.98% |
| Necromancer | 19 | 3,324 | 1,262 | 25.24% |

The planner won 25.8% of the 25,000 class runs. All five classes fell within the 20–30% playtest target, with fewer victories than the previous Arcade benchmark. The planner uses a fixed strategy and cannot tell us how often people will win.

### Relic combinations

A separate check ran 1,000 deals per class and pairing. At each camp the planner took the specified relic, even if it needed healing. Rates include runs that ended before a campfire.

| Class | Ring + charm | Ring + crown | Ruby + charm | Ruby + crown |
| --- | ---: | ---: | ---: | ---: |
| Knight | 19.5% | 15.4% | 28.3% | 25.4% |
| Rogue | 18.3% | 15.6% | 28.4% | 25.2% |
| Mage | 25.1% | 20.7% | 33.7% | 31.6% |
| Alchemist | 18.7% | 14.8% | 30.7% | 25.8% |
| Necromancer | 17.0% | 15.3% | 16.0% | 17.2% |

The Blood ruby and Bone charm did best for four classes. The Necromancer struggled with the ruby’s healing penalty alongside Blood pact. In human playtests, check how often players skip Rest for the ruby, when the crown’s higher limit pays off, and whether Rogue players save Ambush for large monsters. [Repeat both comparisons](DEVELOPMENT.md#compare-difficulty).

## v2.1 · Start screen, saved games, guide and tutorials

### Start screen and pause menu

- [x] Open the start screen on every fresh launch. Keep the existing 16-bit dungeon style, with flickering torches and floating embers. Respect reduced-motion settings.
- [x] Give **Resume Game**, **New Game** and **Saved Games** large, prominent buttons. Show Resume Game only when a run is in progress.
- [x] Group **Tutorial**, **How to Play**, **Statistics** and **Settings** below the main buttons. Use a smaller, distinct style and keep the tap targets comfortable on phones.
- [x] Replace the in-game restart arrow with a pause menu. Let players continue, save, start a new game or return to the start screen.

### Saved games

- [x] Keep one automatic resume save and three separate manual save slots, all local to the current browser. Update the resume save after every game action. Only an explicit save can replace a manual snapshot.
- [x] Preserve existing v2.0 progress and records on upgrade. Resume the exact hand or campfire, including health, equipment, skill cooldowns, items, relics and curses.
- [x] Show the mode, class where applicable, room and HP for each occupied slot. Mark empty slots clearly and ask before overwriting an occupied slot.
- [x] In **Arcade**, let players load an earlier manual snapshot even after defeat. In **Classic**, enforce permadeath across all slots. Once a Classic run ends in defeat, no save of that run can revive it. Leave unrelated saves intact.

### Illustrated How to Play guide

- [x] Give each topic its own page with a contents menu and **Previous** and **Next** controls.
- [x] Build an interactive example for every topic using the game's existing artwork and controls. Highlight the relevant card, control or indicator with an outline and a short caption. Keep examples legible on phones and laptops.
- [x] Show the result of a move. For example, let players try a weapon hit, see the rank limit change and identify which monsters the weapon can still hit.
- [x] When a card is selected, open the guide at the relevant topic. Keep examples separate from the live game and restore the same selection when the guide closes.

### Two playable tutorials

- [x] Prominently recommend **The Basics** on the first visit, with a clear option to skip. Make both tutorials independently replayable at any time from the start screen and in-game guide. Aim for 3–5 minutes for the introductory walkthrough.
- [x] Use a fixed Knight, predetermined cards and the real game controls. Dim the rest of the screen, highlight one target and give one short tap or click instruction. During guided steps, block incorrect actions and wait for the intended action before showing its effect.
- [x] **The Basics** covers HP, room progress, the deck, card previews, equipping weapons, combat, bare hands, rank limits, potions, carrying the fourth card, fleeing and Reforge.
- [x] **Advanced Mechanics** covers classes, passives, active skills and cooldowns, weapon variants, single-use items, the potion pocket, traps, campfires, relics and optional curses.
- [x] Introduce each part of the interface in context, including the score, statistics, sound, guide and pause menu.
- [x] Finish with an independent practice room. Allow free choices and offer hints on request. On completion, offer to start a real game immediately.
- [x] Allow players to exit at any step and return to their previous screen or run. Practice must leave the autosave, manual slots, scores, streaks and item draw unchanged.

## v2.1.2 · Arcade rebalance

- [x] Include a weapon or potion in each opening deal and flee redraw in rooms 1–5.
- [x] Grant Tempered (+1 ATK on every weapon) after room 5 in addition to the player's reward.
- [x] Restore a spent Reforge at the start of room 15.
- [x] Return the scroll target halfway down the deck after drawing its replacement.
- [x] Show remaining monster, weapon and potion counts without revealing the draw order.
- [x] Keep prior saves, retries and Classic on their original balance.

### Balance check

The target is 50–60% wins across classes for the room planner. Each column uses the same 1,000 initial shuffles per class in two batches of 500. The planner considers only the current hand. The HP-first strategy prioritises immediate health and uses the planner's other criteria to break ties.

| Class | v2.1.1 planner | v2.1.2 planner | v2.1.2 HP first |
| --- | ---: | ---: | ---: |
| Knight | 26.1% | 60.3% | 45.7% |
| Rogue | 23.0% | 56.9% | 35.8% |
| Mage | 28.5% | 60.6% | 43.4% |
| Alchemist | 27.5% | 61.0% | 36.0% |
| Necromancer | 24.8% | 55.5% | 36.2% |
| **Overall** | **25.98%** | **58.86%** | **39.42%** |

[Repeat the simulation](DEVELOPMENT.md#compare-difficulty). Human win rates remain unknown. In playtests, watch how often players spend all three resources early and where they lose in the final two rooms.

## v2.2 · Unlockable classes

Keep the original five Arcade classes available from the start. Clearing room 15 with each one unlocks its counterpart for future Arcade runs.

| Win as | Unlock | Active ability | Passive ability |
| --- | --- | --- | --- |
| Knight | Paladin | **Smite** instantly defeats one monster of rank 10 or lower. | **Blessing** reduces damage from spades by 1. |
| Mage | Sorcerer | **Distort** reduces each of the next three damaging hits by 2. | **Wild Magic** makes powerful staves appear more often. |
| Necromancer | Cleric | **Holy Light** restores up to 10 HP twice per run. | **Divinity** adds 1 HP to every potion. |
| Alchemist | Artificer | **Experiment** swaps the ranks of two chosen cards in the current room. Three uses per run. | **Firepower** preserves a weapon’s rank limit on its first use. |
| Rogue | Assassin | **Guild Supplies** equips or reserves an 8 ATK dagger with a limit of 14. | **Expert** raises the minimum rank limit of every dagger from 7 to 8. |

### Unlocks and progression

- [x] Show locked portraits and the required win in class selection. Announce each new unlock on victory.
- [x] Store unlocks separately from run snapshots so loading an older save cannot undo progress. Practice and Classic do not award unlocks.
- [x] Show remaining hits and charges, preview targeted actions and allow cancellation before spending a use.
- [x] Add five portraits, update the tutorial and guide, and test save, retry and reload behaviour for each class.
- [x] Compare all ten classes on matching deals. Check win rates, early losses and how often each ability changes a fight.

See the [class rules](RULES.md#unlockable-classes) for targeting, costs and cooldowns. A retained Arcade win counts if the save identifies its class. Earlier mode totals cannot establish which classes won.

### v2.2 balance check

Each class played 1,000 matched deals twice, first with all abilities and then with only its passive. The planner sees the current room and never looks ahead in the deck. Counts and averages describe the full class runs. [Repeat the comparison](DEVELOPMENT.md#compare-difficulty).

| Class | Lost by room 5 | Reached room 15 | Won | Won with passive only | Skill uses per run | Fights involving skill per run |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Knight | 0 | 890 | 60.3% | 52.4% | 3.00 | 2.85 |
| Rogue | 3 | 882 | 56.9% | 47.4% | 2.99 | 2.91 |
| Mage | 1 | 899 | 60.6% | 52.6% | 2.29 | 1.16 |
| Alchemist | 0 | 888 | 61.0% | 45.7% | 2.37 | 0.00 |
| Necromancer | 2 | 878 | 55.5% | 43.3% | 2.90 | 8.16 |
| Paladin | 0 | 930 | 69.8% | 58.0% | 2.99 | 2.99 |
| Sorcerer | 0 | 952 | 75.1% | 51.7% | 3.00 | 8.98 |
| Cleric | 0 | 941 | 81.9% | 53.1% | 1.34 | 0.00 |
| Artificer | 0 | 993 | 95.6% | 49.6% | 3.00 | 3.00 |
| Assassin | 1 | 935 | 66.0% | 42.3% | 2.88 | 7.97 |

A fight counts when a skill absorbs damage, triggers Ambush or Smite, enables a previously out-of-reach attack with Phase, changes the monster’s rank, or supplies the weapon or pact used in a strike. These counts measure use, even if a different move could have worked. Healing happens outside combat. The count excludes indirect effects such as an improved weapon from Experiment.

The starting classes repeated their v2.1.2 average of **58.86%**. Unlockable classes averaged **77.68%** against a provisional 60–70% target. These are simulation results. Player win rates are unknown.

Experiment raised the planner’s win rate by 46 percentage points. Swapping a strong monster with a weak weapon removes a threat and provides a strong weapon in one move. For the Assassin, reserving a dagger until it helps a fight produced 66.0% wins against 48.2% with an early equip strategy.

### Follow-up playtest

A separate simulation tried lighter abilities on the same 1,000 deals per class. Version 2.2.0 kept the original abilities. Before changing them, check whether players discover the strongest cross-suit swaps and whether they remember to heal before a lethal hit.

| Class | Live | Trial rule | Trial win rate |
| --- | ---: | --- | ---: |
| Artificer | 95.6% | One Experiment per run | 70.1% |
| Cleric | 81.9% | One Holy Light per run | 75.2% |
| Sorcerer | 75.1% | Distort covers two damaging hits | 68.1% |

## v2.2.1 · Inventory, relics and class balance

- [x] Keep the required win visible and hide locked skills and passives in the picker and guide.
- [x] Add an inventory strip on phones, a sidebar on wide screens and a detailed view of gear, relics, curses and supplies.
- [x] Add four relics for eight in total. Rotate one regular and one cursed offer at each camp. Preserve them across saves and retries.
- [x] Exclude the carried card from new traps, including after a campfire.
- [x] Tune four classes for new runs and preserve older skill budgets.

### Balance check

The planner played the same 1,000 deals per class. These runs use standard camp rewards, so they isolate the skill and trap changes from relic choices. The starting five averaged 58.70% and the five unlocks averaged 72.98%. Human win rates remain unknown.

| Class | v2.2.0 | v2.2.1 | Rule in v2.2.1 |
| --- | ---: | ---: | --- |
| Paladin | 69.8% | 84.6% | Two Smites on any card, one pick each |
| Sorcerer | 75.1% | 68.6% | Distort covers two damaging hits per cast |
| Cleric | 81.9% | 75.3% | One Holy Light for up to 10 HP |
| Artificer | 95.6% | 70.2% | One Experiment per run |
| Assassin | 66.0% | 66.2% | Unchanged |

Two Experiments still won 87.1% of deals. Reducing Holy Light to 8 HP in a separate trial gave 72.2%. The earlier suggestion to charge Reforge for a second Smite has been retired. See the v2.3.2 playtest below.

## v2.3 · Beyond the vault · Released

- [x] Give each five-room chapter a distinct setting and a boss with a visible pattern. Mark boss rooms on the progress bar.
- [x] Add Infinite to New Game and to the victory screen. Record the Arcade result before continuing. Track Infinite depth and score separately.
- [x] Reshuffle every 15 rooms. Keep equipment and run bonuses, heal up to 5 HP and increase monster damage by 1 per completed vault.
- [x] Give players 3 Embers per camp and carry up to one to the next. Grant Tempered for free once, at the first camp.
- [x] Preview HP, ATK, curses and unspent Embers. Save selections until confirmation. Allow each purchase once and one relic per camp.
- [x] Teach the first boss and camp in Advanced Mechanics. Preserve older runs, retries and Classic.

| Purchase | Embers | Effect |
| --- | ---: | --- |
| Rest | 1 | Recover up to 8 HP |
| Recharge | 1 | Restore a spent Reforge |
| Sharpen | 2 | +1 ATK until the weapon is replaced |
| Cursed relic | 2 | A strong conditional bonus with a visible drawback |
| Regular relic | 3 | A lasting effect without a penalty |

### Balance check

The same planner played 1,000 matched deals per class in two batches. It spent on healing, then Recharge and then Sharpen when affordable. Starter wins moved from 58.70% to **59.94%**, specialist wins from 72.98% to **71.86%**. These are simulated Arcade wins. Human play and Infinite need separate checks.

| Starter | Won | Specialist | Won |
| --- | ---: | --- | ---: |
| Knight | 61.1% | Paladin | 83.2% |
| Rogue | 59.0% | Assassin | 64.9% |
| Mage | 61.1% | Sorcerer | 66.7% |
| Alchemist | 60.4% | Artificer | 72.3% |
| Necromancer | 58.1% | Cleric | 72.2% |

A smaller comparison used the same 100 deals for each class and policy. The planner repeated each strategy at both camps and added Rest whenever affordable and useful.

| Camp strategy | Starter wins | Specialist wins |
| --- | ---: | ---: |
| Sharpen and Rest | 36.4% | 59.6% |
| Cursed relic and Rest | 63.0% | 78.6% |
| Regular relic | 52.6% | 73.8% |

For playtesting, check whether players skip Recharge to afford a curse, how often they replace a sharpened weapon and whether Paladin can still bypass the last room too easily. Track unused Embers and time spent shopping on phones. Test Infinite survival after the first reshuffle before changing its difficulty.

## v2.3.1 · Readability and reliability · Released

Keep combat, charge budgets, boss patterns, deals and scoring unchanged. Fix the moments where the player cannot see a consequence or trust a saved result.

- [x] Credit the first result once per attempt ID across Resume, all three slots and reloads. Keep the credit outside snapshots while any copy survives. An explicit retry gets a fresh ID. Practice earns nothing.
- [x] Warn before replacing a pending Infinite descent. Cancel must preserve it. Show a persistent warning if saving fails and label earlier rules on slots and retries.
- [x] Keep Sound, Help and Pause reachable with a full Inventory. Collapse the inventory when it no longer fits. Keep camp curses, Confirm and combat actions accessible on short screens.
- [x] Announce the boss by name on entry. Show the current strike, next strike and picks left while a card is selected. Explain the last hit or dodge. Include a text cue with sound and motion off. Keep “Take both” in room 15.
- [x] Redraw J, Q, K and A on a shared grid. Check them at 24 and 32 px. Give the Wraith its own silhouette, then check the Goblin and Thorn King without labels or colour.
- [x] Keep rank separate from damage. Let players expand the HP cost to see weapon, trap, boss, class and relic effects. Mark visible monsters a weapon hit will put out of reach. Avoid a gold recommendation on a tie or a downgrade.
- [x] On a diamond, compare current and incoming ATK, limit, upgrades, Blood pact and Firepower against the visible monsters. Before the last pick in room 14, show the card that will carry and explain the two-card finish.
- [x] Show wasted healing and the reason Flee is unavailable. Check the guide against all three modes. Measure cold launch and selection latency before changing assets or save frequency.

**Automated checks** · Rule and browser regressions cover duplicate credit, cancelled descents, both tutorials, damage breakdowns and a full loadout at seven viewport sizes from 320 × 568 to 1366 × 768.

- [ ] Confirm on physical phones with touch and keyboard. Ask five first-time players to identify the boss and predict the next hit without Help. Aim for at least four correct responses. Carry this evidence into the v2.3.2 playtest.

## v2.3.2 · Weapon actions and Paladin · Balance playtest

### Live action tracker

The current preview sits between the score and the action buttons. Give it room so players can read the consequence and choose a move without losing their place.

- [ ] Put a recessed, dark pixel panel to the **left of the action buttons** when the full row fits. Otherwise use a full-width strip immediately above them. Leave a visible gap from the score, items and actions. Keep buttons in place as selections and temporary messages change.
- [ ] Lead with the selected card’s effect, for example **2 ATK · Next limit 4**. Use a quieter second line for **Smite ready**. Prioritise warnings about traps, locked targets, lost upgrades or the room 14 carry over ability reminders. Keep the HP cost on each action.
- [ ] Replace the slash over crossed swords with a single pixel warning triangle. Pair it with a short explanation in the tracker, e.g. **Use weapon → A♣ out of reach**. Keep crossed swords for a usable weapon and the broken blade for one that cannot hit now. Match the tooltip, screen reader text and guide to these three states.
- [ ] Select the rank 10 Watcher while the weapon can hit the rank 14 Demon. Warn on the Demon only if the weapon hit would put it above the new limit. Cancelling or fighting barehanded keeps it in reach. Check that a ready Firepower prevents the warning.
- [ ] Give **Damage** or **Compare** its own button at the panel’s right edge. Preserve the existing keyboard focus outline and **V** shortcut. Announce changes to screen readers. Closing details returns focus to the trigger and keeps the card selected.
- [ ] Check the Paladin hammer example with keyboard focus, then switch between a trapped monster, an Equip / Salvage choice, a potion and no selection. Test all seven browser sizes, including 320 × 568 and 568 × 320, with a full inventory and boss active. Check for clipped text, overlapping tap areas or moving buttons when feedback clears.

### Two independent weapon actions

| Action | Trigger | Pick cost | Effect |
| --- | --- | ---: | --- |
| Reforge | Equipped weapon with a reduced limit | 0 | Restore its limit. Keep existing Recharge and room 15 rules. |
| Salvage | Select a diamond while holding an eligible weapon | 1 | Discard that diamond. Keep the equipped weapon exactly as it is. |

- [ ] Give Salvage one charge per 15-room Arcade or Infinite vault. Show it beside Reforge in Inventory and offer **Equip** or **Salvage** on a diamond. Either action can be used when the other charge is spent.
- [ ] Keep weapon type, ATK, upgrades, limit, Blood pact, hammer state and Firepower unchanged on Salvage. Resolve a normal red pick, including boss timing. Grant no Ember, draw or fresh weapon effect. The next diamond follows normal rules.
- [ ] Save both charges separately. Equipping, fleeing, camps, Recharge, entering room 15 and reloading never refill Salvage. Start the next vault with one charge, with no banking. Preserve Classic and earlier rules on existing saves and their retries.

**First playtest** · Try Salvage at **12+ equipped ATK**. A regular 10 with Tempered reaches 11, so 12 rewards a stronger build. Use the number in Inventory, including flat bonuses and excluding effects against a specific monster. Explain the threshold on a diamond. Compare 11 and 12 ATK and check that a spent Reforge never blocks Salvage. The threshold is a proposal.

### Paladin

- [ ] **Smite defeats one spade or club of any rank**, including aces and trapped monsters. Two uses per vault, one pick each. Score a normal kill, dodge the strike, bypass the trap and preserve the weapon limit and armed shield. Neither weapon charge changes.
- [ ] Exclude hearts and diamonds from targeting. With no monster, show “No monster in this room”. Cancelling or tapping an invalid card spends nothing. Test touch, keyboard, engine validation and save restoration. Update the guide and class text together.
- [ ] Test charge timing separately. Start with both uses available. Compare one per room with one available in rooms 1–10 and exactly one after camp two. In the latter trial, show expiry before room 10 ends. Do not lock in an expiry rule until players have tried it.

### Evidence and release checks

These Arcade simulations compare matching deals. Human win rates remain unknown.

| Salvage trial | Starter wins | Median Artificer attacks | Median intervening picks |
| --- | ---: | ---: | ---: |
| v2.3.0, no Salvage | 59.6% | 4 | 7 |
| Spend Reforge, retired proposal | 61.4% | 5 | 8 |
| Separate charge, any ATK | 69.8% | 6 | 10 |
| Separate charge, upgraded weapon only | 66.4% | 6 | 10 |
| Separate charge, 12+ ATK | 63.1% | 6 | 10 |

Starter results use 250 deals per class. The weapon comparison uses 750 Artificer starts per rule, counting rank 11–14 weapons created by Experiment. The upgrade-only trial counted Sharpen, Crystal, Blood pact or an increase from Experiment. Among 218 matched deals where the planner used the 12+ option on that weapon, 158 gained attacks, 36 tied and 24 lost attacks. The median gain when used was two. Across all 405 deals that equipped a qualifying weapon under both rules, the median change was zero.

On 750 Paladin deals, a planner saving charges won **722** under current rules and **722** with monster-only Smite. With 12+ Salvage it won **723**. Capping Smite at one per room brought that to **700** and splitting it across camp two to **657**. The targeting change clarifies the skill. Paladin balance remains open.

- [ ] Repeat on at least 1,000 matched deals per class across multiple strategies and include fresh seeds. Aim for 50–60% starter wins on the standard planner. The 12+ trial still exceeds this. Investigate any class over 80% on a repeatable strategy.
- [ ] Track weapon retention, charges used, room 14 carries, room 15 deaths and double Smites. Check boss and camp transitions, a three-diamond hand, a spent Reforge and a mid-room save.
- [ ] Compare service, regular, cursed and mixed camp builds across Infinite reshuffles. Check that carried gear and refreshed charges cannot create an indefinite protection loop. Leave other buffs unchanged during the comparison.

## v2.4 · Mastery and feedback · Conditional

Start once results are trustworthy, the last two rooms are readable and the balance checks above have been reviewed.

- [ ] Flag a new personal best and summarise damage, wasted healing, retreats and unused resources. Check that players can explain a loss and name a different move.
- [ ] Track attempts, victories and deepest room by class. Separate fresh deals, retries and Infinite. Prevent duplicate credit from snapshots or descending after a victory.
- [ ] Reward skill with challenges such as dodging every strike from one boss. Start with titles and borders. Defer permanent stat bonuses.

## v2.5 · Replay and challenges

- [ ] First reproduce a deal, item, gear and camp offers from a test seed. Keep practice separate from the active save.
- [ ] Replay any completed room in practice and try alternative moves without affecting records.
- [ ] Offer a daily shared deal with fixed equipment and a shareable result.
- [ ] Build a challenge book of handcrafted tactical puzzles with optional hints and multiple solutions.

## v3.1 · Class specialisations and branching paths

- [ ] Let each class choose between two skill upgrades at the first campfire.
- [ ] Offer branching routes between chapters with visible risks and rewards.
