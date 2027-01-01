# 🐾 Kattenpoten

Een 3D-kattenspel waarin jij de kat bent! Je ziet alles door de ogen van een kat, met je eigen pootjes in beeld. Je woont in een huis met een grote tuin en je mag lekker stout zijn... zolang het baasje het maar niet ziet.

> **Gevibecoded door mijn dochter van 8.** 👧💻
> Alle ideeën kwamen van haar: "de kat moet honger krijgen", "er moet een kerstboom in die omvalt", "kattenkruid moet héél lang duren". Claude (een AI) schreef de code. Samen bouwden ze het spel, stap voor stap, door gewoon te vertellen wat er nog bij moest.

## Spelen

**▶️ [Speel online](https://mstroink.github.io/kattenpoten/)** · **⬇️ [Download het spel](https://github.com/mstroink/kattenpoten/releases/latest/download/kattenpoten.html)** (één bestand, werkt ook offline)

Op de iPad: open de online versie in Safari en kies *Deel → Zet op beginscherm*.

Zelf aan de code werken? Open `index.html` in je browser. Meer is er niet nodig: niks installeren, geen server.
Het werkt op de computer, op de iPad (met touch) en met een controller.

Zelf een los bestand maken (dat doet GitHub ook automatisch bij elke push):

```sh
python3 bundel.py
```

Dan krijg je `dist/kattenpoten.html`: alles zit erin (ook Three.js), dus het werkt ook **offline**. Dat ene bestand kun je mailen, AirDroppen of in Bestanden op de iPad zetten.

## Wat kun je allemaal doen?

### 😼 Kattenkwaad
- **Meppen!** Glazen, borden, vazen, eieren, kerstballen en de goudvissenkom: alles gaat kapot, met scherven, spetters en KNAL-tekst.
- **Combo's**: hoe sneller je dingen kapot mept, hoe hoger je combo en hoe meer muntjes.
- Duw een boek uit de boekenkast en kijk hoe ze **als dominostenen** omvallen.
- Rol **bolletjes wol** en de **keukenrol** door het hele huis.
- Klim in de **gordijnen** tot ze naar beneden vallen.
- Klim in de **kerstboom**... TIMBERRR! 🎄
- Loop over de **piano** en maak muziek.
- Ga op de **laptop** zitten en typ rare mailtjes (1000 blikjes tonijn bestellen!).
- Kruip in **dozen**: hoe kleiner de doos, hoe meer muntjes.
- Rij mee op de **robotstofzuiger**. Die ruimt meteen je scherven op!
- Speel met de **speeltjes bij de krabpaal**: balletjes, een speelgoedmuis, een pompommetje en een springveer (BOING!).
- Spring vanaf de eettafel naar de **hanglamp**, hang eraan en zwaai als Tarzan.

### 🌳 In de tuin
- Vang veldmuizen, vlinders en vogeltjes (ze ontsnappen altijd, hoor).
- Mep naar de visjes in de vijver.
- Sluip langs de **buurhond** en steel zijn kluif.
- Graaf in de moestuin en plas in de bloemen.
- **Schommel** zo hoog je kunt en spring eraf: vliegende kat! 🚀
- Pas op voor de **tuinsproeier**... of ren er juist doorheen. 💦

### 🌙 Dag en nacht
Elke paar minuten wordt het nacht. Dan zie je sterren en vuurvliegjes, scharrelt er een **egel** door de tuin en fladderen er **motten** rond de lamp.

### 🏠 Het baasje
Het baasje komt steeds weer thuis. Lig je braaf in je mandje? Dan krijg je een aai en muntjes. Word je **betrapt** tussen de scherven? Foei! Dan ben je muntjes kwijt.
Pas ook op voor de **dikke rode buurkater**: die sluipt door het kattenluik naar binnen en eet je brokjes op. Jaag hem weg!

### 🍗 Zorg voor je kat
Houd je balkjes vol: **honger**, **dorst**, **slaap** en **plezier**.

### 🛍️ De winkel
Met je muntjes koop je:
- 🌿 **Kattenkruid**: alles wordt regenboog en je rent superhard.
- 🍬 **Kattensnoepjes**: het baasje kan niet boos worden, de buurhond valt in slaap en de buurkater wordt je vriendje.
- **Hoedjes**: kroontje, zonnebril, hoge hoed en meer. Bekijk ze in de toverspiegel!
- **Nieuwe vachten**, waaronder een regenboogvacht.
- **Upgrades**: snellere pootjes, hoger springen, stille pootjes.

Er zijn ook veel **opdrachten** en **21 badges** om te verzamelen.

### 😺 Dit ben jij!
Tik op je kattenkopje rechtsboven en bekijk jezelf in 3D, met je vacht en je hoedje. Draai je kat rond, laat hem huppen en wissel van vacht of hoedje. Of maak je **eigen kat**: kies zelf de kleur van je vacht, buik, strepen en ogen, en een patroon (effen, strepen, sokjes of vlekken).

## Besturing

| | Toetsenbord | iPad | Controller |
|---|---|---|---|
| Lopen | WASD of pijltjes | joystick links | linker stick |
| Kijken | muis | slepen | rechter stick |
| Meppen | klik of F | mep-knop | vierkantje / R2 |
| Springen | spatie | spring-knop | kruisje |
| Miauwen | E | miauw-knop | driehoekje |
| Sluipen | Shift | sluip-knop | rondje / L2 |
| Winkel | B | winkel-knop | |
| Jezelf bekijken | P | tik op je kopje | |
| Kattenkruid | K | kruid-knop | L1 |
| Snoepje | Q | snoep-knop | pijltje omhoog |

## Techniek

Three.js via een CDN. Geen dependencies en geen build-stap: gewone HTML, CSS en JavaScript in `index.html`, `css/` en `js/`. Alle geluiden worden in de browser zelf gemaakt. Meer uitleg over de code staat in [`CLAUDE.md`](CLAUDE.md).
