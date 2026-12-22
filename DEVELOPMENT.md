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
5. Verify a loss, a victory, both restart paths, keyboard controls and the sound toggle.

## GitHub Pages

The source lives on `main`. GitHub Pages serves the root of `gh-pages`. Only the contents of `docs/` are published. The empty `.nojekyll` file keeps the assets as ordinary static files.

1. Commit and push the reviewed changes to `main`.
2. From that clean checkout, run `sh scripts/publish.sh`. It tests the game, creates a release commit from the exact game directory and pushes it to `gh-pages`. It never force-pushes.
3. Check [Actions](https://github.com/StJake93/embervault/actions) for a successful Pages deployment. Open [the game](https://stjake93.github.io/embervault/) and verify the first deal, font, backdrop and controls.
4. To roll back, revert the change on `main`, push the revert and publish again.

If publishing ever needs resetting, use [Settings → Pages](https://github.com/StJake93/embervault/settings/pages) and select **Deploy from a branch**, **gh-pages** and **/(root)**.

[GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
