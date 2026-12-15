# Johnny Danger

Open **Johnny Danger.html** in a browser to play offline. The file includes the artwork and game code.

Find the gold keycard on each of three spaceship decks and walk through the glowing airlock. You have three hearts, six shots and three bombs for the whole trip. You can jump over aliens to save ammo. Bombs drop to the platform below and detonate after a short delay.

| Action | Keyboard | Standard controller |
| --- | --- | --- |
| Move | Left / Right or A / D | Left stick or D-pad |
| Climb a ladder | Up / Down or W / S | Left stick or D-pad |
| Jump | Space | A |
| Shoot | X or J | X |
| Drop bomb | C or K | B |
| Pause or resume | Esc or P | Start |
| Select | Enter or Space | A |
| Back | Esc | B |
| Mute | M | |

On a touchscreen, use the arrows on the left for movement and ladders. The green arrow jumps, the red crosshair shoots and the bomb drops a charge. Multiple fingers work together.

For gamepads, use a browser with Gamepad API support and press a controller button while the game is focused. Try localhost or HTTPS if the browser restricts controllers on local files.

## Development

Use Node.js 22 or later. No package installation or API keys are needed.

- `npm start` serves only `game/` at [localhost on port 5173](http://localhost:5173).
- `HOST=0.0.0.0 npm start` lets a phone on the same trusted Wi-Fi network connect at the computer's LAN address on port 5173.
- `npm test` runs the physics and input tests, including complete runs with and without combat.
- `npm run build` refreshes the standalone HTML after changing the source.

Edit the deck layouts and gameplay in `game/world.js`, sprites in `game/render.js`, pixel lettering in `game/lettering.js`, and mappings in `game/controls.js`. The two illustrations and their prompts are described in [ART.md](ART.md).
