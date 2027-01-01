# Kattenpoten

3D first-person kattenspel voor kinderen. Je bent een kat in een huis met tuin. Three.js r128 via een CDN, verder **geen dependencies en geen build-stap**: open `index.html` in de browser (werkt ook via file://). Geen npm-packages in het project; Prettier alleen eenmalig via `npx` als het nodig is. Het moet goed werken op een **iPad** (touch), met toetsenbord en muis, en met een controller.

- De gebruiker test zelf: na wijzigingen is een snelle syntaxcheck genoeg, geen headless browsertests.
- De allereerste versie (van vóór behoeftes, baasje en winkel) staat in git: `git show b514f45:index-v1-backup.html`.

Syntaxcheck:
```sh
for f in js/*.js; do node --check "$f" || echo "FOUT in $f"; done
```

Bundel: `python3 bundel.py` maakt `dist/kattenpoten.html`, één los bestand met CSS, alle js en Three.js erin (offline). Three.js wordt eenmalig gedownload naar `vendor/`. `dist/` en `vendor/` staan in `.gitignore`. Nieuw js-bestand? Gewoon een `<script src="js/...">` in `index.html` zetten, dan neemt de bundel het vanzelf mee.

GitHub Actions (`.github/workflows/bundel.yml`) draait `bundel.py` bij elke push naar main, zet `kattenpoten.html` bij de release `nieuwste` (vaste link: releases/latest/download/kattenpoten.html) en publiceert het op GitHub Pages.

Nieuwste versie op de iPad: `bundel.py` zet `KAT_VERSIE` in de pagina en schrijft `version.json`; `js/versie.js` vergelijkt die bij openen/terugkomen en herlaadt (niet midden in een potje). Lokaal (file://) doet het niets.

Opmaak (optioneel, niets installeren): `npx --yes prettier@3 --print-width 120 --write "js/*.js" css/stijl.css index.html`

## Bestanden
Gewone `<script src>`-bestanden (geen modules), in deze volgorde geladen. Ze delen één globale scope, dus de volgorde telt en namen moeten overal uniek zijn.
- `index.html`: alleen de schermen, hud en knoppen. `css/stijl.css`: alle opmaak.
- `js/basis.js`: `SET`, `SHOP`, `HATS`, `FURS`, `JOBS`, 3D-basis (renderer, scène, licht), `block()`/`solid()`.
- `js/huis.js`: het huis en alle meubels, laptop, piano, robotstofzuiger, buurkater-model, toverspiegel, botsingen.
- `js/spullen.js`: `KIND`/`PLACE`/`BOOKS`, `spawn()`, kerstboom, opwindmuis.
- `js/tuin.js`: tuin, vijver, nachtdieren, vogels, veldmuizen, buurhond, graven.
- `js/pootjes.js`: pootjes met vacht, snorharen. `js/geluid.js`: `SND`.
- `js/systemen.js`: spelstand, behoeftes, baasje, combo's, kattenkruid, badges, snoepjes, robot/buurkater/dag-nacht-logica, winkel.
- `js/besturing.js`: wat de kat kan (`look()`, meppen), toetsenbord, touch, controller.
- `js/speeltuin.js`: speeltjes bij de krabpaal (things met `toy:1`, pompom `POMP`, springveer `VEER`), hanglamp `LAMP` boven de eettafel, schommel `SWING` in de tuin, tuinsproeier `SPRAY` (nat = `wet`, overlay `#nat`). Hangen/schommelen: `hang` + `hangTick()` (vervangt `move()` van de kat in `tick`), springen = `hangLetGo()`; na de lancering houdt de kat vaart zolang `flyT >= 0`. Voegt zelf JOBS, BADGES, KIND en PLACE toe.
- `js/mijnkat.js`: "Dit ben jij!": klik op het kopje in de hud (of P). Eigen scène `ME` + camera `meCam` met een 3D-kat in jouw vacht (`ME_LOOK`, `meDress()`) en hoedje (emoji-sprite). `draw()` tekent deze scène zolang `MEK.open`.
- `js/spellus.js`: de spellus (`tick`).

## Opbouw van de code
Korte namen (`T`, `S`, `cat.p`). Zoek op de kopjes `/* ---------- ... ---------- */` of met grep over `js/`.

- **`SET`** (bovenaan): alle instelbare waarden: snelheid, sprong, `baasje` (s tot het baasje thuiskomt), `kruidTijd`, en hoe snel de behoeftes leeglopen (`honger`, `dorst`, `slaap`, `plezier` in seconden).
- **`SHOP`**: winkelspullen. `stack:1` = verbruiksartikel (kattenkruid). **`FURS`**: vachten; die met `prijs` moeten gekocht worden.
- **`JOBS`**: opdrachten, `uit:1` = in de tuin.
- **`KIND` + `PLACE`**: mepbare spullen (soort, kleur, x, y, z, tuin). Vlaggen in KIND: `frag` (breekt), `splat` (`water`/`ei`/`kom` laat iets achter), `metal` (klenk), `wol` (laat een draad achter). De boeken in het boekenrek staan in `BOOKS` en worden in `spawn()` toegevoegd (`shelf:1`).
- **`spawn()`** zet alle spullen neer, en dat gebeurt ook als het baasje opruimt.
- **`kwaad(muntjes, plezier, rommel, geenCombo)`**: de centrale beloning voor elke streek. Hier zitten ook de combo's in.
- **Baasje**: `baasje()` telt af, `judge()` beoordeelt (braaf in een mandje, betrapt, of buiten), `cleanup()` ruimt op. Daarna begint er een nieuwe ronde.
- **Behoeftes**: `need` + `needs()`. Slaapplekken staan in `SPOTS`.
- **Tuin**: `garden()`, de hond, de veldmuizen, de vlinders, `birds()` (voederhuisje `FEED`, zitplekken `PERCH`), de vijver `POND`.
- **Laptop**: `LAP`, `MAILS`, `typeKeys()`.
- **Huis-extra's** (`extras()`, opruimen in `houseReset()`): gordijnen `CURT` (klimmen → scheuren), dozen `DOZEN` (kleiner = meer muntjes), piano `PIANO`/`playKey()`, kerstboom `XMAS` (kerstballen zijn things van soort `bal`; klimmen → omvallen). Klimmen gaat via de lijst `CLIMB`.
- **Keukenrol**: thing `rol` met `wol`+`paper`: laat een papierstrook achter (InstancedMesh `paper`, net als `thread` bij wol).
- **Vijvervissen**: `KOI` + `koi()`.
- **Robotstofzuiger** `ROBO`/`robot()`: een bewegende botsbox in `boxes` (kat kan erop staan en meerijden). Zuigt scherven en spetters op en verlaagt daarmee `mess`.
- **Buurkater** `RIV`/`rival()`: komt via het kattenluik langs de route `RWP` naar de voerbak en eet je brokjes op. Wegjagen met meppen, miauwen of erop afrennen (`rivFlee()`).
- **Dag/nacht** `dayNight()` (duur `SET.dag`): 's nachts (`nf`) zijn er sterren, vuurvliegjes, een egel (`EGEL`) en motten bij de lamp (`MOTH`, in `night()`). Kleur en intensiteit van de lampen worden hier gezet, behalve de kleur tijdens het kattenkruid.
- **Hoedjes** `HATS`, gedragen: `hoed` (localStorage `kat-hoed`). Zichtbaar via `drawFace()`: het kattenkopje rechtsboven in de hud en de toverspiegel (`mirC`) op de tussenmuur.
- **Kattensnoepjes** `useSnoep()`: opeten = 60 s `lief` (niet betrapt); bij de hond = `dog.deep` (slaapt diep); bij de buurkater = vriendjes.
- **Badges** `BADGES`/`badge(id)`, opgeslagen in `kat-badges`; het badgeboek staat onderaan de winkel. `kapotN` telt alles wat ooit kapot is gegaan (`kat-kapot`).
- De opdrachtenlijst toont alleen wat nog niet af is; klare opdrachten worden samengevat in één regel.
- **Blauwe fauteuil**: staat er niet meer, maar is bewaard als `fauteuil(x,z)` (oude plek `fauteuil(-.4,-3.43)`). Op die plek staat nu de piano.
- **Kattenkruid**: `useKruid()`, `kruidTick()`, `kruidStop()`.
- `window.kat`: debug-hooks (need, baas, coins, tick, enz.).

Vacht **Eigen kleur** (`id: "eigen"` in `FURS`): kleuren en patroon in `EIGEN` (localStorage `kat-eigen`), kiezen in "Dit ben jij!" (`eigenSet()`), `eigenDot()` werkt het bolletje bij.

Opslag in localStorage: `kat-munt`, `kat-eigen`, `kat-spul` (gekochte spullen), `kat-vacht`, `kat-hoed`, `kat-kruid`, `kat-snoep`, `kat-combo` (record), `kat-badges`, `kat-kapot`.

Valkuil: de naam `chain` is al in gebruik (de hondenketting). Kijk of een naam vrij is voordat je een nieuwe functie toevoegt.

## Performance (iPad): wat we geleerd hebben
Alles hieronder gaf echt merkbaar gehaper en is al opgelost. Doe het dus niet opnieuw:

1. **Geen CSS-`filter` op de WebGL-canvas** (bv. hue-rotate per frame). Dat is extreem zwaar op de iPad. Kleureffecten doe je door lichtkleuren te veranderen (`LITE` in kattenkruid).
2. **`dress()` (pootjes inkleuren) niet herhaald aanroepen**: dat zijn ~44k vertex-berekeningen plus allocaties, en het geeft een duidelijke hapering. Alleen bij het wisselen van vacht.
3. **Geen nieuwe geometrie of materialen per deeltje.** Vonkjes (`sparkG`/`bmat`) en scherven (`shardG`/`shardM`) gebruiken gedeelde objecten uit een cache.
4. **Schaduwen beperken**: boeken en scherven hebben `castShadow` uit. Elk schaduwobject is een extra draw call in de shadow-pass.
5. **Geen `localStorage` bij elk muntje**: `munt()` slaat vertraagd op (max. 1× per 2 s, plus bij pagehide/visibilitychange en na een aankoop).
6. **Geen geforceerde reflow** (`void el.offsetWidth` om CSS-animaties te herstarten) in iets dat vaak gebeurt. Gebruik `el.animate()` (helper `bump()`).
7. **Tablet-modus** (`TABLET`): pixelratio max 1,25, schaduwmap 1024 met `PCFShadowMap`, minder scherven, en kleine spullen (h ≤ 0,08) werpen geen schaduw. De automatische kwaliteitsverlaging grijpt in bij gemiddeld >21 ms per frame.

Nog niet aangepakt, maar mogelijke volgende stappen bij gehaper: de vonkjes en `SND.trip()` van het kattenkruid, en het grote aantal losse meshes in de spullen (eieren, borden, boeken).

## Stijl en inhoud
- Teksten in het Nederlands, kindvriendelijk en grappig. Niets echt zieligs: een visje uit de kom springt bijvoorbeeld in de waterbak, en vogeltjes ontsnappen altijd.
- "Over de top" is gewenst: veel kapot maken, knaltekst, schermtril, combo's.
- Houd rekening met `prefers-reduced-motion` (`calm`): dan geen schermtril, wiebelbeeld of kleurwissel.
