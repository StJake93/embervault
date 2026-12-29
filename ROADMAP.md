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

## v2.1 · Beyond the vault

- Give each five-room chapter its own environment and boss with visible attack patterns.
- Introduce Infinite mode. Reshuffle each 15-room deck, carry equipment forward and increase difficulty gradually.
- Let Arcade winners bank the victory before continuing into Infinite. Track depth separately.
