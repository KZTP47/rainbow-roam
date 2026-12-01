# 🌈 Rainbow Roam

A cozy browser adventure where you can befriend a unicorn, grow a cottage garden, and follow the road wherever it goes.

**[🌈 Play Now](https://kztp47.github.io/rainbow-roam/)**

## PS5 DualSense controls

Connect a DualSense by USB or Bluetooth, open the game in Chrome or Edge, and press **Cross (×)** to start or continue. Use the **left stick** to move, the **right stick** to look, **Square** to interact, **Triangle** for tools, and **Options** for settings. In menus, use the **D-pad** or left stick to move the highlight, **Cross** to select, and **Circle** to go back.

Switch controls any time during play. Press a controller button or move a stick to switch to DualSense prompts. Press a key, click, or tap the game to return to keyboard, mouse, or touch. The prompts update and play continues from the same spot.

Open **Settings → DualSense controller controls** for flight, combat, and building. Underground, press **Options** for dungeon controls. In the isometric cottage or garden, use the **left stick** to walk and the **D-pad** for menu actions.

![A teddy bear and Pearlyspark beneath a rainbow in Petalwick](docs/gameplay/petalwick.webp)

## Santa’s Christmas Calendar

From December 1 through 31 on your local clock, look for Santa in town. Talk to him and open any doors through today’s date, including days you missed. Progress is shared across towns and starts fresh each December. Gifts include companions, treats, earrings, necklaces, and cottage furniture.

## A few places to wander

| 🌾 Windmere | ✨ Moonjar Marsh |
| --- | --- |
| ![A teddy bear traveler beneath Windmere’s pink windmill sails](docs/gameplay/windmere.webp) | ![A teddy bear and Buttoncap beside the lantern path in Moonjar Marsh](docs/gameplay/moonjar-marsh.webp) |
| Follow the west road from Spirehaven to the windmills. | Take a lantern-lit walk after dusk. |

### ⚓ All aboard the Black Marigold

Follow the coast road to Corsair Cove. At the end of the jetty, take the gangplank aboard and explore the cargo hold below deck.

![A teddy bear on the jetty beside the Black Marigold](docs/gameplay/black-marigold.webp)

## Play locally

Install Node.js 22.12 or newer, then run these commands and open the local address Vite prints.

```sh
npm ci
npm run dev
```

Move with **WASD** or the arrow keys, drag to look, and press **E** to interact. Use **M** for the map and **V** for the Voyage Atlas. Touch controls appear on mobile.

Open **Jewel Box** from the toolbar or press **Shift + J**. On DualSense, press **Triangle** and select **Jewel Box**. Select **Collected** to see the pieces you own.

Open **Friends → Evolution chart** to look up every three-stage companion line. Pet, feed, or play with a befriended companion to earn friendship, then choose **Evolve** when you have the listed offering.

Click or tap a nearby wild creature in the overworld, then choose a companion to battle with. The pets face off in a 3D meadow arena with animated moves. Win and select **Catch** to add it to your Friends. Press **E** to offer a treat when the creature’s offering prompt is visible, or **Shift + E** to challenge it.

Open **Friends → Pet battles** for friendly turn-based matches or **Friends → Breed pets** to pair two companions for two Meadow biscuits. Inside a cave, look for the rune seal near the entrance. Solve its clue to open the reward room, then take the stairs and swirling portal to explore the lower floors.

Run `npm run build` to create the web build in `dist/` and the offline **Rainbow Roam.html**. Serve the web build over HTTPS or localhost. Progress saves in your browser. A second window waits for the active window to close before loading your save.

After building, run `node scripts/verify-wild-battles.mjs rules` and `node scripts/verify-wild-battles.mjs browser` to check wild battle rules and the desktop and touch capture flows.

Third-party library and font notices are in [public/licenses](public/licenses).
