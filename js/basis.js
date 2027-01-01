const $ = (id) => document.getElementById(id),
  T = window.THREE;
if (!T) {
  $("play").textContent = "Laden mislukt";
  $("how").textContent = "Controleer de internetverbinding en open de pagina opnieuw.";
  throw new Error("three ontbreekt");
}
const rnd = (a, b) => a + Math.random() * (b - a),
  clamp = (v, a, b) => Math.min(b, Math.max(a, v)),
  lerp = (a, b, t) => a + (b - a) * t;
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const store = {
  get(k) {
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return null;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, v);
    } catch (e) {}
  },
};

/* ---------- INSTELLINGEN: hier kun je makkelijk aan draaien ---------- */
const SET = {
  loop: 2.3,
  rennenBuiten: 3,
  sluipen: 0.85,
  sprong: 4.75,
  zwaartekracht: 9.8,
  ooghoogte: 0.35,
  muisSnelheid: 1.7,
  mepBereik: 0.85,
  baasje: 150,
  kruidTijd: 45, // seconden dat kattenkruid werkt
  // seconden tot het baasje thuiskomt (ongeveer)
  honger: 230,
  dorst: 190,
  slaap: 280,
  plezier: 140, // seconden tot een balkje leeg is
  dag: 240,
}; // seconden voor één hele dag en nacht
const SHOP = [
  {
    id: "kruid",
    naam: "🌿 Kattenkruid",
    uit: "45 seconden helemaal gek: supersnel, superhoog, regenboogpootjes en dubbele muntjes! Gebruik met de groene knop of K.",
    prijs: 25,
    stack: 1,
  },
  {
    id: "snoep",
    naam: "🍬 Kattensnoepje",
    uit: "Opeten: buik en plezier vol plus 60 sec 💖 lief (het baasje kan niet boos worden). Bij de buurhond: hij slaapt diep. Bij de buurkater: vriendjes! Gebruik met de roze knop of Q.",
    prijs: 10,
    stack: 1,
  },
  { id: "snel", naam: "Snelle pootjes", uit: "Je rent 15% sneller.", prijs: 80 },
  { id: "veer", naam: "Superveer", uit: "Je springt een stuk hoger. Handig voor de bovenste plank!", prijs: 100 },
  { id: "stil", naam: "Fluwelen pootjes", uit: "De buurhond hoort je minder snel.", prijs: 80 },
  { id: "buik", naam: "Grote buik", uit: "Je krijgt minder snel honger.", prijs: 70 },
  {
    id: "mand",
    naam: "Luxe mand",
    uit: "Een superzachte mand in de keuken. Daar slaap je het snelst uit.",
    prijs: 120,
  },
];
let rbT = 0;
const HATS = [
  { id: "h-strik", naam: "Strik", e: "🎀", prijs: 40, x: 70, y: 20, s: 0.55 },
  { id: "h-bloem", naam: "Bloemetje", e: "🌸", prijs: 50, x: 28, y: 22, s: 0.5 },
  { id: "h-pet", naam: "Pet", e: "🧢", prijs: 50 },
  { id: "h-bril", naam: "Zonnebril", e: "😎", prijs: 80, bril: 1 },
  { id: "h-zon", naam: "Zonnehoed", e: "👒", prijs: 70 },
  { id: "h-hoog", naam: "Hoge hoed", e: "🎩", prijs: 90 },
  { id: "h-slim", naam: "Slimme hoed", e: "🎓", prijs: 90 },
  { id: "h-kroon", naam: "Kroontje", e: "👑", prijs: 150 },
];
let hoed = store.get("kat-hoed") || "";
let coins = +store.get("kat-munt") || 0;
const owned = (() => {
    try {
      return JSON.parse(store.get("kat-spul")) || [];
    } catch (e) {
      return [];
    }
  })(),
  has = (id) => owned.includes(id);
const FURS = [
  {
    id: "cyper",
    naam: "Cyper",
    dot: "repeating-linear-gradient(90deg,#8d7258 0 7px,#4a3828 7px 12px)",
    base: "#a2876b",
    f: (x, y, z) => (z < -0.015 ? "#eadfce" : Math.sin(z * 105 + Math.sin(x * 60)) > 0.35 ? "#4c3a2b" : "#a2876b"),
  },
  {
    id: "rood",
    naam: "Rood",
    dot: "repeating-linear-gradient(90deg,#f0a04b 0 7px,#cf6a22 7px 12px)",
    base: "#ee9a45",
    f: (x, y, z) => (z < -0.02 ? "#fff1df" : Math.sin(z * 95 + Math.sin(x * 50)) > 0.4 ? "#cb6420" : "#ee9a45"),
  },
  {
    id: "zwart",
    naam: "Zwart met sokjes",
    dot: "linear-gradient(#2a2730 60%,#fff 60%)",
    base: "#2a2730",
    f: (x, y, z) => (z < 0.008 + Math.sin(x * 90) * 0.008 ? "#fbf8f4" : "#2f2b36"),
  },
  {
    id: "siamees",
    naam: "Siamees",
    dot: "linear-gradient(#e9d8bf 45%,#5a4337 75%)",
    base: "#e9d8bf",
    f: (x, y, z) => {
      const c = new T.Color("#5a4337");
      return c.lerp(new T.Color("#e9d8bf"), clamp((z - 0.03) * 5, 0, 1));
    },
  },
  {
    id: "lapjes",
    naam: "Lapjes",
    dot: "conic-gradient(#fff 0 35%,#e58a35 0 70%,#332a2f 0)",
    base: "#ffffff",
    f: (x, y, z, s) => {
      const n = Math.sin(z * 34 + s * 2) + Math.sin(x * 45 + z * 20 + s);
      return n > 0.75 ? "#e58a35" : n < -0.7 ? "#332a2f" : "#fdf9f3";
    },
  },
  {
    id: "tijger",
    naam: "Tijger",
    prijs: 60,
    dot: "repeating-linear-gradient(90deg,#f08a2c 0 8px,#1f1410 8px 12px)",
    base: "#f08a2c",
    f: (x, y, z) => (z < -0.022 ? "#fff0dc" : Math.sin(z * 80 + Math.sin(x * 40) * 1.5) > 0.45 ? "#1f1410" : "#f08a2c"),
  },
  {
    id: "blauw",
    naam: "Blauw",
    prijs: 80,
    dot: "#8a95a8",
    base: "#8a95a8",
    f: (x, y, z) => (Math.sin(z * 60 + x * 30) > 0.7 ? "#7b8698" : "#929db0"),
  },
  {
    id: "sneeuw",
    naam: "Sneeuw",
    prijs: 100,
    dot: "radial-gradient(#fff,#dfe4ee)",
    base: "#fbfbff",
    f: (x, y, z) => (z > 0.18 ? "#e3e7ef" : "#fdfdff"),
  },
  {
    id: "regenboog",
    naam: "Regenboog",
    prijs: 250,
    dot: "conic-gradient(#e4486a,#ffd23f,#3f9a50,#4fa8e0,#b05ad0,#e4486a)",
    base: "#ff8a3c",
    f: (x, y, z) => new T.Color().setHSL((((z * 2.6 + x * 3 + rbT) % 1) + 1) % 1, 0.8, 0.6),
  },
];
// eigen kleur: de kinderen kiezen zelf in "Dit ben jij!" (opgeslagen in kat-eigen)
const EIGEN = Object.assign(
  { vacht: "#8a6bd1", buik: "#fff3e6", streep: "#4a2f7a", ogen: "#8fd14f", patroon: "strepen" },
  (() => {
    try {
      return JSON.parse(store.get("kat-eigen")) || {};
    } catch (e) {
      return {};
    }
  })(),
);
FURS.splice(5, 0, {
  id: "eigen",
  naam: "Eigen kleur",
  dot: "",
  base: EIGEN.vacht,
  f: (x, y, z, s) => {
    const E = EIGEN;
    if (E.patroon == "sokjes") return z < 0.008 + Math.sin(x * 90) * 0.008 ? E.buik : E.vacht;
    if (E.patroon == "vlekken") {
      const n = Math.sin(z * 34 + s * 2) + Math.sin(x * 45 + z * 20 + s);
      return n > 0.75 ? E.streep : z < -0.02 ? E.buik : E.vacht;
    }
    if (z < -0.02) return E.buik;
    return E.patroon == "strepen" && Math.sin(z * 95 + Math.sin(x * 50)) > 0.4 ? E.streep : E.vacht;
  },
});
function eigenDot() {
  const E = EIGEN,
    f = FURS.find((f) => f.id == "eigen");
  f.base = E.vacht;
  f.dot =
    E.patroon == "strepen"
      ? `repeating-linear-gradient(90deg,${E.vacht} 0 7px,${E.streep} 7px 12px)`
      : E.patroon == "vlekken"
        ? `radial-gradient(circle at 30% 35%,${E.streep} 0 22%,transparent 24%),radial-gradient(circle at 70% 70%,${E.streep} 0 18%,transparent 20%),${E.vacht}`
        : E.patroon == "sokjes"
          ? `linear-gradient(${E.vacht} 60%,${E.buik} 60%)`
          : E.vacht;
}
eigenDot();
const JOBS = [
  { id: "mep", t: "Mep spullen van tafel", n: 8 },
  { id: "muis", t: "Vang de opwindmuis", n: 3 },
  { id: "krab", t: "Krab aan de bank", n: 5 },
  { id: "vis", t: "Vind de gouden visjes", n: 5 },
  { id: "eten", t: "Miauw bij je bakje en eet", n: 1 },
  { id: "slaap", t: "Slaap op het kussen in de zon", n: 1 },
  { id: "breek", t: "Maak dingen kapot", n: 25 },
  { id: "boeken", t: "Gooi het boekenrek leeg", n: 20 },
  { id: "laptop", t: "Stuur een mailtje vanaf de laptop", n: 1 },
  { id: "wol", t: "Rol de wol uit (meters)", n: 8 },
  { id: "kruid", t: "Word gek van kattenkruid", n: 1 },
  { id: "doos", t: "Kruip in alle dozen", n: 4 },
  { id: "piano", t: "Speel piano (noten)", n: 30 },
  { id: "gordijn", t: "Klim in de gordijnen", n: 2 },
  { id: "rol", t: "Rol de keukenrol af (meters)", n: 5 },
  { id: "ballen", t: "Mep kerstballen kapot", n: 8 },
  { id: "kerst", t: "Gooi de kerstboom om", n: 1 },
  { id: "robot", t: "Rij mee op de robotstofzuiger (sec)", n: 10 },
  { id: "rivaal", t: "Jaag de buurkater weg", n: 2 },
  { id: "mot", t: "Vang motten bij de lamp ('s nachts)", n: 3 },
  { id: "veld", t: "Vang muizen uit de bosjes", n: 3, uit: 1 },
  { id: "hond", t: "Steel de kluif van de buurhond", n: 1, uit: 1 },
  { id: "wc", t: "Graaf een kuiltje: plas en poep", n: 2, uit: 1 },
  { id: "boom", t: "Klim in de boom", n: 1, uit: 1 },
  { id: "vlinder", t: "Mep vlinders uit de lucht", n: 3, uit: 1 },
  { id: "vogel", t: "Besluip en mep een vogeltje", n: 2, uit: 1 },
  { id: "vijver", t: "Mep een vis in de vijver", n: 3, uit: 1 },
  { id: "egel", t: "Zoek de egel ('s nachts)", n: 1, uit: 1 },
  { id: "tuin", t: "Ruim de tuintafel af", n: 5, uit: 1 },
  { id: "bloem", t: "Ren door de bloemen", n: 15, uit: 1 },
];

/* ---------- 3D-basis ---------- */
const cv = $("view");
const R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" });
const TABLET = matchMedia("(pointer:coarse)").matches || navigator.maxTouchPoints > 1,
  PRMAX = TABLET ? 1.25 : 1.75;
R.setPixelRatio(Math.min(devicePixelRatio || 1, PRMAX));
R.outputEncoding = T.sRGBEncoding;
R.toneMapping = T.ACESFilmicToneMapping;
R.toneMappingExposure = 1.12;
R.shadowMap.enabled = true;
R.shadowMap.type = TABLET ? T.PCFShadowMap : T.PCFSoftShadowMap;
R.autoClear = false;
const S = new T.Scene(),
  PS = new T.Scene(),
  cam = new T.PerspectiveCamera(70, 1, 0.03, 60),
  pcam = new T.PerspectiveCamera(70, 1, 0.01, 5);
S.background = new T.Color("#9fd3ea").convertSRGBToLinear();
cam.rotation.order = "YXZ";
const C = (h) => new T.Color(h).convertSRGBToLinear();
S.add(new T.HemisphereLight(C("#fff3e2"), C("#a98a80"), 0.72));
const sun = new T.DirectionalLight(C("#ffd9a0"), 2.5);
sun.position.set(-14, 8.0, 3.5);
sun.target.position.set(-1, 0, 0.2);
sun.castShadow = true;
sun.shadow.mapSize.set(TABLET ? 1024 : 2048, TABLET ? 1024 : 2048);
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.02;
Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6, near: 1, far: 30 });
S.add(sun, sun.target);
const kl = new T.PointLight(C("#ffe3bd"), 0.55, 9, 1.4);
kl.position.set(4, 2.2, 0.4);
S.add(kl);
PS.add(new T.HemisphereLight(C("#fff6ea"), C("#8a7480"), 0.85));
const pl = new T.DirectionalLight(C("#ffe0b0"), 1.15);
pl.position.set(-0.6, 1, 0.35);
PS.add(pl);

function tex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new T.CanvasTexture(c);
  t.encoding = T.sRGBEncoding;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 4;
  return t;
}
const M = (c, o = {}) => new T.MeshStandardMaterial({ color: C(c), roughness: 0.8, ...o });
const grain = (g, w, h, n, a) => {
  for (let i = 0; i < n; i++) {
    g.fillStyle = Math.random() < 0.5 ? `rgba(255,255,255,${a})` : `rgba(40,15,30,${a})`;
    g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 3), rnd(1, 3));
  }
};
// naadloze zachte vlekken (tekent rond de randen mee, zodat de texture netjes herhaalt)
const wrap = (w, h, x, y, r, f) => {
  for (const dx of [-w, 0, w])
    for (const dy of [-h, 0, h]) if (x + dx > -r && x + dx < w + r && y + dy > -r && y + dy < h + r) f(x + dx, y + dy);
};
const soft = (g, w, h, n, cols, r0, r1) => {
  for (let i = 0; i < n; i++) {
    const c = cols[i % cols.length],
      r = rnd(r0, r1);
    wrap(w, h, rnd(0, w), rnd(0, h), r, (x, y) => {
      const q = g.createRadialGradient(x, y, 0, x, y, r);
      q.addColorStop(0, c);
      q.addColorStop(1, c.slice(0, 7) + "00");
      g.fillStyle = q;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    });
  }
};
// kleur iets lichter/donkerder maken: tint("#c98a4e", 0.1)
const tint = (c, k) => {
  const q = new T.Color(c);
  q.offsetHSL(rnd(-0.008, 0.008), rnd(-0.04, 0.04), k);
  return "#" + q.getHexString();
};
// houten planken met naden, nerven en knoesten
const woodT = (a, b) =>
  tex(512, 512, (g, w, h) => {
    const n = 8,
      ph = h / n;
    for (let i = 0; i < n; i++) {
      const y0 = i * ph,
        joint = rnd(0.15, 0.85) * w;
      // twee plankdelen met een eigen kleur, gescheiden door een kopse naad
      for (const [x0, x1] of [
        [0, joint],
        [joint, w],
      ]) {
        const base = tint(i % 2 ? a : b, rnd(-0.05, 0.05)),
          q = g.createLinearGradient(0, y0, 0, y0 + ph);
        q.addColorStop(0, tint(base, 0.03));
        q.addColorStop(0.5, base);
        q.addColorStop(1, tint(base, -0.03));
        g.fillStyle = q;
        g.fillRect(x0, y0, x1 - x0, ph);
      }
      // nerven
      for (let j = 0; j < 26; j++) {
        g.strokeStyle = `rgba(${Math.random() < 0.7 ? "80,35,10" : "255,230,190"},${rnd(0.04, 0.16)})`;
        g.lineWidth = rnd(0.5, 1.8);
        const y = y0 + rnd(3, ph - 3),
          s = rnd(-3, 3);
        g.beginPath();
        g.moveTo(0, y);
        g.bezierCurveTo(w * 0.33, y + s, w * 0.66, y - s, w, y);
        g.stroke();
      }
      // knoest
      if (Math.random() < 0.45) {
        const x = rnd(30, w - 30),
          y = y0 + ph / 2 + rnd(-6, 6);
        for (let r = 9; r > 1; r -= 2) {
          g.strokeStyle = `rgba(70,30,8,${0.1 + (9 - r) * 0.04})`;
          g.lineWidth = 1.3;
          g.beginPath();
          g.ellipse(x, y, r * 2.2, r * 0.8, 0, 0, 7);
          g.stroke();
        }
      }
      // naden
      g.fillStyle = "#3d1c0a99";
      g.fillRect(0, y0, w, 2);
      g.fillStyle = "#ffffff18";
      g.fillRect(0, y0 + 2, w, 1);
      g.fillStyle = "#3d1c0a88";
      g.fillRect(joint, y0, 2, ph);
    }
    grain(g, w, h, 2500, 0.035);
  });
// geweven stof: draadjes kris-kras met wat vlekjes
const cloth = (c) => {
  const t = tex(
    256,
    256,
    (g, w, h) => {
      g.fillStyle = c;
      g.fillRect(0, 0, w, h);
      soft(g, w, h, 14, ["#ffffff14", "#00000014"], 20, 50);
      for (let y = 0; y < h; y += 4)
        for (let x = 0; x < w; x += 4) {
          const up = ((x >> 2) + (y >> 2)) % 2;
          g.fillStyle = up ? "#ffffff1c" : "#0000001c";
          g.fillRect(x, y, up ? 4 : 2, up ? 2 : 4);
        }
      grain(g, w, h, 900, 0.05);
    },
    3,
    3,
  );
  return new T.MeshStandardMaterial({ map: t, roughness: 1 });
};

const boxes = [],
  scratch = [],
  solid = (x0, y0, z0, x1, y1, z1) => boxes.push([x0, y0, z0, x1, y1, z1]);
function add(geo, mat, x, y, z, o = {}) {
  const m = new T.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = o.cast !== false;
  m.receiveShadow = true;
  (o.to || S).add(m);
  return m;
}
function rgeo(w, h, d, r) {
  r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
  const s = new T.Shape(),
    a = w / 2 - r,
    b = h / 2 - r,
    k = r * 0.9;
  s.moveTo(-a - 0, -b - k + k);
  s.lineTo(a, -b);
  s.lineTo(a, b);
  s.lineTo(-a, b);
  s.closePath();
  const g = new T.ExtrudeGeometry(s, {
    depth: d - 2 * r,
    bevelEnabled: true,
    bevelSize: r,
    bevelThickness: r,
    bevelSegments: 4,
    curveSegments: 4,
  });
  g.translate(0, 0, -(d - 2 * r) / 2);
  return g;
}
/* blok met botsing: linksonder-coördinaten */
function block(mat, x0, y0, z0, x1, y1, z1, o = {}) {
  const w = x1 - x0,
    h = y1 - y0,
    d = z1 - z0;
  const m = add(
    o.r ? rgeo(w, h, d, o.r) : new T.BoxGeometry(w, h, d),
    mat,
    (x0 + x1) / 2,
    (y0 + y1) / 2,
    (z0 + z1) / 2,
    o,
  );
  if (!o.ghost) solid(x0, y0, z0, x1, y1, z1);
  return m;
}

const CURT = [];
