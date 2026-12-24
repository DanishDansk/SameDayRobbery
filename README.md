# Same Day Robbery

You have one time machine, and it only goes back to this morning. So you rob the same place on the same day, again and again, while every earlier you is still in there doing exactly what you did.

A dig-and-trap platform puzzle game in 3D. 65 heists, each on its own map, across 15 places: Egypt, Babylon, Mohenjo-daro, Rome, Crete, Olympia, Petra, the Maya cities, the Inca mountains, the Great Wall, Majapahit, Mali, the Norse coast, Japan, and one last tower with all of them in it.

The main menu also has a **History corner** with the real history of all 14 places, from ancient times to today: about 350 dated events, daily life, open questions, maps, drawings to scale and links to sources. It has nothing to do with the game's jokes. It hasn't been checked by a historian.

## Play

| Key | What it does |
|---|---|
| Arrow keys | Run and climb |
| Space | Jump over holes, gaps and yourself |
| Z / X | Dig left / dig right |
| R | Rewind 3 seconds, once per jump |
| Esc | Back to the main menu |

On a phone or tablet you get an on-screen pad and buttons. Progress is saved in your browser.

## Put it online with GitHub Pages

1. Make a new repository and upload everything in this folder, so that `index.html` sits at the top level.
2. Open **Settings > Pages**.
3. Under **Build and deployment**, pick **Deploy from a branch**, then the `main` branch and the `/ (root)` folder. Save.
4. After a minute or two the game is at `https://YOUR-NAME.github.io/YOUR-REPO/`.

There is nothing to build or install, and the game loads nothing from other websites. The only outside links are the "Read more" ones in the History corner.

## Run it on your own computer

Browsers won't load the game from a double-clicked file, so start a small web server in this folder:

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## What's where

| File | What it does |
|---|---|
| `index.html` | The page, the menu styles and the touch buttons |
| `js/sim.js` | All the rules. Same input, same result, every time |
| `js/game.js` | Drawing, input, menus, saving |
| `js/maps.js` | The 65 maps: shape, light, weather and scenery |
| `js/props.js` | The scenery pieces those maps are made of |
| `js/sets.js` | Colours and wall details for each place |
| `js/egypt.js`, `js/more.js` | The heists: ladders, gold, guards, rooms |
| `js/museum.js` | The history corner: the pages and the timeline |
| `js/history/` | Its text, one file per place |
| `js/atlas.js`, `js/drawings.js` | Its maps and drawings to scale |
| `js/demo.js` | The robberies that play behind the main menu |
| `js/levels.js` | The order of the heists and the story |
| `js/cast.js`, `js/cast2.js` | The characters |
| `js/audio.js` | Music and sounds, made in the browser |

## Check it after you change something

`npm test` replays a winning run of all 65 heists and then feeds each one random button presses. It needs Node 18 or newer and installs nothing. If you change a heist or a rule on purpose, the saved run for it may stop winning, and the test will tell you which one.

## Other people's work in here

- [three.js](https://threejs.org), MIT licence
- Bowlby One and Figtree fonts, SIL Open Font License 1.1
- Map shapes from [Natural Earth](https://www.naturalearthdata.com), public domain, by way of [world-atlas](https://github.com/topojson/world-atlas), ISC licence

Their licences are in `licenses/`. The rest has no licence yet, so by default nobody else may reuse it. Add a `LICENSE` file if you want people to.
