/* ---------- Wat een kat kan ---------- */
const fw = new T.Vector3(),
  tmp = new T.Vector3(),
  tmp2 = new T.Vector3(),
  ray = new T.Raycaster();
const eyeP = () => tmp.set(cat.p.x, cat.p.y + cat.eye, cat.p.z);
function reach(p, h, d, dot) {
  const e = eyeP(),
    x = p.x - e.x,
    y = p.y + h / 2 - e.y,
    z = p.z - e.z,
    l = Math.hypot(x, y, z);
  if (l > d) return 0;
  const lh = Math.hypot(x, z) || 0.01,
    fx = -Math.sin(cat.yaw),
    fz = -Math.cos(cat.yaw);
  if (l > 0.25 && (x * fx + z * fz) / lh < dot) return 0;
  return Math.abs(y) < 0.7 ? 1 - l / d + 0.01 : 0;
}
function wall() {
  ray.set(eyeP().clone(), fw);
  ray.far = SET.mepBereik;
  return ray.intersectObjects(scratch, false)[0];
}
function look() {
  let best = null,
    b = 0;
  if (!mouse.hide) {
    const m = reach(mouse.p, mouse.h, 0.95, 0.55);
    if (m) return { t: "muis" };
  }
  if (outNow) {
    for (const q of RAT) if (q.run && q.rest <= 0 && reach(q.p, q.h, 1.05, 0.45)) return { t: "veld", o: q };
    for (const q of FLY) if (q.away <= 0 && reach(q.p, q.h, 1.05, 0.6)) return { t: "vlinder", o: q };
    for (const q of BIRDS)
      if ((q.st == "grond" || q.st == "zit") && reach(q.p, q.h, 1.05, 0.5)) return { t: "vogel", o: q };
    if (EGEL.g.visible && EGEL.curl <= 0 && reach(EGEL.p, 0.12, 1.05, 0.5)) return { t: "egel" };
    for (const q of KOI)
      if (q.vis && q.jump < 0 && q.m.position.y > 0 && reach(q.m.position, 0.02, 1.15, 0.5)) return { t: "koi", o: q };
  } else {
    if (RIV.g.visible && reach(RIV.p, 0.3, 1.05, 0.5)) return { t: "rivaal" };
    for (const q of MOTH) if (q.g.visible && reach(q.p, q.h, 1.05, 0.5)) return { t: "mot", o: q };
    if (reach(tmp2.set(LAP.x, LAP.y, LAP.z), 0.06, 0.8, 0.6)) return { t: "laptop" };
  }
  const toy = toyLook();
  if (toy) return toy;
  for (const t of things)
    if (!t.gone && !t.fell) {
      const r = reach(t.p, t.h, SET.mepBereik, 0.72);
      if (r > b) {
        b = r;
        best = t;
      }
    }
  if (best) return { t: "ding", o: best };
  if (!outNow && reach(tmp2.set(clamp(cat.p.x, PIANO.x0 + 0.04, PIANO.x1 - 0.04), 0.72, -3.42), 0.03, 0.85, 0.6))
    return { t: "piano" };
  const w = wall();
  return w
    ? { t: "krab", w }
    : cat.p.x < -6 &&
        cat.ground &&
        cat.p.y < 0.1 &&
        inSoil(cat.p.x - Math.sin(cat.yaw) * 0.27, cat.p.z - Math.cos(cat.yaw) * 0.27)
      ? { t: "graaf" }
      : null;
}
function swipe() {
  if (!on || wc > 0 || paws.some((w) => w.hit > 0.55)) return;
  wokeUp();
  const w = paws[nextPaw];
  nextPaw = 1 - nextPaw;
  w.hit = 1;
  SND.swipe();
  setTimeout(() => strike(w.s), 95);
}
function strike(s) {
  if (outNow) hitFlowers();
  const a = look();
  if (!a) return;
  const fx = -Math.sin(cat.yaw),
    fz = -Math.cos(cat.yaw);
  if (a.t == "muis") {
    SND.squeak();
    burst(mouse.p, "#ffc93c");
    mouse.hide = 2.5;
    mouse.g.visible = false;
    kwaad(5, 0.25);
    score("muis", "Hebbes! Hij windt zichzelf weer op…");
    return;
  }
  if (a.t == "veld") {
    SND.squeak();
    burst(a.o.p, "#ffc93c");
    const o = a.o;
    o.run = false;
    o.rest = 4;
    o.g.visible = false;
    o.b = o.to;
    o.p.set(BUSH[o.b].x, 0, BUSH[o.b].z);
    kwaad(6, 0.25);
    score("veld", "Gevangen! En weer losgelaten.");
    return;
  }
  if (a.t == "vlinder") {
    SND.pat();
    burst(a.o.p, "#fff");
    a.o.away = 3.5;
    kwaad(3, 0.15);
    score("vlinder", "Bijna in je snoet!");
    return;
  }
  if (a.t == "graaf") {
    dig();
    return;
  }
  if (a.t == "pompom" || a.t == "veer") return toyStrike(a, fx, fz);
  if (a.t == "ding") {
    const o = a.o;
    if (o.toy) toyHit(o);
    for (const t of things)
      if (!t.gone && (t === o || (!t.fell && t.p.distanceTo(o.p) < 0.11)))
        kick(t, fx * 1.7 - s * fz * -0.35 + rnd(-0.2, 0.2), 1.1, fz * 1.7 - s * fx * 0.35 + rnd(-0.2, 0.2));
    SND.pat();
    return;
  }
  if (a.t == "piano") {
    const i = Math.floor(
      ((clamp(cat.p.x, PIANO.x0 + 0.04, PIANO.x1 - 0.04) - PIANO.x0) / (PIANO.x1 - PIANO.x0)) * PIANO.n,
    );
    for (const d of [-2, 0, 2]) playKey(i + d + ((Math.random() * 2) | 0), 0.2);
    SND.pat();
    return;
  }
  if (a.t == "koi") {
    a.o.jump = 0;
    SND.splash();
    burst(a.o.m.position, "#8fd3f0");
    kwaad(7, 0.25);
    score("vijver", "Plons! Hij glipt terug het water in.");
    return;
  }
  if (a.t == "rivaal") {
    burst(RIV.p, "#e8863a");
    rivFlee();
    return;
  }
  if (a.t == "mot") {
    burst(a.o.p, "#d8cbb8", 6);
    a.o.away = 4;
    kwaad(3, 0.12);
    score("mot", "Mot gevangen! Fladder fladder…");
    return;
  }
  if (a.t == "egel") {
    EGEL.curl = 3;
    kwaad(6, 0.2);
    if (!EGEL.got) {
      EGEL.got = 1;
      score("egel");
      badge("egel");
    }
    say("Au! Prikkels! De egel rolt zich op.", 2.2);
    SND.hiss();
    return;
  }
  if (a.t == "laptop") {
    typeKeys(["PAW", "MRAUW", "KKKK", "!!!!", "MIAUW"][(Math.random() * 5) | 0]);
    return;
  }
  if (a.t == "vogel") {
    burst(a.o.p, "#fff");
    burst(a.o.p, "#f08a3c");
    kwaad(8, 0.3);
    score("vogel", "Tjilp! Net ontsnapt.");
    scare(a.o);
    return;
  }
  const m = a.w,
    n = m.face.normal.clone().transformDirection(m.object.matrixWorld);
  SND.scratch();
  const g = new T.Group();
  for (let i = 0; i < 4; i++) {
    const q = new T.Mesh(
      new T.PlaneGeometry(0.007, rnd(0.1, 0.16)),
      new T.MeshBasicMaterial({
        color: C("#4a1a1a"),
        side: T.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    );
    q.position.set((i - 1.5) * 0.022, rnd(-0.01, 0.01), 0);
    g.add(q);
  }
  g.position.copy(m.point).addScaledVector(n, 0.004);
  g.lookAt(g.position.clone().add(n));
  g.rotateZ(s * 0.3);
  S.add(g);
  marks.push(g);
  if (marks.length > 50) S.remove(marks.shift());
  if (m.object.userData.tree) say("Lekkere schors. Loop door om te klimmen.");
  else if (m.object.userData.post) say("Braaf. Maar de bank voelt beter.");
  else {
    kwaad(1, 0.06, 0.25);
    if ((done.krab || 0) < 5) score("krab", "Krrrts.");
  }
}
function jump() {
  if (!on || wc > 0) return;
  wokeUp();
  if (hang) return hangLetGo();
  if (cat.ground || air < 0.12) {
    cat.v.y = SET.sprong * (has("veer") ? 1.18 : 1) * (kruid > 0 ? 1.35 : 1);
    cat.ground = false;
    air = 1;
    noise(500, 1, 0.1, 0.15);
  }
}
function meow() {
  if (!on) return;
  wokeUp();
  SND.meow();
  if ((RIV.st == "komt" || RIV.st == "eet") && cat.p.distanceTo(RIV.p) < 2.5) {
    rivFlee();
    return;
  }
  if (outNow && cat.p.z < -6.5 && dog.awake <= 0 && Math.hypot(cat.p.x - dog.p.x, cat.p.z - dog.p.z) < 6) {
    wakeDog();
    return;
  }
  const d = Math.hypot(cat.p.x - BOWL.x, cat.p.z - BOWL.z);
  if (d < 1.4 && bowl == "leeg") {
    if (need.honger > 0.85) {
      say("Nog geen trek. Kom straks terug.", 2);
      return;
    }
    fillBowl(1.2);
    say("Dat werkt altijd. Eten!");
  } else if (Math.random() < 0.4) say(["Miauw!", "Mrrauw?", "Miauw. Nu."][(Math.random() * 3) | 0], 1.2);
}
function wokeUp() {
  still = 0;
  if (nap > 0) nap = 0;
}
const sparks = [],
  sparkG = new T.OctahedronGeometry(0.018),
  BMAT = {},
  bmat = (c) => BMAT[c] || (BMAT[c] = new T.MeshBasicMaterial({ color: C(c) }));
function burst(p, c, n = 14) {
  for (let i = 0; i < n; i++) {
    const m = new T.Mesh(sparkG, bmat(c));
    m.position.copy(p).y += 0.08;
    S.add(m);
    sparks.push({ m, v: new T.Vector3(rnd(-1, 1), rnd(0.8, 2.2), rnd(-1, 1)), t: 0.7 });
  }
}

/* ---------- Besturing ---------- */
const key = {},
  stick = { id: null, x: 0, y: 0 },
  lk = { id: null, x: 0, y: 0, m: 0, t: 0 };
const hud = $("hud");
const CODES = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"];
const how = (t) => {
  hud.classList.toggle("touch", t);
  $("how").textContent = t
    ? "Links slepen om te lopen, rechts slepen om te kijken. Tik op de knoppen om te meppen, springen, miauwen en sluipen."
    : "Lopen: WASD of pijltjes. Kijken: muis. Meppen: klik of F. Springen: spatie. Miauwen: E. Sluipen: Shift. Winkel: B. Jezelf bekijken: P. Kattenkruid: K. Snoepje: Q.";
};
how(matchMedia("(pointer:coarse)").matches || navigator.maxTouchPoints > 1);
addEventListener("keydown", (e) => {
  if (MEK.open && (e.code == "Escape" || e.code == "KeyP")) return closeMe();
  if (!on) return;
  if (CODES.includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  key[e.code] = 1;
  if (e.code == "Space") jump();
  if (e.code == "KeyF" || (e.code == "Enter" && e.target == document.body)) swipe();
  if (e.code == "KeyE" || e.code == "KeyM") meow();
  if (e.code == "KeyB") openShop();
  if (e.code == "KeyP") openMe();
  if (e.code == "KeyK") useKruid();
  if (e.code == "KeyQ") useSnoep();
});
addEventListener("keyup", (e) => {
  key[e.code] = 0;
});
addEventListener("blur", () => {
  for (const k in key) key[k] = 0;
});
const turn = (dx, dy, k) => {
  cat.yaw -= dx * k;
  cat.pitch = clamp(cat.pitch - dy * k, -1.25, 1.2);
  if (Math.abs(dx) + Math.abs(dy) > 3) wokeUp();
};
const nob = $("stick").firstElementChild;
const setStick = (x, y) => {
  const m = $("stick").offsetWidth * 0.37 || 44,
    l = Math.hypot(x, y),
    k = l > m ? m / l : 1;
  stick.x = (x * k) / m;
  stick.y = (y * k) / m;
  nob.style.transform = `translate(${x * k}px,${y * k}px)`;
};
let sx = 0,
  sy = 0;
cv.addEventListener("pointerdown", (e) => {
  if (!on) return;
  wake();
  if (e.pointerType != "mouse") {
    if (!hud.classList.contains("touch")) how(true);
    try {
      cv.setPointerCapture(e.pointerId);
    } catch (_) {}
    if (e.clientX < innerWidth * 0.42 && stick.id === null) {
      stick.id = e.pointerId;
      sx = e.clientX;
      sy = e.clientY;
      const s = $("stick").style;
      const h = $("stick").offsetWidth / 2;
      s.left = Math.max(4, sx - h) + "px";
      s.bottom = "auto";
      s.top = clamp(sy - h, 60, innerHeight - 2 * h - 4) + "px";
    } else if (lk.id === null) {
      lk.id = e.pointerId;
      lk.x = e.clientX;
      lk.y = e.clientY;
      lk.m = 0;
    }
    return;
  }
  if (document.pointerLockElement == cv) {
    swipe();
    return;
  }
  lk.id = e.pointerId;
  lk.x = e.clientX;
  lk.y = e.clientY;
  lk.m = 0;
  lock();
});
function lock() {
  try {
    const p = cv.requestPointerLock && cv.requestPointerLock();
    p && p.catch && p.catch(() => {});
  } catch (e) {}
}
addEventListener("pointermove", (e) => {
  if (!on) return;
  if (document.pointerLockElement == cv) {
    turn(clamp(e.movementX, -200, 200), clamp(e.movementY, -200, 200), 0.0024);
    return;
  }
  if (e.pointerId === stick.id) setStick(e.clientX - sx, e.clientY - sy);
  else if (e.pointerId === lk.id) {
    const x = e.clientX - lk.x,
      y = e.clientY - lk.y;
    lk.m += Math.abs(x) + Math.abs(y);
    turn(x, y, e.pointerType == "mouse" ? 0.0052 : 0.0062);
    lk.x = e.clientX;
    lk.y = e.clientY;
  }
});
const up = (e) => {
  if (e.pointerId === stick.id) {
    stick.id = null;
    setStick(0, 0);
    const s = $("stick").style;
    s.left = s.top = s.bottom = "";
  }
  if (e.pointerId === lk.id) {
    lk.id = null;
    if (lk.m < 8 && e.type == "pointerup") swipe();
  }
};
addEventListener("pointerup", up);
addEventListener("pointercancel", up);
for (const [id, f] of [
  ["bPaw", swipe],
  ["bJump", jump],
  ["bMeow", meow],
]) {
  const b = $(id);
  b.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    wake();
    b.classList.add("on");
    f();
  });
  for (const n of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(n, () => b.classList.remove("on"));
  b.addEventListener("click", (e) => {
    if (e.detail === 0) f();
  });
}
function sneak(v) {
  slow = v;
  $("bSneak").setAttribute("aria-pressed", v);
}
$("bSneak").addEventListener("pointerdown", (e) => {
  e.preventDefault();
  sneak(!slow);
});
$("bSneak").addEventListener("click", (e) => {
  if (e.detail === 0) sneak(!slow);
});
for (const n of ["touchstart", "touchmove"]) cv.addEventListener(n, (e) => e.preventDefault(), { passive: false });
for (const b of document.querySelectorAll(".pad"))
  b.addEventListener("touchstart", (e) => e.preventDefault(), { passive: false });
addEventListener("contextmenu", (e) => e.preventDefault());
document.addEventListener("gesturestart", (e) => e.preventDefault());
$("tog").onclick = () => {
  const u = $("todo");
  u.hidden = !u.hidden;
  $("tog").setAttribute("aria-expanded", !u.hidden);
  $("tog").blur();
};
/* controller (PlayStation: kruisje springt, vierkantje/R2 mept, driehoekje miauwt) */
let gpB = [];
function pad() {
  let g = null;
  try {
    g = [...navigator.getGamepads()].find((p) => p && p.connected);
  } catch (e) {}
  if (!g) return [0, 0, 0, 0];
  const b = g.buttons.map((b) => b.pressed),
    hit = (i) => b[i] && !gpB[i];
  if (on) {
    if (hit(0)) jump();
    if (hit(2) || hit(7) || hit(5)) swipe();
    if (hit(3)) meow();
    if (hit(1) || hit(6)) sneak(!slow);
    if (hit(4)) useKruid();
    if (hit(12)) useSnoep();
  } else if (hit(0) || hit(9)) {
    $("start").hidden ? $("more").click() : $("play").click();
  }
  gpB = b;
  return [0, 1, 2, 3].map((i) => {
    const v = g.axes[i] || 0;
    return Math.abs(v) < 0.16 ? 0 : v;
  });
}
function begin() {
  wake();
  $("start").hidden = true;
  $("end").hidden = true;
  $("shop").hidden = true;
  hud.hidden = false;
  on = true;
  document.activeElement && document.activeElement.blur();
  if (!hud.classList.contains("touch")) lock();
}
$("play").onclick = () => {
  t0 = now;
  begin();
  $("todo").hidden = innerWidth < 620 || innerHeight < 560;
  $("tog").setAttribute("aria-expanded", !$("todo").hidden);
  say("Eindelijk. Het huis is van mij.", 3);
  SND.meow();
};
$("more").onclick = begin;
$("shopB").onclick = () => {
  $("shopB").blur();
  openShop();
};
$("shopS").onclick = openShop;
$("shopX").onclick = closeShop;
$("snoepB").onclick = () => {
  $("snoepB").blur();
  useSnoep();
};
$("kruidB").onclick = () => {
  $("kruidB").blur();
  useKruid();
};
$("again").onclick = () => {
  reset();
  begin();
};
