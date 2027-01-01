<div align="center">

<img src="bilder/banner.png" alt="Kartenbauer, the map editor for Generals Zero Hour" width="100%">

<br><br>

**Build maps for Generals Zero Hour: roll the dice, start from a real city, or shape everything by hand.**

![Version](https://img.shields.io/badge/Version-1.1.3-f2a92e?style=for-the-badge&labelColor=1c2224)
![Windows](https://img.shields.io/badge/Windows-10%20%2F%2011%20·%2064--bit-6d8a43?style=for-the-badge&labelColor=1c2224)
![License](https://img.shields.io/badge/License-GPL%20v3-7b8184?style=for-the-badge&labelColor=1c2224)

### [⬇️ Download](../../releases/latest) &nbsp;·&nbsp; [🚀 Get started](#-get-started) &nbsp;·&nbsp; [💬 Report a bug](../../issues)

[🇩🇪 Deutsch](README.md) &nbsp;|&nbsp; **🇬🇧 English**

</div>

---

> [!IMPORTANT]
> **EA has not endorsed and does not support this product.**
> Kartenbauer is a free fan project. It contains no game files. You need your own installation of Generals and Zero Hour.

Kartenbauer (German for "map builder") is a map editor for **Generals Zero Hour**, developed for [Generals Modernized](https://github.com/Shin-Aska/Command-and-Conquer-Generals-Modernized). It runs without installation, shows your map in 3D using your game's own graphics, and saves it right where the game looks for it.

> [!NOTE]
> The program itself is currently **in German only**. The button names below are given in German with a translation.

<img src="bilder/editor.png" alt="The editor showing a city map of Fürstenwalde" width="100%">

## ✨ What it does

| | |
|:--|:--|
| 🎲 **Random maps** | For 2 to 8 players, with mountains, rivers, lakes, forests and villages. Optionally, every player gets identical terrain. |
| 🏙️ **Real cities** | Type a place name and Kartenbauer builds a simplified version of it: river, railway, main roads and woods. For 2 to 4 players. |
| 🚂 **Working trains** | Lay track through the points you set, even as a loop. The train keeps coming back and runs over anything on the rails. |
| ⛰️ **Terrain** | Drag, sculpt, and add plateaus and ramps. Ground textures follow height and slope. |
| 🛣️ **Roads and settlements** | Junctions form by themselves, and settlements keep growing without building over anything. |
| 🎨 **Seven landscapes** | Grassland, desert, highlands, winter, mountains, autumn forest and tropics. |
| ✅ **Map check** | Shows what is missing before you save and jumps to the spot with one click. |
| 🧩 **With or without mods** | Maps are also saved for your mods in Generals Modernized, and you can use a mod's graphics in the editor. |

<table>
<tr>
<td width="50%"><img src="bilder/stadt.png" alt="City with houses, roads and a hospital"></td>
<td width="50%"><img src="bilder/bahn.png" alt="Train on a railway line with a bridge across a river"></td>
</tr>
<tr>
<td align="center"><em>A grown city</em></td>
<td align="center"><em>Train, track and bridges</em></td>
</tr>
</table>

## 🚀 Get started

**You need:** Windows 10 or 11 (64-bit), plus Generals and Zero Hour.

1. Download the Windows ZIP from [Releases](../../releases/latest) and extract it to any folder.
2. Run `Kartenbauer.exe`. It looks for your game and mods by itself.
3. Choose **Zufallskarte** (random map), **Stadtkarte** (city map) or **Leere Karte** (empty map).
4. Click **Prüfen** (check), then **Speichern** (save).
5. In the game, open **Skirmish → Select Map → Unofficial Maps**.

> [!NOTE]
> On first launch, Windows may say "Windows protected your PC" because the program is not signed. Choose **More info → Run anyway** to start it.

<details>
<summary><b>🧰 The tools, translated</b></summary>

| German | English | German | English |
|:--|:--|:--|:--|
| Auswahl | Select | Wasser | Water |
| Karte | Map settings | Straße | Road |
| Zufall | Random map | Bahn | Railway |
| Stadt | City map | Brücke | Bridge |
| Ziehen | Drag terrain | Siedlung | Settlement |
| Formen | Sculpt | Gebäude | Buildings |
| Fläche | Plateau | Natur | Nature |
| Rampe | Ramp | Start | Start positions |
| Malen | Paint ground | Vorräte | Supplies |

</details>

<details>
<summary><b>⌨️ Mouse and keyboard</b></summary>

| Input | Action |
|:--|:--|
| Drag with right mouse button, <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> | Move the map |
| Drag with middle mouse button, <kbd>Q</kbd> <kbd>E</kbd> | Rotate the camera |
| Mouse wheel | Zoom |
| <kbd>Ctrl</kbd> + mouse wheel | Brush size |
| <kbd>Alt</kbd> + mouse wheel | Fine-rotate an object |
| <kbd>R</kbd> | Rotate an object by 45° |
| <kbd>G</kbd> / <kbd>B</kbd> | Show grid / passable terrain |
| <kbd>Del</kbd> | Delete the selection |
| <kbd>Ctrl</kbd> + <kbd>D</kbd> | Duplicate the selection |
| <kbd>Ctrl</kbd> + <kbd>Z</kbd> / <kbd>Y</kbd> | Undo / redo |
| <kbd>Ctrl</kbd> + <kbd>S</kbd> | Save |
| Right-click | Finish a road, river, area or track |
| <kbd>Esc</kbd> | Discard |
| <kbd>F11</kbd> | Full screen |

</details>

<details>
<summary><b>📁 Where are my maps?</b></summary>

- Without a mod: `Documents\Command and Conquer Generals Zero Hour Data\Maps`
- Additionally for each mod: `%LOCALAPPDATA%\GeneralsModernized\profiles\...\Maps`

A mod only gets its folder after you have started it once. Open Kartenbauer afterwards and it adds your maps there. Game files and mods are only read, never changed.

</details>

<details>
<summary><b>❓ FAQ</b></summary>

**My game isn't found.** Click the question mark at the top right and choose **Spielordner ändern** (change game folder). Pick the folder that contains `INIZH.big`.

**Why can't I see the train at the edge of the map?** Everything outside the yellow frame is black in the game. Lay the track just inside it.

**Do I need an internet connection?** Only to build a new city map. The location of the place is then sent to `overpass-api.de` (OpenStreetMap). After that, the data stays on your PC.

**Can I share my maps?** Yes, use **Prüfen → Als ZIP weitergeben** (share as ZIP). For city maps, credit "© OpenStreetMap contributors".

</details>

## 🛠️ Build it yourself

You need [Node.js](https://nodejs.org) 22.12 or newer.

```sh
npm install
npm start          # build and run
npm run paket      # create the Windows app in paket/
```

<details>
<summary><b>Source layout</b></summary>

| File | Purpose |
|:--|:--|
| `main.js`, `preload.js` | Window, folder detection, file access |
| `orte.js`, `daten/` | Place directory and geodata |
| `src/app.js` | Interface and tools |
| `src/ansicht.js` | 3D view |
| `src/karte.js`, `src/format.js` | Map model, reading and writing maps |
| `src/dateien.js`, `src/katalog.js` | Reading game files, object catalogue |
| `src/gen.js`, `src/bau.js`, `src/stadt.js` | Random maps, settlements, real cities |
| `src/netz.js`, `src/bahn.js` | Road network and railways |

</details>

## 🤝 Contributing

Bugs and ideas are welcome as [issues](../../issues), in German or English. Please include the version, a screenshot and the map as a ZIP if you can. See the [changelog](CHANGELOG.md) for what changed in each version.

## 📜 License and credits

Kartenbauer is licensed under the [GNU GPL v3](LICENSE) or later. Its map format, texture blending and road junctions follow the source code released by EA and Generals Modernized, so EA's additional terms in [NOTICE.md](NOTICE.md) also apply.

- Geodata: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL
- Place directory: [GeoNames](https://www.geonames.org), CC BY 4.0
- Technology: [Electron](https://www.electronjs.org) and [three.js](https://threejs.org), MIT

The images show game content that belongs to Electronic Arts. All trademarks belong to their respective owners.
