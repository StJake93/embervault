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

In [Settings → Pages](https://github.com/StJake93/embervault/settings/pages), select **Deploy from a branch**, **main** and **/docs**. Save once. GitHub publishes subsequent changes to that folder. The empty `.nojekyll` file keeps the assets as ordinary static files.

Check [Actions](https://github.com/StJake93/embervault/actions) for the Pages deployment, then open [the game](https://stjake93.github.io/embervault/) and verify the first deal, font, backdrop and controls. To roll back a release, revert its commit and push the revert to main.

[GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
