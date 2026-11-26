# Jungle Dino 3D

A 3D version of Chrome's offline dinosaur game, built with React and three.js (`@react-three/fiber`). A brown dino runs through a green jungle, jumping over cacti and ducking under birds. It works on desktop and phones.

## Run

```
npm install
npm run dev
```

Open the URL Vite prints. To play on a phone on the same Wi-Fi, use `npm run dev -- --host` and open the network address.

Other commands: `npm run build` (production build into `dist/`) and `npm run preview`.

## Controls

| Action | Desktop | Phone |
| --- | --- | --- |
| Start / restart | Space or click | Tap |
| Jump | Space, ↑ or W | Tap the screen |
| Duck | ↓ or S (hold) | Hold the DUCK button |

## Levels

You go up a level every 400 points. Each level makes the dino run faster (up to a cap) and changes the scene colors.

| Level | Scene | New in this level |
| --- | --- | --- |
| 1 | Jungle Morning | Cacti |
| 2 | Deep Jungle | Faster |
| 3 | Misty Swamp | Flying birds |
| 4 | Jungle Sunset | Faster |
| 5 | Jungle Night | Faster |

After level 5 the scenes repeat while speed keeps rising. Your best score is saved in the browser (`localStorage`).

## Project layout

- `src/App.jsx`: canvas, camera, lighting, score and level overlay, mobile DUCK button.
- `src/Game.jsx`: game loop, jumping, obstacle spawning, collisions, level settings (`LEVELS`, `speedFor`).
- `src/models.jsx`: the dino, cactus, bird and tree models, built from boxes.
- `src/styles.css`: overlay and responsive styles.

## Tweaking

- Level colors and names: `LEVELS` in `src/Game.jsx`.
- Points per level: `LEVEL_SCORE` in `src/Game.jsx`.
- Speed curve: `speedFor` in `src/Game.jsx`.
- Jump strength and gravity: `JUMP_V` and `GRAVITY` in `src/Game.jsx`.
