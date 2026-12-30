# ARCANE REALMS

A local, single-player, stylized 3D prototype. All player abilities require a camera. You can explore the valley and fight with basic melee even if recognition is unavailable.

## Run on Windows

1. Right-click the ZIP and choose Extract All. Open the extracted directory, keeping dist and the other folders together.
2. Install Node.js 22.12 or newer if needed. Start-Arcane.bat also supports Python 3 with the Windows py launcher.
3. Double-click Start-Arcane.bat. Keep the terminal open. Open http://127.0.0.1:4173/ in Chrome if your browser doesn't open automatically. Stop the server with Ctrl+C.
4. Choose Enter world, Training, a character and an ability. Enter Ember Court and allow camera access. Use the top-right preview to check framing.

If another local app already uses 4173, stop it or use the Vite option. Opening dist/index.html directly does not run the game.

## Edit or run with Vite

Open a terminal in the directory containing package.json. Use Node.js 22.12+ and run:

```sh
npm install
npm run dev
```

Use Vite's printed address, normally http://127.0.0.1:5173/. Installation needs internet for packages. The prebuilt game includes the models, images, fonts and physics engine. No external game service, sign-in or audio capture is required.

Run `npm test` for the automated checks. Run `npm run build` to refresh dist after editing. Run `npm start` to serve dist. Vite copies the installed MediaPipe binaries to public/hands and public/person at startup.

## Play

- WASD moves relative to the camera. Move the mouse to look. Click the world once for continuous rotation. Esc releases the pointer. Touchscreens still use swipe. Space jumps and Shift sprints.
- F strikes nearby enemies. Q dodges in your movement direction. E talks to a nearby mentor or villager, or toggles a spar with a partner. Esc pauses and opens character and realm selection. Changing realms or restarting resets progress.
- All ten sequences are recognized at once in 3D. Keys 1 through 0 and the icons pick a guide and reset partial progress. One completed sequence fires one ability. Only detected signs can awaken them. Use the archive to learn the costs and signs.
- Hold one open palm steady for calibration. Keep your wrist and fingertips visible against a plain background. Hold each seal for about half a second. Use just one hand except for Mirror, Gate and Dragon. Keep two hands apart. The displayed percentage estimates how clearly the finger positions match.
- Finish the sequence before its timer expires. Unrelated poses are ignored. Casting consumes energy and starts an individual cooldown. Energy regenerates. A character's affinity increases the associated damage by 18 percent.
- Aim before the last seal. In 3D, the final seal triggers the casting motion and fires toward the reticle. Earthbreaker follows the ground. Phantom Legion and Void Sanctuary activate around you.
- Mirror Studio is the existing camera view with virtual environments. Hold your awakened effect indefinitely, then close your fist until Ready, flick and open your palm to release.
- Suncrest Vale has villages east and west and a Warden north of the starting circle. The minimap is north up. Teal marks friendly characters, orange marks sparring partners, and red marks hostiles. Cross the river at the bridges. The falls are near 34 E / 99 N.
- Ember Court regenerates broken objects after 14 seconds. Approach the partner to spar. Rainwatch lets you select an AI rival. Eclipse Keep is the boss battle.

## Finger reference

Thumb position is free. Hold the following fingers straight and fold the others.

| Seal | Fingers |
| --- | --- |
| Palm | All four |
| Fist | None |
| Point | Index |
| Tiger | Index and middle |
| Horns | Index and little |
| Trident | Index, middle and ring |
| Mirror | Tiger with both hands |
| Gate | Palm with both hands |
| Dragon | One fist and one palm |

## Ability archive

| Key | Ability | Seals | Energy | Cooldown | Effect |
|---|---|---|---|---|---|
| 1 | Inferno Burst | Point → Palm → Tiger | 22 | 4 s | Ignites trees and leaves a burning field. |
| 2 | Thunder Fang | Trident → Fist → Point | 18 | 3 s | Chains lightning to nearby foes and briefly stuns them. |
| 3 | Azure Sphere | Fist → Palm | 15 | 2.5 s | A rotating pressure wave pushes enemies away. |
| 4 | Phantom Legion | Tiger → Mirror | 36 | 13 s | Two shadow allies hunt enemies for twelve seconds. |
| 5 | Tidal Serpent | Point → Horns → Dragon → Gate | 27 | 6 s | A rushing wave extinguishes fires and slows enemies. |
| 6 | Void Sanctuary | Mirror → Gate | 42 | 18 s | Shift the battlefield into a void for ten seconds. Enemies slow down. |
| 7 | Astral Collapse | Point → Trident → Fist → Palm | 46 | 10 s | Draw enemies and loose stone into a purple vortex. |
| 8 | Crimson Eclipse | Mirror → Horns → Gate | 31 | 8 s | A dark pulse drains vitality and restores your health. |
| 9 | Earthbreaker | Horns → Fist → Tiger | 29 | 7 s | Split the ground, lift stone pillars and shatter rock. |
| 0 | Celestial Rift | Gate → Point → Mirror → Trident | 62 | 20 s | A stellar explosion tears through structures and scatters debris. |

## Performance and troubleshooting

Start with Balanced. Use Low to reduce render resolution, tracking complexity, vegetation density and fragment count. Quality settings target frame rates. The actual speed depends on the GPU, CPU, camera and browser. Use graphics acceleration and restart Chrome if WebGL is unavailable. The reduced canvas renderer supports exploration and melee with simpler visuals and possible depth artifacts. It cannot replace MediaPipe's WebGL requirement. Close other camera apps and retry permission in Chrome if the preview is blank. Press Esc to pause before leaving the window. Return to the menu to release the camera.

## Code map

- main.jsx and style.css handle the original dashboard, archive and settings.
- engine.js defines poses, two-hand combinations, ability metadata and the timer. sensors.js manages real camera frames and MediaPipe. game/tracking.js checks stability, and game/awakening.js handles cooldowns, energy and launch scheduling.
- training.jsx, cast.jsx, motion.js, environment.js and visuals.js preserve the camera studio. effects.js synthesizes sound effects locally.
- game/Game.jsx handles setup, the animated preview, controls and HUD. game/world.js creates the terrain and reusable scenery. game/actors.js animates characters. game/npc.js and game/battle.js drive AI and combat.
- game/magic.js builds 3D effects and maintains the particle pool. game/impact.js simulates fragment physics with Rapier and handles environment damage. Character movement uses simpler obstacle checks.
- game/render.js selects Three.js WebGL2 or reduced canvas rendering. game/geometry.js shares geometry and materials.
