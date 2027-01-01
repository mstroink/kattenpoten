/* ---------- Spelstand ---------- */
const cat = {
  p: new T.Vector3(-0.9, 0, 0.35),
  v: new T.Vector3(),
  r: 0.13,
  h: 0.33,
  yaw: 1.42,
  pitch: -0.14,
  ground: true,
  eye: SET.ooghoogte,
};
let climb = null,
  climbT = 0,
  slow = false;
const CLIMB = [
  { x: TREE.x, z: TREE.z, r: 0.3, top: TREE.top },
  ...CURT.map((c) => ({ x: -5.92, z: c.z, r: 0.1, top: 2.1, cur: c })),
  { x: XMAS.x, z: XMAS.z, r: 0.2, top: 1.2, xmas: 1 },
];
let on = false,
  done = {},
  t0 = 0,
  ended = false,
  walk = 0,
  sayT = 0,
  nextPaw = 1,
  air = 0,
  still = 0,
  nap = 0,
  lid = 0,
  bowl = "leeg",
  eat = 0,
  now = 0,
  aim = null,
  fed = false;
function say(s, d = 2.6) {
  $("say").textContent = s;
  $("say").classList.add("on");
  sayT = d;
}
/* ---------- Behoeftes, muntjes, baasje, winkel ---------- */
const need = { honger: 1, dorst: 1, energie: 1, plezier: 1 };
const baas = { t: SET.baasje, warn: 0, keys: 0, blink: 0, clean: 0, n: 0, boom: 0, s: "", c: 0 };
let mess = 0,
  drink = 0,
  moan = 8,
  hudT = 0,
  popN = 0,
  popAt = -9;
const MOAN = {
  honger: () => "Mijn buik rammelt. Miauw bij je voerbak!",
  dorst: () => (outNow ? "Dorst… drink uit de vijver." : "Dorst… je waterbak staat naast de voerbak."),
  energie: () => "Gaap… tijd voor een dutje in een mandje.",
  plezier: () => "Saaai! Tijd voor kattenkwaad.",
};
function pop(n) {
  if (now - popAt < 0.6 && Math.sign(n) == Math.sign(popN)) popN += n;
  else popN = n;
  popAt = now;
  const p = $("plus");
  p.textContent = (popN > 0 ? "+" : "") + popN;
  p.classList.toggle("min", popN < 0);
  if (calm || !p.animate) {
    p.style.opacity = 1;
    clearTimeout(pop.t);
    pop.t = setTimeout(() => (p.style.opacity = 0), 900);
  } else bump(p, UPK);
}
let saveT = 0;
const saveNow = () => {
  clearTimeout(saveT);
  saveT = 0;
  store.set("kat-munt", coins);
  store.set("kat-kapot", kapotN);
};
addEventListener("pagehide", saveNow);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) saveNow();
});
const bump = (e, k) => {
    if (calm || !e.animate) return;
    e.animate(k, { duration: k.length > 2 ? 1100 : 300, easing: "ease-out" });
  },
  UPK = [
    { opacity: 0, transform: "translate(-50%,10px)" },
    { opacity: 1, offset: 0.15 },
    { opacity: 0, transform: "translate(-50%,-40px)" },
  ],
  POPK = [{ transform: "scale(1)" }, { transform: "scale(1.2)" }];
function munt(n) {
  coins = Math.max(0, coins + n);
  if (coins >= 500) badge("rijk");
  if (!saveT) saveT = setTimeout(saveNow, 2000);
  $("geldN").textContent = coins;
  bump($("geld"), POPK);
}
/* combo's: streken snel achter elkaar = meer muntjes */
let combo = 0,
  comboT = 0,
  comboMax = 2.5,
  comboBest = +store.get("kat-combo") || 0;
const comboX = () => (combo >= 20 ? 4 : combo >= 10 ? 3 : combo >= 5 ? 2 : 1);
function kwaad(c, f, m, plain) {
  need.plezier = Math.min(1, need.plezier + f);
  mess += m || 0;
  if (c <= 0) return;
  let x = 1;
  if (!plain) {
    combo++;
    if (combo >= 10) badge("combo10");
    if (combo >= 25) badge("combo25");
    comboMax = kruid > 0 ? 4 : 2.5;
    comboT = comboMax;
    x = comboX() * (kruid > 0 ? 2 : 1);
    comboHud();
    if (combo >= 3) SND.combo(combo);
  }
  const g = c * x;
  munt(g);
  SND.coin();
  pop(g);
}
function comboHud() {
  const e = $("combo");
  e.hidden = combo < 3;
  if (combo < 3) return;
  $("comboN").textContent =
    `COMBO ×${combo}` + (comboX() > 1 || kruid > 0 ? `  •  ${comboX() * (kruid > 0 ? 2 : 1)}× muntjes` : "");
  bump($("comboN"), POPK);
}
function comboTick(dt) {
  if (comboT <= 0) return;
  comboT -= dt;
  $("comboB").style.width = Math.max(0, (comboT / comboMax) * 100) + "%";
  if (comboT > 0) return;
  if (combo >= 5) {
    const b = combo * 2;
    munt(b);
    pop(b);
    SND.win();
    let s = `Combo van ${combo}! Bonus +${b}`;
    if (combo > comboBest) {
      comboBest = combo;
      store.set("kat-combo", combo);
      s += "  NIEUW RECORD!";
    }
    say(s, 2.8);
  }
  combo = 0;
  comboHud();
}
/* kattenkruid */
let kruid = 0,
  kruidN = +store.get("kat-kruid") || 0,
  furKeep = null,
  kruidD = 0;
function kruidHud() {
  const b = $("kruidB"),
    s = kruid > 0 ? `🌿 GEK! ${Math.ceil(kruid)}` : `🌿 Kattenkruid ×${kruidN}`;
  b.hidden = kruid <= 0 && kruidN <= 0;
  if (b.textContent != s) b.textContent = s;
  b.classList.toggle("aan", kruid > 0);
}
function useKruid() {
  if (!on || kruid > 0 || kruidN <= 0) return;
  badge("kruid");
  kruidN--;
  store.set("kat-kruid", kruidN);
  kruid = SET.kruidTijd;
  furKeep = fur;
  fur = FURS.find((f) => f.id == "regenboog");
  dress();
  need.plezier = 1;
  say("MRRRAUWWW!!! KATTENKRUID!!!", 2.5);
  SND.meow();
  setTimeout(() => SND.meow(), 250);
  boem("WOEHOE!");
  score("kruid");
  kruidHud();
}
const HEMI = S.children.find((o) => o.isHemisphereLight),
  LITE = [
    [HEMI, "color"],
    [HEMI, "groundColor"],
    [sun, "color"],
    [kl, "color"],
  ].map(([o, k]) => ({ o, k, c: o[k].clone() }));
function kruidStop() {
  if (kruid <= 0 && !furKeep) return;
  kruid = 0;
  if (furKeep) {
    fur = furKeep;
    furKeep = null;
    dress();
  }
  for (const l of LITE) l.o[l.k].copy(l.c);
  kruidHud();
}
function kruidTick(dt) {
  if (kruid <= 0) return;
  if (on) kruid -= dt;
  rbT += dt * 0.6;
  if ((kruidD -= dt) < 0) {
    kruidD = 0.16;
    SND.trip();
    const f = V.set(-Math.sin(cat.yaw), 0, -Math.cos(cat.yaw));
    burst(
      tmp.set(cat.p.x + f.x * 0.5 + rnd(-0.3, 0.3), cat.p.y + rnd(0.1, 0.5), cat.p.z + f.z * 0.5 + rnd(-0.3, 0.3)),
      ["#e4486a", "#ffd23f", "#7ad36b", "#4fa8e0", "#b05ad0"][(Math.random() * 5) | 0],
      3,
    );
  }
  if (!calm) {
    const hu = now * 0.22;
    LITE.forEach((l, i) => l.o[l.k].setHSL((hu + i * 0.27) % 1, 0.85, i == 1 ? 0.35 : 0.6).convertSRGBToLinear());
  }
  if (kruid <= 0) {
    kruidStop();
    say("Pfff… wat was dat nou?", 2.5);
  } else kruidHud();
}
/* laptop */
function typeKeys(s) {
  if (mail.sent > 0) return;
  const K = "jjjkkkfffddsss;;;mmmmrrrrauwwwppp";
  s = s || Array.from({ length: (2 + Math.random() * 3) | 0 }, () => K[(Math.random() * K.length) | 0]).join("");
  mail.text += s;
  SND.type();
  mail.k += s.length;
  if (mail.k >= 12) {
    mail.k = 0;
    kwaad(1, 0.04);
  }
  if (mail.text.length >= 72) {
    if (mail.i == 2) badge("tonijn");
    mail.sent = 2.6;
    SND.win();
    boem("VERSTUURD!");
    kwaad(12, 0.3);
    score("laptop");
    say(MAILS[mail.i].msg, 4);
  }
  drawMail();
}
function laptop(dt, sp) {
  if (outNow) return;
  if (mail.sent > 0) {
    mail.sent -= dt;
    if (mail.sent <= 0) {
      mail.i = (mail.i + 1) % MAILS.length;
      mail.text = "";
      drawMail();
    }
    return;
  }
  const at =
    on && Math.abs(cat.p.x - LAP.x) < 0.19 && Math.abs(cat.p.z - LAP.z) < 0.15 && cat.p.y > 0.42 && cat.p.y < 0.62;
  if (at && (sp > 0.15 || nap > 0) && (mail.d -= dt) < 0) {
    mail.d = nap > 0 ? 0.6 : 0.11;
    typeKeys(nap > 0 ? "z" : null);
  }
}
/* spartelend visje uit de kom springt in je waterbak */
function floppy(dt) {
  for (const f of floppers) {
    f.t += dt;
    if (f.t < 3) {
      f.m.position.set(f.p.x, f.p.y + 0.02 + Math.abs(Math.sin(f.t * 9)) * 0.09, f.p.z);
      f.m.rotation.set(Math.PI / 2, 0, Math.sin(f.t * 17) * 1.2);
    } else if (f.t < 4.4) {
      if (!f.st) {
        f.st = 1;
        f.a = f.m.position.clone();
        say("Het visje springt in je waterbak! Nieuw vriendje.", 2.8);
        SND.splash();
      }
      const k = (f.t - 3) / 1.4;
      f.m.position.set(
        lerp(f.a.x, WATER.x, k),
        lerp(f.a.y, 0.07, k) + Math.sin(k * Math.PI) * 2.2,
        lerp(f.a.z, WATER.z, k),
      );
      f.m.rotation.set(0, now * 8, k * 6);
    } else {
      const a = now * 2 + f.p.x * 3;
      f.m.position.set(WATER.x + Math.cos(a) * 0.06, 0.068, WATER.z + Math.sin(a) * 0.06);
      f.m.rotation.set(0, Math.PI / 2 - a, 0);
      f.m.scale.setScalar(0.35);
    }
  }
}
function knock(t) {
  if (Math.hypot(t.v.x, t.v.z) < 0.6) return;
  for (const q of things)
    if (
      q !== t &&
      q.rest &&
      !q.gone &&
      Math.abs(q.p.y - t.p.y) < 0.12 &&
      Math.hypot(q.p.x - t.p.x, q.p.z - t.p.z) < (q.r + t.r) * 0.95
    )
      kick(q, t.v.x * 0.7 + rnd(-0.2, 0.2), 0.5, t.v.z * 0.7 + rnd(-0.2, 0.2));
}
function wool(t) {
  const w = t.wol;
  if (!t.ground) return;
  const p = V.set(t.p.x, t.p.y, t.p.z);
  if (!w.last) {
    w.last = p.clone();
    return;
  }
  const d = w.last.distanceTo(p);
  if (d > 0.06) {
    threadAdd(w.last, p, w.col, w.paper ? paper : thread);
    w.last.copy(p);
    w.len += d;
    const m = Math.floor(w.len);
    if (m > w.n) {
      w.n = m;
      kwaad(1, 0.05);
      score(w.paper ? "rol" : "wol");
      if (m == 1) say(w.paper ? "Papier overal!" : "Wol overal!", 1.6);
    }
    t.m.scale.setScalar(Math.max(0.55, 1 - w.len * 0.03));
  }
}
/* huis-extra's: gordijnen, dozen, piano, kerstboom */
function houseReset() {
  for (const c of CURT) {
    c.t = -1;
    c.m.forEach((m) => {
      m.position.copy(m.userData.p);
      m.scale.set(1, 1, 1);
      m.rotation.set(0, 0, 0);
    });
    if (!boxes.includes(c.box)) boxes.push(c.box);
  }
  XMAS.fall = -1;
  XMAS.g.quaternion.identity();
  if (!boxes.includes(XMAS.box)) boxes.push(XMAS.box);
  for (const d of DOZEN) d.got = 0;
}
function unbox(b) {
  const i = boxes.indexOf(b);
  if (i >= 0) boxes.splice(i, 1);
}
function extras(dt, sp) {
  const px = cat.p.x,
    pz = cat.p.z,
    py = cat.p.y;
  // gordijnen: klim omhoog en ze scheuren naar beneden
  for (const c of CURT) {
    if (c.t < 0 && climb && climb.cur === c && py > 1.7) {
      c.t = 0;
      unbox(c.box);
      SND.rip();
      boem("SCHEUR!");
      if (!calm) shake = 1;
      kwaad(10, 0.4, 2);
      score("gordijn");
      say("Krrrrrts… daar gaat het gordijn!", 2.5);
    }
    if (c.t >= 0 && c.t < 1) {
      c.t = Math.min(1, c.t + dt * 1.5);
      const k = c.t * c.t;
      c.m.forEach((m, i) => {
        m.position.set(
          lerp(m.userData.p.x, -5.72 + i * 0.03, k),
          lerp(1.4, 0.13, k),
          m.userData.p.z + (i - 1.5) * 0.06 * k,
        );
        m.scale.y = lerp(1, 0.12, k);
        m.rotation.z = k * (i % 2 ? 0.25 : -0.25);
      });
      if (c.t >= 1) {
        SND.thud();
        burst(V.set(-5.8, 0.1, c.z), "#f4c33f", 8);
      }
    }
  }
  // dozen
  if (on && !outNow && py < 0.12)
    for (const d of DOZEN)
      if (!d.got && Math.abs(px - d.x) < d.a && Math.abs(pz - d.z) < d.b) {
        d.got = 1;
        kwaad(d.c, 0.2);
        score("doos");
        say(d.s, 2);
        SND.pat();
      }
  // piano: stappen op de toetsen
  const onKeys = on && py > 0.68 && py < 0.82 && pz > -3.6 && pz < -3.24 && px > PIANO.x0 && px < PIANO.x1,
    w = (PIANO.x1 - PIANO.x0) / PIANO.n,
    ph = Math.floor((walk / Math.PI) * 1.5);
  if (onKeys) {
    if (cat.impact > 1.5) {
      const i = Math.floor((px - PIANO.x0) / w);
      for (const d of [-2, 0, 2, 4]) playKey(i + d, 0.24);
      boem("PLENG!");
    } else if (ph != PIANO.ph && sp > 0.15) {
      const s = ph % 2 ? 1 : -1,
        x = px + Math.cos(cat.yaw) * 0.06 * s - Math.sin(cat.yaw) * 0.1;
      playKey(Math.floor((x - PIANO.x0) / w), 0.18);
    } else if (nap > 0 && (PIANO.pd -= dt) < 0) {
      PIANO.pd = 1.2;
      playKey((Math.random() * PIANO.n) | 0, 0.08);
    }
  }
  PIANO.ph = ph;
  for (const k of PIANO.keys) if (k.userData.t > 0 && (k.userData.t -= dt) <= 0) k.position.y = 0.695;
  // kerstboom: klim erin en hij valt om
  if (XMAS.fall < 0 && climb && climb.xmas && py > 0.8) {
    XMAS.fall = 0;
    XMAS.dir = Math.atan2(XMAS.x + 1.5, XMAS.z - 0.5);
    unbox(XMAS.box);
    const fx = -Math.sin(XMAS.dir),
      fz = -Math.cos(XMAS.dir);
    for (const t of things)
      if (t.k == "bal" && !t.gone && t.rest)
        kick(t, fx * rnd(0.8, 2.2) + rnd(-0.9, 0.9), rnd(0.4, 1.6), fz * rnd(0.8, 2.2) + rnd(-0.9, 0.9));
    SND.jingle();
    boem("TIMBERRR!");
    kwaad(25, 0.5, 3);
    score("kerst");
    say("DE KERSTBOOM!!! Oeps…", 3);
  }
  if (XMAS.fall >= 0 && XMAS.fall < 1) {
    XMAS.fall = Math.min(1, XMAS.fall + dt * 1.2);
    const k = XMAS.fall * XMAS.fall;
    XMAS.g.quaternion.setFromAxisAngle(V.set(-Math.cos(XMAS.dir), 0, Math.sin(XMAS.dir)), k * 1.48);
    if (XMAS.fall >= 1) {
      SND.crash();
      SND.thud();
      boem("KABOEM!");
      if (!calm) shake = 1.2;
    }
  }
  if (!calm && (XMAS.tw -= dt) < 0) {
    XMAS.tw = 0.35;
    for (const l of XMAS.lights) l.visible = Math.random() > 0.25;
  }
}
/* ---------- badges ---------- */
const BADGES = [
  { id: "kapot1", e: "💥", t: "Eerste scherven", d: "Maak iets kapot" },
  { id: "kapot100", e: "🔨", t: "Sloopkat", d: "100 dingen kapot (in totaal)" },
  { id: "combo10", e: "🔥", t: "Combokat", d: "Combo van 10" },
  { id: "combo25", e: "🌋", t: "Combokoning", d: "Combo van 25" },
  { id: "kerst", e: "🎄", t: "Timberrr!", d: "Gooi de kerstboom om" },
  { id: "braaf3", e: "😇", t: "Engeltje", d: "3× braaf als het baasje thuiskomt" },
  { id: "betrapt", e: "🙀", t: "Betrapt!", d: "Word betrapt door het baasje" },
  { id: "rijk", e: "💰", t: "Spaarvarken", d: "500 muntjes in je spaarpot" },
  { id: "kruid", e: "🌿", t: "Helemaal gek", d: "Gebruik kattenkruid" },
  { id: "snoep", e: "🍬", t: "Snoepkat", d: "Eet een kattensnoepje" },
  { id: "tonijn", e: "🐟", t: "Tonijnbaas", d: "Bestel 1000 blikjes tonijn op de laptop" },
  { id: "piano", e: "🎹", t: "Pianokat", d: "Speel 100 noten" },
  { id: "robot", e: "🤖", t: "Robotrijder", d: "Rij 20 seconden mee op de stofzuiger" },
  { id: "rivaal", e: "😾", t: "Baas in huis", d: "Jaag de buurkater 3× weg" },
  { id: "egel", e: "🦔", t: "Nachtbraker", d: "Vind de egel in de nacht" },
  { id: "vogel", e: "🐦", t: "Vogelspotter", d: "Mep een vogeltje" },
  { id: "hoed", e: "🎩", t: "Modekat", d: "Koop een hoedje" },
  { id: "alles", e: "🏆", t: "Kampioen kattenkwaad", d: "Doe alle opdrachten" },
];
const badges = (() => {
  try {
    return JSON.parse(store.get("kat-badges")) || [];
  } catch (e) {
    return [];
  }
})();
let kapotN = +store.get("kat-kapot") || 0,
  braafS = 0,
  rivN = 0,
  badgeQ = [],
  badgeT = 0;
function badge(id) {
  if (badges.includes(id)) return;
  badges.push(id);
  store.set("kat-badges", JSON.stringify(badges));
  badgeQ.push(BADGES.find((b) => b.id == id));
}
function badgeTick(dt) {
  const e = $("badgeT");
  if (badgeT > 0) {
    if ((badgeT -= dt) <= 0) e.classList.remove("on");
    return;
  }
  const b = badgeQ.shift();
  if (!b) return;
  e.textContent = `🏅 Nieuwe badge: ${b.e} ${b.t}`;
  e.classList.add("on");
  badgeT = 3.2;
  SND.win();
}
function badgeBook() {
  $("bdgN").textContent = `${badges.length}/${BADGES.length}`;
  $("badges").innerHTML = BADGES.map((b) => {
    const ok = badges.includes(b.id);
    return `<div class="bdg${ok ? "" : " no"}" title="${b.d}"><b>${ok ? b.e : "❔"}</b>${b.t}<br><small>${b.d}</small></div>`;
  }).join("");
}
/* ---------- kattenkop met hoedje (hud + spiegel) ---------- */
function drawFace(c, mir) {
  const g = c.getContext("2d"),
    s = c.width,
    u = s / 100;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, s, s);
  g.scale(u, u);
  if (mir) {
    const gr = g.createLinearGradient(0, 0, 100, 100);
    gr.addColorStop(0, "#cfeaf5");
    gr.addColorStop(1, "#8fc4dc");
    g.fillStyle = gr;
    g.fillRect(0, 0, 100, 100);
    g.fillStyle = "#ffffff55";
    g.beginPath();
    g.moveTo(8, 0);
    g.lineTo(26, 0);
    g.lineTo(0, 34);
    g.lineTo(0, 14);
    g.fill();
  }
  let base = fur.base;
  if (fur.id == "regenboog") {
    base = g.createLinearGradient(20, 30, 80, 90);
    ["#e4486a", "#ffd23f", "#7ad36b", "#4fa8e0", "#b05ad0"].forEach((c, i) => base.addColorStop(i / 4, c));
  }
  const eig = fur.id == "eigen",
    mz = eig ? EIGEN.buik : { zwart: "#fbf8f4", siamees: "#5a4337", lapjes: "#e58a35" }[fur.id] || "#fff3e6";
  g.fillStyle = base;
  for (const sx of [-1, 1]) {
    g.beginPath();
    g.moveTo(50 + sx * 28, 44);
    g.lineTo(50 + sx * 34, 12);
    g.lineTo(50 + sx * 8, 32);
    g.fill();
  }
  g.fillStyle = "#ff9fb0";
  for (const sx of [-1, 1]) {
    g.beginPath();
    g.moveTo(50 + sx * 26, 38);
    g.lineTo(50 + sx * 30, 19);
    g.lineTo(50 + sx * 14, 32);
    g.fill();
  }
  g.fillStyle = base;
  g.beginPath();
  g.ellipse(50, 58, 32, 29, 0, 0, 7);
  g.fill();
  if (/cyper|rood|tijger/.test(fur.id) || (eig && EIGEN.patroon != "effen" && EIGEN.patroon != "sokjes")) {
    g.fillStyle = eig ? EIGEN.streep : "#00000040";
    for (const x of [42, 50, 58]) {
      g.fillRect(x - 2, 31, 4, 11);
    }
  }
  g.fillStyle = mz;
  g.beginPath();
  g.ellipse(50, 70, 15, 11, 0, 0, 7);
  g.fill();
  const H = HATS.find((x) => x.id == hoed);
  if (H && H.bril) {
    g.fillStyle = "#17131c";
    for (const sx of [-1, 1]) {
      g.beginPath();
      g.ellipse(50 + sx * 12, 55, 10, 7, 0, 0, 7);
      g.fill();
    }
    g.fillRect(44, 53, 12, 3);
    g.fillStyle = "#ffffff66";
    g.fillRect(34, 51, 5, 2);
    g.fillRect(58, 51, 5, 2);
  } else {
    for (const sx of [-1, 1]) {
      g.fillStyle = eig ? EIGEN.ogen : "#8fd14f";
      g.beginPath();
      g.ellipse(50 + sx * 12, 55, 6.5, 7.5, 0, 0, 7);
      g.fill();
      g.fillStyle = "#17131c";
      g.beginPath();
      g.ellipse(50 + sx * 12, 55, 2, 6, 0, 0, 7);
      g.fill();
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(50 + sx * 12 + 2, 52, 1.6, 0, 7);
      g.fill();
    }
  }
  g.fillStyle = "#ff8fa3";
  g.beginPath();
  g.moveTo(46, 64);
  g.lineTo(54, 64);
  g.lineTo(50, 69);
  g.fill();
  g.strokeStyle = "#2b1a36";
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(50, 69);
  g.quadraticCurveTo(47, 74, 43, 72);
  g.moveTo(50, 69);
  g.quadraticCurveTo(53, 74, 57, 72);
  g.stroke();
  g.strokeStyle = "#ffffffcc";
  g.lineWidth = 0.9;
  for (const sx of [-1, 1])
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.moveTo(50 + sx * 14, 68 + i * 2);
      g.lineTo(50 + sx * 40, 62 + i * 6);
      g.stroke();
    }
  if (H && !H.bril) {
    const fs = 60 * (H.s || 0.62);
    g.font = `${fs}px "Apple Color Emoji","Segoe UI Emoji",sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(H.e, H.x || 50, H.y || 20);
  }
}
function drawFaces() {
  drawFace($("face"), 0);
  drawFace(mirC, 1);
  mirT.needsUpdate = true;
}
/* ---------- kattensnoepjes ---------- */
let snoepN = +store.get("kat-snoep") || 0,
  lief = 0;
function snoepHud() {
  const b = $("snoepB"),
    s = `🍬 ×${snoepN}` + (lief > 0 ? `  💖${Math.ceil(lief)}` : "");
  b.hidden = snoepN <= 0 && lief <= 0;
  if (b.textContent != s) b.textContent = s;
}
function useSnoep() {
  if (!on || snoepN <= 0) return;
  snoepN--;
  store.set("kat-snoep", snoepN);
  SND.munch();
  badge("snoep");
  if (outNow && cat.p.z < -6.5 && Math.hypot(cat.p.x - dog.p.x, cat.p.z - dog.p.z) < 4) {
    dog.deep = 30;
    dog.awake = 0;
    dog.alert = 0;
    dog.listen = 0;
    say("Je gooit een snoepje naar de hond. Hij smakt en snurkt diep verder. 💤 (30 sec)", 3.5);
    snoepHud();
    return;
  }
  if ((RIV.st == "komt" || RIV.st == "eet") && cat.p.distanceTo(RIV.p) < 2.2) {
    RIV.friend = 1;
    RIV.st = "gaat";
    kwaad(5, 0.2);
    say("Je deelt een snoepje. Vriendjes! Hij gaat tevreden naar huis.", 3);
    snoepHud();
    return;
  }
  need.honger = Math.min(1, need.honger + 0.35);
  need.plezier = Math.min(1, need.plezier + 0.25);
  lief = 60;
  burst(tmp.set(cat.p.x - Math.sin(cat.yaw) * 0.4, cat.p.y + 0.3, cat.p.z - Math.cos(cat.yaw) * 0.4), "#ff8fb8", 8);
  say("Mmm, een kattensnoepje! 💖 Het baasje kan nu 60 sec niet boos op je worden.", 3);
  snoepHud();
}
/* ---------- robotstofzuiger ---------- */
function robot(dt) {
  const o = ROBO,
    b = o.box;
  b[1] = 99;
  o.t -= dt;
  if (o.t < 0) {
    o.a += rnd(-0.7, 0.7);
    o.t = rnd(1.5, 4);
  }
  o.v.set(-Math.sin(o.a) * 0.35, 0, -Math.cos(o.a) * 0.35);
  const ox = o.p.x,
    oz = o.p.z,
    hit = move(o, dt, 0.02);
  const dc = Math.hypot(cat.p.x - o.p.x, cat.p.z - o.p.z),
    catOn = cat.p.y > 0.05 && cat.p.y < 0.15 && dc < o.r + 0.04;
  if (hit || (!catOn && cat.p.y < 0.05 && dc < o.r + cat.r)) {
    o.p.x = ox;
    o.p.z = oz;
    o.a += Math.PI * rnd(0.6, 1.4);
    o.t = rnd(1, 3);
  }
  b[0] = o.p.x - 0.15;
  b[2] = o.p.z - 0.15;
  b[3] = o.p.x + 0.15;
  b[5] = o.p.z + 0.15;
  b[1] = 0;
  b[4] = 0.09;
  o.g.position.copy(o.p);
  o.g.rotation.y = o.a;
  if (on && catOn && cat.ground && !outNow) {
    cat.p.x += o.p.x - ox;
    cat.p.z += o.p.z - oz;
    const q = o.ride;
    o.ride += dt;
    if (Math.floor(q) != Math.floor(o.ride)) {
      score("robot");
      if (Math.floor(o.ride) % 2 == 0) kwaad(1, 0.08);
    }
    if (o.ride >= 20) badge("robot");
    if (!o.rode) {
      o.rode = 1;
      say("Wiiie! Ik rijd op de robot!", 2);
    }
  }
  let n = 0;
  for (let i = shards.length; i--;) {
    const s = shards[i];
    if (s.still && s.p.y < 0.05 && Math.hypot(s.p.x - o.p.x, s.p.z - o.p.z) < 0.2) {
      S.remove(s.m);
      shards.splice(i, 1);
      n++;
    }
  }
  for (let i = splats.length; i--;) {
    const s = splats[i];
    if (s.position.y < 0.05 && Math.hypot(s.position.x - o.p.x, s.position.z - o.p.z) < 0.22) {
      S.remove(s);
      splats.splice(i, 1);
      n++;
    }
  }
  if (n) {
    mess = Math.max(0, mess - n * 0.1);
    noise(300, 1, 0.15, 0.12, "lowpass");
    if (!o.said) {
      o.said = 1;
      say("De robotstofzuiger ruimt jouw rommel op… handig voor als het baasje komt!", 3);
    }
  }
  for (const t of things)
    if (t.rest && !t.gone && t.p.y < 0.05 && Math.hypot(t.p.x - o.p.x, t.p.z - o.p.z) < o.r + t.r)
      kick(t, o.v.x * 2.5, 0.1, o.v.z * 2.5);
  if (!outNow && dc < 3.5 && (o.hum -= dt) < 0) {
    o.hum = 0.45;
    noise(160, 1, 0.5, 0.05 * (1 - dc / 3.5), "lowpass");
  }
}
/* ---------- buurkater ---------- */
function rivFlee() {
  if (RIV.st != "komt" && RIV.st != "eet") return;
  RIV.st = "vlucht";
  RIV.wp = Math.min(RIV.wp, RWP.length - 2);
  SND.hiss();
  boem("SSSSS!");
  kwaad(10, 0.3);
  score("rivaal");
  if (++rivN >= 3) badge("rivaal");
  say("Weg jij! De buurkater rent ervandoor.", 2.5);
}
function rival(dt, sp) {
  const r = RIV,
    g = r.g;
  let go = 0,
    speed = 0.8;
  if (r.st == "weg") {
    g.visible = false;
    if (on && baas.blink <= 0 && !r.friend && (r.t -= dt) < 0) {
      r.st = "komt";
      r.wp = 0;
      r.p.set(RWP[0][0], 0, RWP[0][1]);
      g.visible = true;
      flap.v += 9;
      SND.flap();
      say("Klepper… het kattenluik! De dikke buurkater komt binnen!", 3);
    }
    return;
  }
  if (r.st == "komt") {
    const w = RWP[r.wp + 1];
    go = 1;
    if (Math.hypot(w[0] - r.p.x, w[1] - r.p.z) < 0.08) {
      r.wp++;
      if (r.wp >= RWP.length - 1) {
        r.st = "eet";
        r.eat = 0;
      }
    }
  } else if (r.st == "eet") {
    r.eat += dt;
    r.yaw = Math.atan2(-(BOWL.x - r.p.x), -(BOWL.z - r.p.z));
    if (bowl == "vol" && (r.k -= dt) < 0) {
      r.k = 0.35;
      if (kibble.length) {
        S.remove(kibble.pop());
        SND.munch();
      }
      if (!kibble.length) {
        bowl = "leeg";
        say("De buurkater heeft al je brokjes opgegeten! 😾", 3);
      }
    }
    if (r.eat > 7) r.st = "gaat";
  } else {
    speed = r.st == "vlucht" ? 2.6 : 0.8;
    go = 1;
    const w = RWP[r.wp];
    if (Math.hypot(w[0] - r.p.x, w[1] - r.p.z) < 0.1) {
      if (r.wp == 0) {
        r.st = "weg";
        r.t = rnd(70, 110);
        flap.v -= 9;
        SND.flap();
        g.visible = false;
        return;
      }
      r.wp--;
    }
  }
  if (go) {
    const w = r.st == "komt" ? RWP[r.wp + 1] : RWP[r.wp],
      dx = w[0] - r.p.x,
      dz = w[1] - r.p.z,
      l = Math.hypot(dx, dz) || 1,
      s = Math.min(l, speed * dt);
    r.p.x += (dx / l) * s;
    r.p.z += (dz / l) * s;
    r.yaw = Math.atan2(-dx, -dz);
  }
  g.position.copy(r.p);
  g.rotation.y = r.yaw;
  r.legs.forEach((l, i) => (l.rotation.x = go ? Math.sin(now * speed * 9 + (i % 3 ? Math.PI : 0)) * 0.6 : 0));
  if (on && (r.st == "komt" || r.st == "eet")) {
    const d = Math.hypot(cat.p.x - r.p.x, cat.p.z - r.p.z);
    if (d < 1.1 && sp > 1.5) rivFlee();
  }
}
/* ---------- dag en nacht ---------- */
const SUNSET = C("#ff8a4c"),
  FOG_DAY = C("#cfe6f0"),
  SUNSET_FOG = C("#f4b89a"),
  FOG_NIGHT = C("#141b33");
let dayT = 0.05,
  nf = 0,
  nightWas = 0;
const MOON = C("#7f9cff");
function dayNight(dt) {
  if (on) dayT += dt / SET.dag;
  const ph = dayT % 1,
    ss = (a, b, x) => {
      const t = clamp((x - a) / (b - a), 0, 1);
      return t * t * (3 - 2 * t);
    };
  nf = ss(0.6, 0.7, ph) * (1 - ss(0.9, 0.98, ph));
  // zonsondergang en zonsopkomst: een roze-oranje gloed rond de overgangen
  const sf = Math.max(Math.exp(-(((ph - 0.63) / 0.035) ** 2)), Math.exp(-(((ph - 0.935) / 0.03) ** 2)));
  const o = outNow;
  sun.intensity = (o ? 1.65 : 2.5) * (1 - 0.82 * nf);
  HEMI.intensity = 0.72 * (1 - 0.5 * nf);
  R.toneMappingExposure = (o ? 0.92 : 1.12) * (1 - 0.18 * nf);
  kl.intensity = 0.55 + nf * 1.1;
  if (kruid <= 0) {
    sun.color.copy(LITE[2].c).lerp(SUNSET, sf * 0.7).lerp(MOON, nf);
    HEMI.color.copy(LITE[0].c).lerp(MOON, nf * 0.7);
  }
  SKY.material.color.setRGB(1 - 0.85 * nf, (1 - 0.8 * nf) * (1 - 0.35 * sf), (1 - 0.55 * nf) * (1 - 0.5 * sf));
  SKY.rotation.y += dt * 0.004; // wolken drijven
  S.fog.color.copy(FOG_DAY).lerp(SUNSET_FOG, sf * 0.6).lerp(FOG_NIGHT, nf);
  starM.opacity = flyM.opacity = nf;
  stars.visible = flies.visible = nf > 0.02;
  if (nf > 0.5 && !nightWas) {
    nightWas = 1;
    EGEL.got = 0;
    say("Het wordt nacht… 🌙 Tijd voor nachtdieren! Kijk bij de lamp en in de tuin.", 3.5);
  }
  if (nf < 0.4 && nightWas) {
    nightWas = 0;
    say("Goedemorgen! ☀️", 2);
  }
  if (flies.visible && o) {
    const a = flies.geometry.attributes.position;
    FLYB.forEach((f, i) =>
      a.setXYZ(
        i,
        f[0] + Math.sin(now * 0.5 + f[3]) * 0.6,
        f[1] + Math.sin(now * 1.3 + f[3] * 2) * 0.15,
        f[2] + Math.cos(now * 0.4 + f[3]) * 0.6,
      ),
    );
    a.needsUpdate = true;
  }
}
function night(dt) {
  const n = nf > 0.5;
  // egel in de tuin
  const e = EGEL;
  e.g.visible = n && !e.gone;
  if (e.g.visible) {
    if (e.curl > 0) {
      e.curl -= dt;
      e.body.scale.set(1.1, 1, 1.1);
    } else {
      e.body.scale.set(1, 0.7, 1.3);
      const dx = e.to.x - e.p.x,
        dz = e.to.z - e.p.z,
        l = Math.hypot(dx, dz);
      if (l < 0.05) {
        e.to.set(rnd(-19, -10), 0, rnd(-7, 6));
        if (Math.hypot(e.to.x - POND.x, e.to.z - POND.z) < 1) e.to.x -= 2;
      } else {
        const s = Math.min(l, dt * 0.22);
        e.p.x += (dx / l) * s;
        e.p.z += (dz / l) * s;
        e.g.rotation.y = Math.atan2(-dx, -dz);
      }
      e.g.position.set(e.p.x, Math.abs(Math.sin(now * 8)) * 0.006, e.p.z);
      if (outNow && Math.random() < dt * 0.3 && Math.hypot(cat.p.x - e.p.x, cat.p.z - e.p.z) < 5)
        noise(900, 2, 0.06, 0.08);
    }
  }
  // motten bij de lamp
  for (const m of MOTH) {
    m.g.visible = n && m.away <= 0 && !outNow;
    if (m.away > 0) {
      m.away -= dt;
      continue;
    }
    if (!m.g.visible) continue;
    const a = now * (2 + m.i * 0.5) + m.a;
    m.p.set(MC.x + Math.cos(a) * 0.22, MC.y + Math.sin(now * 3 + m.i) * 0.12, MC.z + Math.sin(a * 1.3) * 0.22);
    m.g.position.copy(m.p);
    m.g.rotation.y = -a;
    const f = Math.sin(now * 40 + m.i) * 0.9;
    m.g.children[0].rotation.z = f;
    m.g.children[1].rotation.z = -f;
  }
}
function liefTick(dt) {
  if (lief > 0 && on) {
    lief -= dt;
    if (lief <= 0) {
      lief = 0;
      say("💖 Je lief-kracht is op.", 2);
    }
  }
  snoepHud();
}
/* huis-extra's zie hieronder */
function kick(t, vx, vy, vz) {
  if (t.shelf && !t.out) {
    vx = -rnd(1.1, 1.9);
    vy = rnd(0.2, 0.8);
    vz = vz * 0.4 + rnd(-0.3, 0.3);
  }
  t.v.set(vx, vy, vz);
  t.spin = rnd(5, 9);
  t.axis = Math.atan2(-vx, -vz);
  t.rest = false;
}
function fillBowl(h) {
  for (const m of kibble) S.remove(m);
  kibble = [];
  bowl = "vol";
  for (let i = 0; i < 26; i++) {
    const m = new T.Mesh(new T.SphereGeometry(0.014, 8, 6), M(i % 2 ? "#8a5528" : "#b0703a"));
    m.scale.y = 0.6;
    m.castShadow = true;
    const a = rnd(0, 6.3),
      r = rnd(0, 0.085);
    m.position.set(BOWL.x + Math.cos(a) * r, h + i * 0.05, BOWL.z + Math.sin(a) * r);
    m.userData.y = 0.035 + (i / 26) * 0.035;
    S.add(m);
    kibble.push(m);
  }
}
function napSpot() {
  for (const s of SPOTS)
    if (Math.hypot(cat.p.x - s.x, cat.p.z - s.z) < s.r && cat.p.y > s.y - 0.06 && cat.p.y < s.y + 0.22) return s;
  return null;
}
function needsHud(dt) {
  if ((hudT -= dt) > 0) return;
  hudT = 0.2;
  for (const n in need) {
    const e = $("n-" + n),
      v = need[n];
    e.querySelector("i").style.width = v * 100 + "%";
    e.classList.toggle("low", v < 0.35 && v > 0.001);
    e.classList.toggle("leeg", v <= 0.001);
  }
}
function needs(dt, sp) {
  const k = nap > 0 ? 0.4 : 1,
    run = sp > 2 ? 1.4 : 1;
  need.honger -= (dt / SET.honger) * (has("buik") ? 0.6 : 1) * k;
  need.dorst -= (dt / SET.dorst) * k * run;
  need.plezier -= (dt / SET.plezier) * (nap > 0 ? 0.3 : 1);
  if (nap <= 0) need.energie -= (dt / SET.slaap) * run;
  for (const n in need) need[n] = clamp(need[n], 0, 1);
  if ((moan -= dt) < 0 && sayT <= 0) {
    const w = Object.keys(need).sort((a, b) => need[a] - need[b])[0];
    if (need[w] < 0.2) {
      moan = 14;
      say(MOAN[w](), 3);
      if (w != "plezier") SND.meow();
    } else moan = 3;
  }
}
function baasje(dt) {
  baas.t -= dt;
  const b = $("komt");
  if (baas.t < 15 && !baas.warn) {
    baas.warn = 1;
    SND.car();
    say("Een auto! Het baasje komt thuis. Snel, lig braaf in een mandje!", 4);
  }
  if (baas.t < 5 && !baas.keys) {
    baas.keys = 1;
    SND.keys();
  }
  b.hidden = !baas.warn;
  if (baas.warn) {
    const s = "Baasje thuis over " + Math.max(0, Math.ceil(baas.t));
    if (b.textContent != s) b.textContent = s;
  }
  if (baas.t <= 0) judge();
}
function judge() {
  baas.n++;
  SND.door();
  $("komt").hidden = true;
  const braaf = !!napSpot() && still > 0.3,
    m = Math.round(mess);
  let s,
    c = 0;
  if (outNow)
    s = m
      ? 'Baasje: "Poes? Wat een rommel… waar zit dat beest?" Jij zat lekker buiten.'
      : 'Baasje: "Poes? Ben je buiten? Ik vul je bakje vast."';
  else if (braaf) {
    if (++braafS >= 3) badge("braaf3");
    c = Math.min(60, 4 + m * 2) + (hoed ? 5 : 0);
    need.honger = Math.min(1, need.honger + 0.25);
    need.plezier = Math.min(1, need.plezier + 0.15);
    s =
      (m
        ? 'Baasje: "Wat een puinhoop! Dat kan mijn lieve poes niet geweest zijn." Aai en een snoepje!'
        : 'Baasje: "Braaf poesje!" Aai en een snoepje.') + (hoed ? ' "En wat een mooi hoedje!"' : "");
    SND.love();
  } else if (m && lief > 0) {
    braafS = 0;
    s = 'Baasje: "Foei! Heb jij… ach, met die lieve snoepoogjes kan ik niet boos blijven." 💖';
    SND.love();
  } else if (m) {
    braafS = 0;
    badge("betrapt");
    c = -Math.min(coins, 40, 4 + m * 2);
    s = 'BETRAPT! Baasje: "Foei! Heb jij dat gedaan?!"';
    SND.foei();
  } else {
    c = 3;
    s = 'Baasje: "Hé poes, nog niks kapot? Knap hoor."';
    SND.love();
  }
  baas.s = s;
  baas.c = c;
  baas.blink = 1.8;
  baas.clean = 0;
}
function cleanup() {
  spawn();
  houseReset();
  RIV.friend = 0;
  fillBowl(0.04);
  for (const h of holes) S.remove(h);
  holes = [];
  if (pit) S.remove(pit.m);
  pit = null;
  wc = 0;
  FL.forEach((f, i) => {
    f.b = f.to = 0;
    f.down = 0;
    setFlower(f, i);
  });
  flUp();
  if (bone == 2) {
    bone = 0;
    boneW.visible = true;
  }
  mail.text = "";
  mail.sent = 0;
  drawMail();
  mess = 0;
  baas.boom = 0;
  baas.t = SET.baasje + rnd(-25, 25);
  baas.warn = baas.keys = 0;
}
function baasTick(dt) {
  if (baas.blink <= 0) return;
  baas.blink -= dt;
  if (baas.blink < 1 && !baas.clean) {
    baas.clean = 1;
    cleanup();
  }
  if (baas.blink <= 0) {
    say(baas.s + (baas.n == 1 ? " Alles is weer opgeruimd: tijd voor nieuw kattenkwaad!" : ""), 5.5);
    if (baas.c > 0) kwaad(baas.c, 0, 0, 1);
    else if (baas.c < 0) {
      munt(baas.c);
      pop(baas.c);
    }
  }
}
/* winkel */
let shopFrom = "start";
function wares() {
  const stk = (id) => (id == "kruid" ? kruidN : snoepN),
    L = [
      { wh: "Snoep en kruid" },
      ...SHOP.filter((s) => s.stack).map((s) => ({ ...s, own: false, uit: s.uit + ` Je hebt er ${stk(s.id)}.` })),
      { wh: "Upgrades" },
      ...SHOP.filter((s) => !s.stack).map((s) => ({ ...s, own: has(s.id) })),
      { wh: "Hoedjes" },
      ...HATS.map((x) => ({
        id: x.id,
        naam: x.naam,
        uit: "Zie je in de toverspiegel en rechtsboven. Het baasje vindt hem prachtig.",
        prijs: x.prijs,
        e: x.e,
        hat: 1,
        own: has(x.id),
      })),
      { wh: "Vachten" },
      ...FURS.filter((f) => f.prijs).map((f) => ({
        id: "v-" + f.id,
        naam: f.naam,
        uit: "Nieuwe kleur voor je pootjes.",
        prijs: f.prijs,
        dot: f.dot,
        fur: f,
        own: has("v-" + f.id),
      })),
    ];
  $("shopN").textContent = coins;
  badgeBook();
  $("wares").innerHTML = L.map((w) =>
    w.wh
      ? `<div class="wh">${w.wh}</div>`
      : `<button class="ware" data-id="${w.id}"${!w.own && coins < w.prijs ? " disabled" : ""}${(w.fur && w.own && fur === w.fur) || (w.hat && hoed == w.id) ? ' aria-pressed="true"' : ""}>${w.dot ? `<i class="d" style="background:${w.dot}"></i>` : w.e ? `<i class="d e">${w.e}</i>` : ""}<span><b>${w.naam}</b><small>${w.uit}</small></span><em>${w.own ? (w.fur ? (fur === w.fur ? "Aan" : "Kies") : w.hat ? (hoed == w.id ? "Op" : "Zet op") : "Gekocht") : `<i class="coin"></i> ${w.prijs}`}</em></button>`,
  ).join("");
  return L;
}
$("wares").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b || b.disabled) return;
  wake();
  const w = wares().find((w) => w.id == b.dataset.id);
  if (!w) return;
  if (w.stack) {
    if (coins < w.prijs) return;
    munt(-w.prijs);
    if (w.id == "kruid") {
      kruidN++;
      store.set("kat-kruid", kruidN);
      kruidHud();
    } else {
      snoepN++;
      store.set("kat-snoep", snoepN);
      snoepHud();
    }
    saveNow();
    SND.win();
    wares();
    return;
  }
  if (!w.own) {
    if (coins < w.prijs) return;
    munt(-w.prijs);
    owned.push(w.id);
    store.set("kat-spul", JSON.stringify(owned));
    saveNow();
    SND.win();
    if (w.id == "mand") placeMand();
    if (w.hat) {
      badge("hoed");
      hoed = "";
    }
  }
  if (w.fur) {
    if (kruid > 0) furKeep = w.fur;
    else fur = w.fur;
    store.set("kat-vacht", w.fur.id);
  }
  if (w.hat) {
    hoed = hoed == w.id ? "" : w.id;
    store.set("kat-hoed", hoed);
    drawFaces();
  }
  wares();
  furBtns();
};
function openShop() {
  shopFrom = on ? "hud" : "start";
  on = false;
  document.exitPointerLock && document.exitPointerLock();
  $("start").hidden = true;
  hud.hidden = true;
  $("shop").hidden = false;
  wares();
  $("shopX").focus();
}
function closeShop() {
  $("shop").hidden = true;
  if (shopFrom == "hud") begin();
  else {
    $("start").hidden = false;
    furBtns();
  }
}
function todo() {
  const uit = !!outNow,
    ok = (j) => (done[j.id] || 0) >= j.n,
    L = JOBS.filter((j) => !!j.uit == uit),
    K = L.filter(ok);
  $("todo").innerHTML =
    L.filter((j) => !ok(j))
      .map((j) => {
        const n = done[j.id] || 0;
        return `<li><span>${j.t}</span><b>${n + "/" + j.n}</b></li>`;
      })
      .join("") +
    (K.length
      ? `<li style="opacity:.6"><span>${K.length} opdracht${K.length > 1 ? "en" : ""} klaar</span><b>✓</b></li>`
      : "") +
    `<li class="tip">${uit ? "Naar binnen: kattenluik in de rode deur<br>Naar de hond: gat onder het gele bordje" : "Naar de tuin: kattenluik in de rode deur"}</li>`;
  $("tog").textContent = `${uit ? "Buiten" : "Binnen"} ${K.length}/${L.length}`;
}
function score(id, msg) {
  const j = JOBS.find((j) => j.id == id),
    n = done[id] || 0;
  if (n >= j.n) return;
  done[id] = n + 1;
  todo();
  if (n + 1 >= j.n) {
    SND.win();
    kwaad(10, 0.1);
    const K = JOBS.filter((q) => !!q.uit == !!j.uit);
    say(
      !j.uit && K.every((q) => (done[q.id] || 0) >= q.n) && !JOBS.every((q) => (done[q.id] || 0) >= q.n)
        ? "Binnen klaar! Op naar de tuin, door het luik."
        : j.t + ": gelukt!",
      3,
    );
  } else {
    SND.ding();
    if (msg) say(msg);
  }
  if (JOBS.every((j) => (done[j.id] || 0) >= j.n)) badge("alles");
  if (!ended && JOBS.every((j) => (done[j.id] || 0) >= j.n)) {
    ended = true;
    const s = Math.round(now - t0);
    setTimeout(() => {
      on = false;
      document.exitPointerLock && document.exitPointerLock();
      $("endT").textContent =
        `Alle ${JOBS.length} opdrachten gelukt in ${s >= 60 ? Math.floor(s / 60) + " min en " : ""}${s % 60} seconden. Het huis en de tuin zijn een puinhoop en jij hebt nergens spijt van. In je spaarpot zitten ${coins} muntjes. Speel verder: het baasje komt nog vaak thuis en in de winkel ligt nog genoeg.`;
      $("end").hidden = false;
      $("hud").hidden = true;
    }, 2400);
  }
}
function reset() {
  hang = null;
  done = {};
  ended = false;
  bowl = "leeg";
  eat = 0;
  nap = 0;
  still = 0;
  cat.p.set(-0.9, 0, 0.35);
  cat.v.set(0, 0, 0);
  cat.yaw = 1.42;
  cat.pitch = -0.14;
  t0 = now;
  mouse.hide = 0;
  mouse.p.set(-0.4, 0, 1.6);
  spawn();
  gardenReset();
  houseReset();
  Object.assign(RIV, { st: "weg", t: 60, friend: 0 });
  RIV.g.visible = false;
  lief = 0;
  braafS = 0;
  dayT = 0.05;
  cat.stun = 0;
  sneak(false);
  for (const n in need) need[n] = 1;
  Object.assign(baas, { t: SET.baasje, warn: 0, keys: 0, blink: 0, clean: 0, n: 0, boom: 0 });
  mess = 0;
  drink = 0;
  moan = 8;
  kruidStop();
  combo = 0;
  comboT = 0;
  comboHud();
  mail.text = "";
  mail.sent = 0;
  drawMail();
  kruidHud();
  $("komt").hidden = true;
  $("geldN").textContent = coins;
  todo();
}
const PRET = [
  "Oeps.",
  "Dat stond in de weg.",
  "Zwaartekracht getest.",
  "Niemand heeft het gezien.",
  "Die was toch lelijk.",
  "Nog eentje dan.",
  "Kunst.",
];
