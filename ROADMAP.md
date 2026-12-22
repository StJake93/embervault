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

[Repeat the comparison](DEVELOPMENT.md#compare-difficulty). These figures describe one strategy. The playtest goal is for experienced players to win roughly 20–30% of Arcade runs. Check early deaths, final-room visits, campfire choices and victories in human playtests before adding hazards.

## v1.2 · Variety

- Try one stored potion and single-use items such as a shield, a crystal or a scroll.
- Add visible traps with an escape route. Preview the penalty before a player commits.
- Record deepest room, kills, damage blocked, win rate and streaks locally.

## v2.0 · Characters and equipment

- Prototype Knight, Rogue, Mage, Alchemist and Necromancer. Give each a passive effect and an active ability with a cooldown measured in rooms.
- Try swords, axes, daggers, hammers and staves. Distinguish weapon behaviours before adding rarity.
- Offer relics and optional curses with clear costs. Test for combinations that remove meaningful choices.

## v2.1 · Beyond the vault

- Give each five-room chapter its own environment and boss with visible attack patterns.
- Introduce Infinite mode. Reshuffle each 15-room deck, carry equipment forward and increase difficulty gradually.
- Let Arcade winners bank the victory before continuing into Infinite. Track depth separately.
