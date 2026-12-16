# Johnny Danger

Open [Johnny Danger.html](Johnny%20Danger.html) in a browser to play offline. It includes the artwork, music and game code.

The ship is drifting into a black hole. Reach the airlock on each of 12 decks, find the stranded crew bots and defeat the Sentinel on the bridge. Each airlock restores three hearts, six shots and three bombs. If you spend the last shot or bomb, the empty slot slowly recovers one use.

| Action | Keyboard | Standard controller |
| --- | --- | --- |
| Move | Left / Right or A / D | Left stick or D-pad |
| Climb a ladder | Up / Down or W / S | Left stick or D-pad |
| Jump | Space | A |
| Drop through a platform | Down + Space | Down + A |
| Shoot | X or J | X |
| Drop bomb | C or K | B |
| Dash from deck 7 | Shift, Z or L | Y or RB |
| Pause or resume | Esc or P | Start |
| Select | Enter or Space | A |
| Back | Esc | B |
| Mute all sound | M | |

On touchscreens use the arrows on the left to move and climb. On the right, the green arrow jumps, the red crosshair shoots, the bomb drops a charge and the pink arrows dash. You can use multiple fingers at once. The pause menu has a separate music toggle.

## Tricks to try

- **Observation bay, decks 1–3.** Stomp a green alien to bounce and recover a shot. Shoot cyan targets and blast orange sockets to power bridges. From deck 3, hold Jump near a bomb when it goes off to launch yourself.
- **Engine room, decks 4–6.** Jump again near the top of your first arc. Take a running jump from a moving lift for extra distance. Vents flash before they erupt. A blast disables a vent for the rest of the attempt.
- **Bio lab, decks 7–9.** Dash through violet barriers or armored aliens. A pink spark refreshes both aerial moves. Try a blast jump followed by a double jump and a dash.
- **Bridge, decks 10–12.** Line up both targets for one piercing shot. Watch the flood when you take the card. Dash into the Sentinel's plasma to send it back.

## Progress

Finish a deck to bank its rescue and set a checkpoint. Your browser saves unlocked decks, rescues, best times and medals locally when storage is available. If storage is blocked, progress lasts for the session. File and hosted copies can have separate saves.

Open **Deck log** from Pause or the title screen after your first clear. Select a deck to replay it. Rescue, no-damage and speed medals can be earned on separate runs. Each rescue heals one heart and counts once toward the suit upgrades.

| Bots | Reward |
| --- | --- |
| 2 | Shield absorbs the first hit on each deck. |
| 5 | Overcharge refunds a round when it hits a green alien or blue target. |
| 8 | Nova bombs have a wider blast radius. |
| 12 | Escape with the entire crew for the rescue ending. |

## Development

Use Node.js 22 or later. No package installation or API keys are needed.

- `npm start` serves only `game/` at [localhost on port 5173](http://localhost:5173).
- `HOST=0.0.0.0 npm start` lets a phone on the same trusted Wi-Fi network connect at the computer's LAN address on port 5173.
- `npm test` exercises the physics, controls, upgrades, each rescue route and an end-to-end campaign.
- `npm run build` refreshes the standalone HTML after changing the source.

Edit layouts in `game/decks.js`, physics in `game/world.js`, sprites in `game/render.js`, music in `game/score.js` and controls in `game/controls.js`. [ART.md](ART.md) documents the art prompts.
