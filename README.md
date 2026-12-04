# Christmas Dash 🎄

A multiplayer Mario-style racing game for up to 50 players. Race through 4 levels in a Cup format, accumulating points across all races. The player with the most Cup Points at the end wins.

## How to Play

1. **Host** opens the game — a lobby link appears on screen.
2. **Players** open the link in their browser (same machine or different devices on the same network).
3. Host presses **Enter** to start the race.
4. Race through the level and reach the flagpole first.
5. After each race, host presses **Enter** to advance to the next level.
6. After 4 races the Cup Winner screen shows the final standings.

**Controls:** Arrow keys to move · Z to jump · X to run

## Cup Format

| Race | Level |
|------|-------|
| 1 | 1-1 Overworld |
| 2 | 1-2 Underground |
| 3 | 1-3 Overworld |
| 4 | 2-1 Overworld |

**Scoring:** 1st = 10 pts · 2nd = 7 pts · 3rd = 5 pts · 4th = 3 pts · 5th+ = 1 pt · DNF = 1 pt · Died = 0 pts

Race ends when 50% of players cross the finish line — remaining players receive DNF.

## Deployment

### GitHub Pages (branch-based, no Actions required)

1. Fork or push this repo to GitHub.
2. The repo contains a `gh-pages` branch with the game files at the root.
3. Go to **Settings → Pages → Source → Deploy from a branch**, select **`gh-pages`** branch and **`/ (root)`** folder, then click **Save**.
4. The game will be live at `https://<your-username>.github.io/<repo-name>/` within a minute.

> **Updating the game:** After editing files in `main`, copy changed files from `public/` into the `gh-pages` branch root and push — or re-run the commands below:
> ```bash
> git checkout gh-pages
> cp -r public/* .
> git add -A && git commit -m "Update game files" && git push origin gh-pages
> git checkout main
> ```

### Local

Serve the `public/` directory with any static file server:

```bash
npx serve public
# or
python3 -m http.server --directory public 8080
```

Then open `http://localhost:8080` in your browser.

## Multiplayer Notes

- Peer-to-peer via WebRTC using [netplayjs](https://github.com/rameshvarun/netplayjs) for signaling (`wss://netplayjs.varunramesh.net`).
- The host's peer ID is encoded in the lobby URL hash (`#room=<id>`).
- If clients get stuck on "Connecting to room…", wait a few seconds and refresh — the free signaling server may queue simultaneous connections.
- All game state is host-authoritative and broadcast to clients every frame.

## Legal Notice

This project is a **fan-made, non-commercial** web game created for entertainment purposes. It is not affiliated with, endorsed by, or sponsored by Nintendo Co., Ltd.

The game mechanics, level layouts, and visual style are inspired by Nintendo's *Super Mario Bros.* (1985). No original Nintendo assets, code, ROMs, or copyrighted material have been extracted or reproduced. All sprite artwork included in this repository was independently created or sourced from the open-source [reruns/mario](https://github.com/reruns/mario) project (see attribution below).

This project is distributed for free with no monetisation. If Nintendo requests removal of any content, the maintainers will comply promptly.

## Credits & Licenses

| Project | Author | License | Used for |
|---------|--------|---------|----------|
| [reruns/mario](https://github.com/reruns/mario) | reruns | MIT | Mario engine, physics, level structure, sprites |
| [netplayjs](https://github.com/rameshvarun/netplayjs) | Varun Ramesh | ISC | WebRTC peer-to-peer matchmaking |
| [event-lite](https://github.com/kawanet/event-lite) | Yusuke Kawasaki | MIT | EventEmitter (bundled with netplayjs) |
| [ieee754](https://github.com/feross/ieee754) | Feross Aboukhadijeh | BSD-3-Clause | Float encoding (bundled with netplayjs) |

The `reruns/mario` engine is used under the MIT License. Full license text: https://opensource.org/licenses/MIT

The netplayjs library is used under the ISC License. Full license text: https://opensource.org/licenses/ISC

This project (Christmas Dash modifications, multiplayer layer, level additions) is released under the **MIT License**.

```
MIT License

Copyright (c) 2026 Christmas Dash contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
