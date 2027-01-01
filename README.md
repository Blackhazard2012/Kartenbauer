<div align="center">

<img src="bilder/banner.png" alt="Kartenbauer, der Karteneditor für Generals Zero Hour" width="100%">

<br><br>

**Karten für Generals Zero Hour bauen: würfeln, nach echten Städten oder ganz von Hand.**

![Version](https://img.shields.io/badge/Version-1.1.3-f2a92e?style=for-the-badge&labelColor=1c2224)
![Windows](https://img.shields.io/badge/Windows-10%20%2F%2011%20·%2064%20Bit-6d8a43?style=for-the-badge&labelColor=1c2224)
![Lizenz](https://img.shields.io/badge/Lizenz-GPL%20v3-7b8184?style=for-the-badge&labelColor=1c2224)

### [⬇️ Herunterladen](../../releases/latest) &nbsp;·&nbsp; [🚀 Loslegen](#-loslegen) &nbsp;·&nbsp; [💬 Fehler melden](../../issues)

**🇩🇪 Deutsch** &nbsp;|&nbsp; [🇬🇧 English](README.en.md)

</div>

---

> [!IMPORTANT]
> **EA has not endorsed and does not support this product.**
> Der Kartenbauer ist ein kostenloses Fanprojekt. Er enthält keine Spieldateien. Du brauchst deine eigene Installation von Generals und Zero Hour.

Der Kartenbauer ist ein Karteneditor für **Generals Zero Hour**, entwickelt für [Generals Modernized](https://github.com/Shin-Aska/Command-and-Conquer-Generals-Modernized). Er läuft ohne Installation, zeigt deine Karte in 3D mit der Grafik deines Spiels und speichert sie gleich dort, wo das Spiel sie findet.

<img src="bilder/editor.png" alt="Der Editor mit einer Stadtkarte von Fürstenwalde" width="100%">

## ✨ Das kann er

| | |
|:--|:--|
| 🎲 **Zufallskarten** | Für 2 bis 8 Spieler, mit Bergen, Flüssen, Seen, Wald und Dörfern. Auf Wunsch hat jeder Spieler das gleiche Gelände. |
| 🏙️ **Echte Städte** | Ortsname eingeben, und der Kartenbauer baut die Stadt vereinfacht nach: Fluss, Bahnstrecke, Hauptstraßen und Wälder. Für 2 bis 4 Spieler. |
| 🚂 **Fahrende Züge** | Gleise durch selbst gesetzte Punkte legen, auch als Runde. Der Zug kommt immer wieder und überrollt, was auf den Gleisen steht. |
| ⛰️ **Gelände** | Ziehen, formen, Flächen und Rampen anlegen. Der Boden passt sich Höhe und Gefälle an. |
| 🛣️ **Straßen und Siedlungen** | Kreuzungen und Einmündungen entstehen von selbst, Siedlungen wachsen weiter, ohne etwas zu überbauen. |
| 🎨 **Sieben Landschaften** | Grasland, Wüste, Hochland, Winter, Gebirge, Herbstwald und Tropen. |
| ✅ **Prüfen** | Zeigt vor dem Speichern, was noch fehlt, und springt mit einem Klick zur Stelle. |
| 🧩 **Mit und ohne Mod** | Karten werden auch für deine Mods in Generals Modernized gespeichert. Ihre Grafik ist im Editor wählbar. |

<table>
<tr>
<td width="50%"><img src="bilder/stadt.png" alt="Stadt mit Häusern, Straßen und Krankenhaus"></td>
<td width="50%"><img src="bilder/bahn.png" alt="Zug auf einer Bahnstrecke mit Brücke über einen Fluss"></td>
</tr>
<tr>
<td align="center"><em>Eine gewachsene Stadt</em></td>
<td align="center"><em>Zug, Gleise und Brücken</em></td>
</tr>
</table>

## 🚀 Loslegen

**Du brauchst:** Windows 10 oder 11 (64 Bit) sowie Generals und Zero Hour.

1. Die Windows-ZIP unter [Releases](../../releases/latest) herunterladen und in einen beliebigen Ordner entpacken.
2. `Kartenbauer.exe` starten. Spiel und Mods sucht das Programm selbst.
3. **Zufallskarte**, **Stadtkarte** oder **Leere Karte** wählen und loslegen.
4. **Prüfen**, dann **Speichern**.
5. Im Spiel: **Gefecht → Karte wählen → Inoffizielle Karten**.

> [!NOTE]
> Windows meldet beim ersten Start eventuell „Der Computer wurde durch Windows geschützt“, weil das Programm nicht signiert ist. Mit **Weitere Informationen → Trotzdem ausführen** startet es.

<details>
<summary><b>⌨️ Maus und Tasten</b></summary>

| Eingabe | Wirkung |
|:--|:--|
| Rechte Maustaste ziehen, <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> | Karte verschieben |
| Mittlere Maustaste ziehen, <kbd>Q</kbd> <kbd>E</kbd> | Kamera drehen |
| Mausrad | Zoom |
| <kbd>Strg</kbd> + Mausrad | Pinselradius |
| <kbd>Alt</kbd> + Mausrad | Objekt fein drehen |
| <kbd>R</kbd> | Objekt um 45° drehen |
| <kbd>G</kbd> / <kbd>B</kbd> | Gitter / Befahrbarkeit anzeigen |
| <kbd>Entf</kbd> | Auswahl löschen |
| <kbd>Strg</kbd> + <kbd>D</kbd> | Auswahl verdoppeln |
| <kbd>Strg</kbd> + <kbd>Z</kbd> / <kbd>Y</kbd> | Rückgängig / Wiederholen |
| <kbd>Strg</kbd> + <kbd>S</kbd> | Speichern |
| Rechtsklick | Straße, Fluss, Fläche oder Gleis abschließen |
| <kbd>Esc</kbd> | Verwerfen |
| <kbd>F11</kbd> | Vollbild |

</details>

<details>
<summary><b>📁 Wo liegen meine Karten?</b></summary>

- Ohne Mod: `Dokumente\Command and Conquer Generals Zero Hour Data\Maps`
- Für jede Mod zusätzlich: `%LOCALAPPDATA%\GeneralsModernized\profiles\...\Maps`

Eine Mod hat ihren Ordner erst, wenn sie einmal gestartet wurde. Öffne danach den Kartenbauer, er trägt deine Karten nach. Spieldateien und Mods werden nur gelesen, nie verändert.

</details>

<details>
<summary><b>❓ Häufige Fragen</b></summary>

**Das Spiel wird nicht gefunden.** Oben rechts auf das Fragezeichen klicken und **Spielordner ändern** wählen. Gesucht ist der Ordner, in dem `INIZH.big` liegt.

**Warum sehe ich den Zug am Kartenrand nicht?** Außerhalb des gelben Rahmens ist im Spiel alles schwarz. Lege die Gleise knapp innerhalb.

**Brauche ich Internet?** Nur beim Bauen einer neuen Stadtkarte. Dabei wird die Lage des Ortes an `overpass-api.de` (OpenStreetMap) geschickt. Die Daten bleiben danach auf deinem PC.

**Darf ich meine Karten weitergeben?** Ja, mit **Prüfen → Als ZIP weitergeben**. Nenne bei Stadtkarten „© OpenStreetMap-Mitwirkende“ als Quelle.

</details>

## 🛠️ Selbst bauen

Nötig ist [Node.js](https://nodejs.org) ab Version 22.12.

```sh
npm install
npm start          # bauen und starten
npm run paket      # Windows-Programm in paket/ erzeugen
```

<details>
<summary><b>Aufbau des Quelltexts</b></summary>

| Datei | Aufgabe |
|:--|:--|
| `main.js`, `preload.js` | Fenster, Ordnersuche, Dateizugriff |
| `orte.js`, `daten/` | Ortsverzeichnis und Geodaten |
| `src/app.js` | Oberfläche und Werkzeuge |
| `src/ansicht.js` | 3D-Ansicht |
| `src/karte.js`, `src/format.js` | Kartenmodell, Karten lesen und schreiben |
| `src/dateien.js`, `src/katalog.js` | Spieldateien lesen, Objektkatalog |
| `src/gen.js`, `src/bau.js`, `src/stadt.js` | Zufallskarten, Siedlungen, echte Städte |
| `src/netz.js`, `src/bahn.js` | Straßennetz und Bahnstrecken |

</details>

## 🤝 Mitmachen

Fehler und Ideen gern als [Issue](../../issues), auf Deutsch oder Englisch. Hilfreich sind die Version, ein Screenshot und die Karte als ZIP. Was sich je Version geändert hat, steht im [Änderungsverlauf](CHANGELOG.md).

## 📜 Lizenz und Quellen

Der Kartenbauer steht unter der [GNU GPL v3](LICENSE) oder neuer. Kartenformat, Texturübergänge und Kreuzungen folgen dem von EA veröffentlichten Quellcode und Generals Modernized. Deshalb gelten auch EAs Zusatzbedingungen in [NOTICE.md](NOTICE.md).

- Geodaten: © [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright), ODbL
- Ortsverzeichnis: [GeoNames](https://www.geonames.org), CC BY 4.0
- Technik: [Electron](https://www.electronjs.org) und [three.js](https://threejs.org), MIT

Auf den Bildern sind Inhalte aus dem Spiel zu sehen, die Electronic Arts gehören. Alle Marken gehören ihren jeweiligen Inhabern.
