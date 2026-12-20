# Brushstroke Brawl

A 2D fighting game in plain JavaScript where famous painters battle with attacks in their own art styles.
Everything (fighters, stages, paintings, music and sound) is drawn or generated in code, so there are no image or audio files.

## Play

Open `index.html` in a browser, or serve the folder with any static web server.

## Modes

- **Arcade**: beat the other five artists in a row and chase a high score.
- **Story**: the Color Thief story, with scenes before each fight and a final boss, the Shadow Critic.
- **Versus**: one player against the computer, or two players on one keyboard. Every fight is best of three rounds.

## Artists

| Artist | Special | Super |
| --- | --- | --- |
| Vincent van Gogh | Starry Swirl | The Starry Night |
| Pablo Picasso | Cubist Shards | Cubist Collapse |
| Frida Kahlo | Vine Wall | Self-Portrait Garden |
| Claude Monet | Lily Ripple | Water Lilies |
| Jackson Pollock | Drip Splatter | Action Painting |
| Salvador Dalí | Melting Clock | Persistence of Memory |

Three "Coming soon" slots on the select screen are ready for future unlockable artists (see `LOCKED` in `js/data.js`).

## Controls

| | Player 1 | Player 2 | Gamepad |
| --- | --- | --- | --- |
| Move, jump, crouch | A D W S | Arrow keys | Stick or d-pad |
| Punch | F | , or Numpad 1 | A |
| Kick | G | . or Numpad 2 | B |
| Special | H | / or Numpad 3 | X |
| Super (full meter) | T | ' or Numpad 4 | Y |
| Pause | Esc | Esc | Start |

Hold away from your rival to block. Touch screens get on-screen buttons during fights.
In **Settings** you can switch to Classic controls, where specials need a down, down-forward, forward + punch motion and supers need the same motion + kick.

## Settings

Music, sound effects, controls (simple or classic), computer difficulty, round time and touch buttons. Settings and the top 10 high scores are saved in the browser's localStorage, so they are per device.

## Code layout

| File | What it holds |
| --- | --- |
| `js/data.js` | Artists, facts, story text, stages, locked slots |
| `js/store.js` | Settings and high scores |
| `js/audio.js` | Sound effects and the chiptune music sequencer |
| `js/art.js` | Paintings, fighter drawing and the nine stages |
| `js/sprites.js` | Sprite sheet layout, loading and drawing |
| `sprites/*.png` | One sprite sheet per artist |
| `tools/sprite-maker.html` | Redraws the sprite sheets from the code |
| `js/input.js` | Keyboard, gamepad and touch input |
| `js/game.js` | Fight logic, computer opponent, screens and main loop |

### Adding an artist

1. Add an entry to `ROSTER` in `js/data.js` (and remove one `LOCKED` slot).
2. Add a painting function to `PAINT`, plus `TORSO` and `FEAT` drawing functions, in `js/art.js`.
3. Add `SPECIAL` and `SUPER` functions in `js/game.js`.

## Sprites

Each artist has a sprite sheet in `sprites/<id>.png` (for example `sprites/vangogh.png`).
Every cell is 240 x 236 game pixels, saved at 2x (480 x 472 image pixels). Rows are animations and columns are frames:

| Row | Animation | Frames |
| --- | --- | --- |
| 1 | idle | 4 |
| 2 | walk | 6 |
| 3 | jump | 2 |
| 4 | crouch | 1 |
| 5 | punch | 3 (wind-up, hit, recover) |
| 6 | kick | 3 |
| 7 | special | 3 |
| 8 | block | 1 |
| 9 | hit | 2 |
| 10 | ko | 3 |
| 11 | win | 4 |
| 12 | super | 2 |

To change how an artist looks, open their sheet in any art program (Piskel, Photopea, Procreate, Aseprite),
paint over the frames, keep the transparent background and keep each frame inside its cell with the feet in the same place, then save it with the same name.
If a sheet is deleted, the game falls back to drawing that artist in code.

To rebuild the sheets after changing the drawing code in `js/art.js`, open `tools/sprite-maker.html` in a browser and download the new PNGs into `sprites/`.
