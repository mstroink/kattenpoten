/* ---------- Speeltuin: speeltjes bij de krabpaal, hanglamp, schommel, tuinsproeier ---------- */
// Hangen en schommelen: `hang` is null of {o: LAMP | SWING}. Zolang je hangt, zet hangTick()
// de kat zelf neer (de gewone move() wordt overgeslagen). Springen = loslaten.

JOBS.push(
  { id: "speel", t: "Speel met de speeltjes bij de krabpaal", n: 10 },
  { id: "lamp", t: "Slinger aan de hanglamp boven de eettafel", n: 6 },
  { id: "schommel", t: "Schommel hoog in de tuin", n: 6, uit: 1 },
  { id: "nat", t: "Ren door de tuinsproeier", n: 3, uit: 1 },
);
BADGES.push(
  { id: "aap", e: "🐒", t: "Slingeraap", d: "Zwaai 20× aan de hanglamp" },
  { id: "vlieg", e: "🚀", t: "Vliegende kat", d: "Spring van de schommel en vlieg ver door de lucht" },
  { id: "nat", e: "💦", t: "Natte kat", d: "Word nat van de tuinsproeier" },
);

/* speeltjes die over de vloer rollen (gewone things met toy:1) */
KIND.speelbal = (c) => {
  const g = new T.Group(),
    b = new T.Mesh(new T.IcosahedronGeometry(0.032, 1), M(c, { roughness: 0.5, flatShading: true }));
  b.position.y = 0.032;
  g.add(b);
  return { g, r: 0.035, h: 0.064, toy: 1 };
};
KIND.speelmuis = (c) => {
  const g = new T.Group(),
    m = M(c, { roughness: 1 }),
    b = new T.Mesh(new T.SphereGeometry(1, 12, 8), m);
  b.scale.set(0.028, 0.024, 0.045);
  b.position.y = 0.024;
  g.add(b);
  for (const s of [-1, 1]) {
    const e = new T.Mesh(new T.CircleGeometry(0.013, 10), M("#ff9fb0", { side: T.DoubleSide }));
    e.position.set(s * 0.015, 0.042, -0.025);
    g.add(e);
  }
  const t = new T.Mesh(new T.CylinderGeometry(0.003, 0.003, 0.09, 5), M("#ff9fb0"));
  t.rotation.x = Math.PI / 2 - 0.2;
  t.position.set(0, 0.012, 0.085);
  g.add(t);
  return { g, r: 0.045, h: 0.048, toy: 1 };
};
PLACE.push(
  ["speelbal", "#e4486a", -4.4, 0, 2.5],
  ["speelbal", "#4fa8e0", -4.5, 0, 3.65],
  ["speelbal", "#ffd23f", -5.45, 0.07, 3.35],
  ["speelmuis", "#9a9aa4", -4.3, 0, 3.1],
);
function toyHit(t) {
  tone(rnd(2400, 3200), rnd(2200, 3000), 0.1, 0.05, "triangle");
  tone(rnd(2600, 3400), rnd(2400, 3200), 0.1, 0.04, "triangle", 0.06);
  kwaad(1, 0.08);
  score("speel", "Rollen maar!");
}

/* slingerding: kleine 2D-slinger (hoeken ax/az), gedeeld door pompom, lamp */
function pend(px, py, pz, L) {
  const g = new T.Group();
  g.position.set(px, py, pz);
  g.rotation.order = "ZXY";
  S.add(g);
  return { g, piv: new T.Vector3(px, py, pz), L, ax: 0, az: 0, wx: 0, wz: 0, bob: new T.Vector3(px, py - L, pz) };
}
function pendStep(o, dt, damp, gx = 0, gz = 0) {
  const k = SET.zwaartekracht / o.L;
  o.wx += (-k * Math.sin(o.ax) - damp * o.wx + gx) * dt;
  o.wz += (-k * Math.sin(o.az) - damp * o.wz + gz) * dt;
  o.ax = clamp(o.ax + o.wx * dt, -1.1, 1.1);
  o.az = clamp(o.az + o.wz * dt, -1.1, 1.1);
  if (Math.abs(o.ax) == 1.1) o.wx *= -0.3;
  if (Math.abs(o.az) == 1.1) o.wz *= -0.3;
  o.g.rotation.z = o.ax;
  o.g.rotation.x = -o.az;
  o.bob.set(
    o.piv.x + o.L * Math.sin(o.ax),
    o.piv.y - o.L * Math.cos(o.ax) * Math.cos(o.az),
    o.piv.z + o.L * Math.sin(o.az),
  );
}

/* pompommetje aan een elastiekje onder de middelste plank van de krabpaal */
const POMP = pend(-4.82, 1.0, 3.5, 0.34);
{
  const s = new T.Mesh(new T.CylinderGeometry(0.004, 0.004, 0.3, 5), M("#fff1df"));
  s.position.y = -0.15;
  POMP.g.add(s);
  const b = new T.Mesh(new T.IcosahedronGeometry(0.045, 1), M("#ff6fae", { roughness: 1, flatShading: true }));
  b.position.y = -0.34;
  POMP.g.add(b);
  const k = new T.Mesh(new T.SphereGeometry(0.014, 10, 8), M("#f4c33f", { metalness: 0.7, roughness: 0.3 }));
  k.position.y = -0.395;
  POMP.g.add(k);
}
/* springveer met een balletje, op de onderste plank */
const VEER = { g: new T.Group(), ax: 0, az: 0, wx: 0, wz: 0, p: new T.Vector3(-5.55, 0.33, 2.95) };
{
  const g = VEER.g;
  g.position.set(-5.55, 0.07, 2.95);
  g.rotation.order = "ZXY";
  add(new T.CylinderGeometry(0.06, 0.07, 0.025, 20), M("#4f95ad"), -5.55, 0.082, 2.95, { cast: false });
  const pts = [];
  for (let i = 0; i <= 80; i++) {
    const a = i * 0.55;
    pts.push(new T.Vector3(Math.cos(a) * 0.022, 0.02 + i * 0.0026, Math.sin(a) * 0.022));
  }
  g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 160, 0.004, 5), M("#cfd6dc", { metalness: 0.8, roughness: 0.25 })));
  const b = new T.Mesh(new T.SphereGeometry(0.04, 14, 10), M("#7ad36b", { roughness: 0.4 }));
  b.position.y = 0.26;
  g.add(b);
  const f = new T.Mesh(new T.ConeGeometry(0.012, 0.09, 6), M("#ffd23f"));
  f.position.y = 0.33;
  g.add(f);
  S.add(g);
}

/* hanglamp boven de eettafel */
const LAMP = pend(4.1, 2.6, 0.75, 1.0);
{
  const c = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, 0.76, 6), M("#2b1a36"));
  c.position.y = -0.38;
  LAMP.g.add(c);
  const kap = new T.Mesh(
    new T.CylinderGeometry(0.06, 0.24, 0.26, 28, 1, true),
    M("#f4c33f", { side: T.DoubleSide, roughness: 0.5 }),
  );
  kap.position.y = -0.87;
  kap.castShadow = !TABLET;
  LAMP.g.add(kap);
  const top = new T.Mesh(new T.CylinderGeometry(0.03, 0.06, 0.04, 16), M("#2b1a36"));
  top.position.y = -0.74;
  LAMP.g.add(top);
  const bulb = new T.Mesh(new T.SphereGeometry(0.05, 14, 10), new T.MeshBasicMaterial({ color: C("#fff3c4"), toneMapped: false }));
  bulb.position.y = -0.88;
  LAMP.g.add(bulb);
  add(new T.CylinderGeometry(0.07, 0.07, 0.02, 20), M("#2b1a36"), 4.1, 2.59, 0.75, { cast: false });
  LAMP.hang = 0.48; // zo ver hangen je achterpootjes onder de lamprand
  LAMP.pass = 0;
  LAMP.n = 0;
  pendStep(LAMP, 0, 0);
}

/* schommel in de tuin */
const SWING = { piv: new T.Vector3(-16, 2.05, -1), L: 1.6, th: 0, w: 0, g: new T.Group(), seat: new T.Vector3(), pass: 0, hang: -0.03 };
{
  const wood = M("#a0683e", { roughness: 0.9 }),
    red = M("#e4684f", { roughness: 0.7 }),
    { x, y, z } = SWING.piv;
  // twee A-poten en een balk
  for (const s of [-1, 1])
    for (const d of [-1, 1]) {
      const l = add(new T.CylinderGeometry(0.045, 0.05, 2.2, 10), wood, x + d * 0.42, 1.03, z + s * 0.78);
      l.rotation.z = d * 0.4;
      solid(x + d * 0.84 - 0.06, 0, z + s * 0.78 - 0.06, x + d * 0.84 + 0.06, 0.5, z + s * 0.78 + 0.06);
    }
  const bar = add(new T.CylinderGeometry(0.055, 0.055, 1.75, 12), red, x, y + 0.02, z);
  bar.rotation.x = Math.PI / 2;
  const g = SWING.g;
  g.position.copy(SWING.piv);
  for (const s of [-1, 1]) {
    const r = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, SWING.L, 5), M("#e9d8bf"));
    r.position.set(0, -SWING.L / 2, s * 0.22);
    g.add(r);
  }
  const seat = new T.Mesh(new T.BoxGeometry(0.24, 0.04, 0.52), red);
  seat.position.y = -SWING.L;
  seat.castShadow = true;
  g.add(seat);
  S.add(g);
}

/* tuinsproeier */
const SPRAY = { x: -14.3, z: 3.0, on: 0, t: 30, a: 0, said: 0, tick: 0, N: 170, i: 0 };
{
  add(new T.CylinderGeometry(0.1, 0.12, 0.03, 16), M("#3f8a50"), SPRAY.x, 0.015, SPRAY.z, { cast: false });
  add(new T.CylinderGeometry(0.02, 0.025, 0.14, 10), M("#f4c33f"), SPRAY.x, 0.1, SPRAY.z);
  const h = new T.Group();
  h.position.set(SPRAY.x, 0.18, SPRAY.z);
  const arm = new T.Mesh(new T.CylinderGeometry(0.01, 0.01, 0.16, 6), M("#cfd6dc", { metalness: 0.6 }));
  arm.rotation.z = Math.PI / 2;
  arm.position.x = 0.06;
  h.add(arm);
  S.add(h);
  SPRAY.head = h;
  const pos = new Float32Array(SPRAY.N * 3).fill(-10);
  SPRAY.geo = new T.BufferGeometry().setAttribute("position", new T.BufferAttribute(pos, 3));
  SPRAY.pts = new T.Points(
    SPRAY.geo,
    new T.PointsMaterial({ color: C("#cfeeff"), size: 0.06, transparent: true, opacity: 0.85, depthWrite: false }),
  );
  SPRAY.pts.frustumCulled = false;
  S.add(SPRAY.pts);
  SPRAY.v = new Float32Array(SPRAY.N * 3);
  SPRAY.life = new Float32Array(SPRAY.N);
}

let hang = null,
  hangCool = 0,
  flyT = -1,
  flyFrom = null,
  flyXZ = [0, 0],
  wet = 0,
  wetSaid = 0;

/* wordt vanuit tick() aangeroepen in plaats van move(); true = de kat hangt */
function hangTick(dt, mx, mz) {
  if (hangCool > 0) hangCool -= dt;
  const sn = Math.sin(cat.yaw),
    cs = Math.cos(cat.yaw),
    ix = mx * cs + mz * sn,
    iz = -mx * sn + mz * cs,
    l = Math.hypot(mx, mz);
  // lamp: met lopen duw je mee in de richting waarin hij al zwaait (net als schommelen)
  let gx = 0,
    gz = 0;
  if (hang && hang.o == LAMP && l > 0.3) {
    const il = Math.hypot(ix, iz) || 1,
      dx = ix / il,
      dz = iz / il,
      vd = LAMP.wx * dx + LAMP.wz * dz,
      f = 3.4 * Math.min(1, l) * Math.sign(vd || 1);
    gx = dx * f;
    gz = dz * f;
  }
  pendStep(LAMP, dt, hang && hang.o == LAMP ? 0.06 : 0.5, gx, gz);
  pendStep(POMP, dt, 0.9);
  // springveer
  VEER.wx += (-70 * VEER.ax - 3 * VEER.wx) * dt;
  VEER.wz += (-70 * VEER.az - 3 * VEER.wz) * dt;
  VEER.ax += VEER.wx * dt;
  VEER.az += VEER.wz * dt;
  VEER.g.rotation.z = VEER.ax;
  VEER.g.rotation.x = -VEER.az;
  // schommel
  const S_ = SWING,
    onSwing = hang && hang.o == S_;
  let acc = -(SET.zwaartekracht / S_.L) * Math.sin(S_.th) - (onSwing ? 0.08 : 0.6) * S_.w;
  if (onSwing && l > 0.3) acc += 2.4 * Math.sign(S_.w || 1) * Math.min(1, l);
  S_.w += acc * dt;
  S_.th = clamp(S_.th + S_.w * dt, -1.35, 1.35);
  if (Math.abs(S_.th) == 1.35) S_.w *= -0.2;
  S_.g.rotation.z = S_.th;
  S_.seat.set(S_.piv.x + S_.L * Math.sin(S_.th), S_.piv.y - S_.L * Math.cos(S_.th) + 0.02, S_.piv.z);
  // vliegen na de schommel
  if (flyT >= 0) {
    if (cat.ground) {
      const far = Math.hypot(cat.p.x - flyXZ[0], cat.p.z - flyXZ[1]);
      if (far > 2 && flyFrom == SWING) {
        boem("VLIEGENDE KAT!");
        kwaad(8, 0.3);
        badge("vlieg");
        say(`Wat een sprong! ${far.toFixed(1).replace(".", ",")} meter ver gevlogen! 🚀`, 2.5);
      }
      flyT = -1;
    } else flyT += dt;
  }
  if (!on) return !!hang;
  // vastgrijpen
  if (!hang && hangCool <= 0 && !cat.ground) {
    const lb = LAMP.bob;
    if (!outNow && Math.hypot(cat.p.x - lb.x, cat.p.z - lb.z) < 0.34 && cat.p.y + 0.38 > lb.y && cat.p.y < lb.y) {
      hang = { o: LAMP };
      LAMP.wx += cat.v.x * 0.5;
      LAMP.wz += cat.v.z * 0.5;
      SND.pat();
      boem("HUPSAKEE!");
      if (!LAMP.said) {
        LAMP.said = 1;
        say("Ik hang aan de lamp! Lopen = zwaaien, springen = loslaten.", 3.5);
      }
    } else if (
      outNow &&
      cat.v.y <= 0 &&
      Math.abs(cat.p.x - S_.seat.x) < 0.2 &&
      Math.abs(cat.p.z - S_.seat.z) < 0.28 &&
      cat.p.y > S_.seat.y - 0.08 &&
      cat.p.y < S_.seat.y + 0.3
    ) {
      hang = { o: S_ };
      SND.pat();
      if (!S_.said) {
        S_.said = 1;
        say("Op de schommel! Houd lopen ingedrukt om hoger te gaan, springen = eraf vliegen!", 3.5);
      }
    }
  }
  if (!hang) return false;
  const o = hang.o;
  climb = null;
  if (o == LAMP) {
    cat.p.set(LAMP.bob.x, LAMP.bob.y - LAMP.hang, LAMP.bob.z);
    cat.ground = false;
    // elke keer dat je hard door het midden zwiept
    const sp = Math.hypot(LAMP.wx, LAMP.wz),
      side = Math.sign(LAMP.ax * LAMP.wx + LAMP.az * LAMP.wz);
    if (sp > 1.3 && side != LAMP.pass && side > 0) {
      LAMP.n++;
      kwaad(2, 0.1);
      score("lamp", "Wiiieee!");
      if (LAMP.n % 4 == 0) boem(["WIIIEE!", "TARZAN!", "SLINGER!"][LAMP.n % 3]);
      if (LAMP.n >= 20) badge("aap");
      noise(700, 1, 0.2, 0.08);
    }
    LAMP.pass = side;
  } else {
    cat.p.set(S_.seat.x, S_.seat.y + S_.hang + 0.03, S_.seat.z);
    cat.ground = true;
    const side = Math.sign(S_.th);
    if (Math.abs(S_.w) > 1.6 && side != S_.pass && side != 0) {
      kwaad(2, 0.12);
      score("schommel", "Hoger! Hoger!");
      if (Math.abs(S_.th) > 0.9) boem("HOGER!");
      noise(400, 1, 0.25, 0.06);
    }
    S_.pass = side;
  }
  cat.v.set(0, 0, 0);
  air = 0;
  return true;
}
/* springen terwijl je hangt = loslaten met de vaart van de lamp of schommel */
function hangLetGo() {
  const o = hang.o;
  hang = null;
  hangCool = 0.5;
  if (o == LAMP) {
    cat.v.set(LAMP.L * Math.cos(LAMP.ax) * LAMP.wx, 1.2, LAMP.L * Math.cos(LAMP.az) * LAMP.wz);
  } else {
    const vt = SWING.L * SWING.w;
    cat.v.set(Math.cos(SWING.th) * vt, Math.sin(SWING.th) * vt + 3, 0);
  }
  flyT = 0; // tot de landing houd je je vaart (zie tick)
  flyXZ = [cat.p.x, cat.p.z];
  flyFrom = o;
  cat.ground = false;
  air = 1;
  noise(500, 1, 0.1, 0.15);
}

/* tuinsproeier: gaat af en toe aan en draait rond */
function sprinkler(dt) {
  const s = SPRAY,
    P = s.geo.attributes.position.array,
    V = s.v;
  s.t -= dt;
  if (!s.on && s.t < 0) {
    s.on = 1;
    s.t = rnd(12, 16);
    if (outNow && on) say(s.said++ ? "Tssst… daar gaat de sproeier weer!" : "Tssst… de tuinsproeier gaat aan! 💦", 2.5);
  } else if (s.on && s.t < 0) {
    s.on = 0;
    s.t = rnd(25, 45);
  }
  let hit = false;
  if (s.on) {
    s.a += dt * 1.5;
    s.head.rotation.y = -s.a;
    // ratel-geluidje
    const d = Math.hypot(cat.p.x - s.x, cat.p.z - s.z);
    if (outNow && d < 9 && (s.tick -= dt) < 0) {
      s.tick = 0.11;
      noise(3000, 3, 0.03, 0.05 * (1 - d / 9));
    }
    for (let n = 0; n < 4; n++) {
      const i = s.i;
      s.i = (s.i + 1) % s.N;
      const a = s.a + rnd(-0.08, 0.08),
        v = rnd(2.8, 4.8);
      P[i * 3] = s.x + Math.cos(a) * 0.12;
      P[i * 3 + 1] = 0.2;
      P[i * 3 + 2] = s.z + Math.sin(a) * 0.12;
      V[i * 3] = Math.cos(a) * v * 0.8;
      V[i * 3 + 1] = v * 0.6;
      V[i * 3 + 2] = Math.sin(a) * v * 0.8;
      s.life[i] = 2;
    }
  }
  for (let i = 0; i < s.N; i++) {
    if (s.life[i] <= 0) continue;
    const k = i * 3;
    V[k + 1] -= SET.zwaartekracht * dt;
    P[k] += V[k] * dt;
    P[k + 1] += V[k + 1] * dt;
    P[k + 2] += V[k + 2] * dt;
    if (P[k + 1] < 0) {
      s.life[i] = 0;
      P[k + 1] = -10;
      continue;
    }
    if (!hit && Math.abs(P[k] - cat.p.x) < 0.2 && Math.abs(P[k + 2] - cat.p.z) < 0.2 && P[k + 1] > cat.p.y && P[k + 1] < cat.p.y + 0.45)
      hit = true;
  }
  s.geo.attributes.position.needsUpdate = true;
  // nat worden
  if (hit && on) {
    if (wet <= 0) {
      boem("PLENS!");
      SND.hiss();
      say(["IEEEK! NAT!", "Bah, water! 💦", "Ik smelt!", "Mijn mooie vacht!"][wetSaid++ % 4], 2);
      kwaad(3, 0.05);
      score("nat", "Kletsnat!");
      badge("nat");
      $("nat").classList.add("on");
    }
    wet = 4;
    need.dorst = Math.min(1, need.dorst + dt * 0.08);
  } else if (wet > 0 && (wet -= dt) <= 0) {
    wet = 0;
    $("nat").classList.remove("on");
    if (on) {
      say("Brrrrr! *schud schud*", 1.8);
      noise(900, 0.7, 0.5, 0.12);
      if (!calm) shake = Math.min(1.2, shake + 0.6);
    }
  }
}

/* meppen tegen pompom of springveer (vanuit look/strike) */
function toyLook() {
  if (outNow) return null;
  if (reach(POMP.bob, 0.09, 1.05, 0.5)) return { t: "pompom" };
  if (reach(VEER.p, 0.08, 1.05, 0.5)) return { t: "veer" };
  return null;
}
function toyStrike(a, fx, fz) {
  if (a.t == "pompom") {
    POMP.wx += fx * 6;
    POMP.wz += fz * 6;
    SND.jingle();
    burst(POMP.bob, "#ff6fae", 5);
  } else {
    VEER.wx += fx * 9;
    VEER.wz += fz * 9;
    tone(220, 880, 0.25, 0.14, "sine");
    tone(880, 330, 0.3, 0.08, "sine", 0.2);
    boem("BOING!");
  }
  kwaad(1, 0.1);
  score("speel", "Pak hem dan!");
}
