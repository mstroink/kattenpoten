/* ---------- Mijn kat: klik op je kopje in de hud en bekijk jezelf in 3D ---------- */
// Eigen scène (ME) met een studio-kat in jouw vacht en met jouw hoedje.
// Tijdens het kijken tekent draw() deze scène in plaats van het huis.
const ME = new T.Scene(),
  meCam = new T.PerspectiveCamera(35, 1, 0.05, 20),
  MEK = { open: 0, from: "hud", spin: 0.6, rot: 0.5, drag: null, hop: 0, blink: 2, t: 0 };
ME.background = C("#ffd6e7");
ME.add(new T.HemisphereLight(0xfff6ee, 0xb89ad0, 0.9));
{
  const l = new T.DirectionalLight(0xffffff, 1.6);
  l.position.set(1.5, 3, 2);
  ME.add(l);
  const r = new T.DirectionalLight(0xffc0e0, 0.6);
  r.position.set(-2, 1, -1.5);
  ME.add(r);
}
// kussentje om op te staan
{
  const k = new T.Mesh(new T.CylinderGeometry(0.42, 0.45, 0.08, 40), M("#7a5cd6", { roughness: 0.9 }));
  k.position.y = -0.04;
  ME.add(k);
  const b = new T.Mesh(new T.TorusGeometry(0.43, 0.025, 10, 48), M("#ffd23f", { roughness: 0.5 }));
  b.rotation.x = Math.PI / 2;
  ME.add(b);
}
const MEC = new T.Group(),
  meM = {
    body: M("#ffffff"),
    belly: M("#ffffff"),
    paw: M("#ffffff"),
    point: M("#ffffff"),
    stripe: M("#000000"),
    patch: M("#000000"),
    eye: M("#8fd14f", { roughness: 0.2 }),
  },
  meParts = { stripes: [], patches: [] };
MEC.rotation.y = 0.5;
ME.add(MEC);
{
  const g = MEC,
    sph = new T.SphereGeometry(1, 20, 14),
    ball = (m, x, y, z, a, b, c, to = g) => {
      const q = new T.Mesh(sph, m);
      q.position.set(x, y, z);
      q.scale.set(a, b, c);
      to.add(q);
      return q;
    };
  // lijf
  ball(meM.body, 0, 0.22, 0.02, 0.13, 0.12, 0.22);
  ball(meM.belly, 0, 0.17, -0.02, 0.1, 0.08, 0.17);
  ball(meM.belly, 0, 0.25, -0.15, 0.09, 0.09, 0.08);
  for (const z of [-0.08, 0, 0.08, 0.16]) meParts.stripes.push(ball(meM.stripe, 0, 0.335, z, 0.11, 0.018, 0.022));
  meParts.patches.push(ball(meM.patch, 0.06, 0.28, 0.08, 0.09, 0.07, 0.1), ball(meM.stripe, -0.07, 0.27, -0.02, 0.07, 0.07, 0.08));
  // pootjes
  MEK.legs = [];
  for (const [x, z] of [
    [-0.065, -0.13],
    [0.065, -0.13],
    [-0.065, 0.15],
    [0.065, 0.15],
  ]) {
    const l = new T.Group();
    l.position.set(x, 0.17, z);
    g.add(l);
    const p = new T.Mesh(new T.CylinderGeometry(0.03, 0.028, 0.15, 10), meM.body);
    p.position.y = -0.08;
    l.add(p);
    ball(meM.paw, 0, -0.155, -0.012, 0.036, 0.022, 0.045, l);
    MEK.legs.push(l);
  }
  // staart
  const curve = new T.CatmullRomCurve3([
    new T.Vector3(0, 0.26, 0.2),
    new T.Vector3(0, 0.33, 0.33),
    new T.Vector3(0, 0.5, 0.38),
    new T.Vector3(0.04, 0.62, 0.32),
  ]);
  MEK.tail = new T.Group();
  MEK.tail.position.set(0, 0.26, 0.2);
  g.add(MEK.tail);
  const tail = new T.Mesh(new T.TubeGeometry(curve, 20, 0.026, 8, false), meM.body);
  tail.position.set(0, -0.26, -0.2);
  MEK.tail.add(tail);
  const tip = ball(meM.point, 0.04, 0.62, 0.32, 0.03, 0.04, 0.03, MEK.tail);
  tip.position.set(0.04, 0.36, 0.12);
  // kop
  const hd = new T.Group();
  hd.position.set(0, 0.36, -0.2);
  g.add(hd);
  MEK.head = hd;
  ball(meM.body, 0, 0, 0, 0.11, 0.1, 0.1, hd);
  ball(meM.point, 0, -0.015, -0.05, 0.075, 0.06, 0.055, hd);
  ball(meM.belly, 0, -0.035, -0.075, 0.055, 0.04, 0.04, hd);
  MEK.eyes = [];
  for (const s of [-1, 1]) {
    const e = new T.Mesh(new T.ConeGeometry(0.042, 0.085, 4), meM.point);
    e.position.set(s * 0.062, 0.09, 0);
    e.rotation.z = -s * 0.3;
    e.rotation.y = Math.PI / 4;
    hd.add(e);
    const ei = new T.Mesh(new T.ConeGeometry(0.025, 0.05, 4), M("#ff9fb0"));
    ei.position.set(s * 0.06, 0.085, -0.012);
    ei.rotation.z = -s * 0.3;
    ei.rotation.y = Math.PI / 4;
    hd.add(ei);
    const eye = new T.Group();
    eye.position.set(s * 0.042, 0.018, -0.085);
    hd.add(eye);
    ball(meM.eye, 0, 0, 0, 0.024, 0.027, 0.012, eye);
    ball(M("#17131c"), 0, 0, -0.008, 0.007, 0.02, 0.006, eye);
    ball(M("#ffffff", { roughness: 0.1 }), 0.008, 0.01, -0.011, 0.005, 0.005, 0.003, eye);
    MEK.eyes.push(eye);
  }
  ball(M("#ff8fa3"), 0, -0.02, -0.108, 0.014, 0.01, 0.01, hd);
  // snorharen
  const wm = new T.LineBasicMaterial({ color: 0xffffff }),
    pts = [];
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++)
      pts.push(new T.Vector3(s * 0.03, -0.03 - i * 0.008, -0.1), new T.Vector3(s * 0.14, -0.015 - i * 0.02, -0.08));
  hd.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), wm));
  // hoedje: emoji op een plaatje
  MEK.hatC = document.createElement("canvas");
  MEK.hatC.width = MEK.hatC.height = 128;
  MEK.hatT = new T.CanvasTexture(MEK.hatC);
  MEK.hatT.encoding = T.sRGBEncoding;
  MEK.hat = new T.Sprite(new T.SpriteMaterial({ map: MEK.hatT, transparent: true, toneMapped: false }));
  hd.add(MEK.hat);
}
// kleuren per vacht
const ME_LOOK = {
  cyper: { stripe: "#4a3828" },
  rood: { stripe: "#cf6a22" },
  tijger: { stripe: "#1f1410" },
  zwart: { belly: "#2a2730", paw: "#fbf8f4", point: "#2a2730", muzzle: "#fbf8f4" },
  siamees: { point: "#5a4337", paw: "#5a4337", eye: "#5ab4ff" },
  lapjes: { patch: "#e58a35", patch2: "#332a2f" },
  blauw: { eye: "#f2b632" },
  sneeuw: { eye: "#5ab4ff" },
};
function meDress() {
  const f = fur,
    E = EIGEN,
    L =
      f.id == "eigen"
        ? {
            belly: E.buik,
            eye: E.ogen,
            stripe: E.patroon == "strepen" && E.streep,
            patch: E.patroon == "vlekken" && E.streep,
            patch2: E.streep,
            paw: E.patroon == "sokjes" && E.buik,
          }
        : ME_LOOK[f.id] || {},
    b = f.base;
  meM.body.color.copy(C(b));
  meM.belly.color.copy(C(L.belly || (f.id == "zwart" ? b : "#fff3e6")));
  if (f.id == "sneeuw" || f.id == "lapjes") meM.belly.color.copy(C("#ffffff"));
  meM.paw.color.copy(C(L.paw || b));
  meM.point.color.copy(C(L.point || b));
  meM.eye.color.copy(C(L.eye || "#8fd14f"));
  meParts.stripes.forEach((s) => (s.visible = !!L.stripe));
  if (L.stripe) meM.stripe.color.copy(C(L.stripe));
  meParts.patches.forEach((s) => (s.visible = !!L.patch));
  if (L.patch) {
    meM.patch.color.copy(C(L.patch));
    meM.stripe.color.copy(C(L.patch2));
  }
  // zwart met sokjes: witte snuit
  MEK.head.children[2].material = f.id == "zwart" ? meM.paw : meM.belly;
  // hoedje
  const H = HATS.find((x) => x.id == hoed),
    g = MEK.hatC.getContext("2d");
  g.clearRect(0, 0, 128, 128);
  MEK.hat.visible = !!H;
  if (H) {
    g.font = '104px "Apple Color Emoji","Segoe UI Emoji",sans-serif';
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(H.e, 64, 70);
    MEK.hatT.needsUpdate = true;
    if (H.bril) {
      MEK.hat.position.set(0, 0.02, -0.11);
      MEK.hat.scale.setScalar(0.13);
    } else if (H.x) {
      MEK.hat.position.set(H.x > 50 ? 0.07 : -0.07, 0.1, -0.03);
      MEK.hat.scale.setScalar(0.09);
    } else {
      MEK.hat.position.set(0, 0.14, 0);
      MEK.hat.scale.setScalar(0.17);
    }
  }
}
function meInfo() {
  const mine = FURS.filter((f) => !f.prijs || has("v-" + f.id)),
    hats = HATS.filter((x) => has(x.id)),
    fmt = (n) => n.toLocaleString("nl-NL");
  $("meStats").innerHTML = [
    ["🪙", "Muntjes", fmt(coins)],
    ["🏅", "Badges", `${badges.length}/${BADGES.length}`],
    ["🔥", "Beste combo", fmt(comboBest)],
    ["💥", "Kapot gemaakt", fmt(kapotN)],
  ]
    .map(([e, t, v]) => `<div><b>${e} ${v}</b><small>${t}</small></div>`)
    .join("");
  $("meFur").innerHTML = mine
    .map(
      (f) =>
        `<button data-f="${f.id}" aria-pressed="${f === fur}" aria-label="${f.naam}" title="${f.naam}"><i class="d" style="background:${f.dot}"></i></button>`,
    )
    .join("");
  $("meHat").innerHTML =
    `<button data-h="" aria-pressed="${!hoed}" title="Geen hoedje">🚫</button>` +
    hats.map((x) => `<button data-h="${x.id}" aria-pressed="${hoed == x.id}" title="${x.naam}">${x.e}</button>`).join("") +
    (hats.length ? "" : `<small>Koop hoedjes in de winkel!</small>`);
  // eigen kleur
  const row = (k, cols) =>
    cols.map((c) => `<button class="sw" data-k="${k}" data-c="${c}" style="background:${c}" aria-pressed="${EIGEN[k] == c}" aria-label="${c}"></button>`).join("") +
    `<label class="sw pick" title="Zelf kiezen" style="background:${EIGEN[k]}">🎨<input type="color" data-k="${k}" value="${EIGEN[k]}" /></label>`;
  $("meEigen").innerHTML =
    `<small>Vacht</small><div class="meRow">${row("vacht", ["#a2876b", "#ee9a45", "#2a2730", "#fbfbff", "#8a95a8", "#f7a8c8", "#8a6bd1", "#5ab4ff", "#7ad36b", "#ffd23f"])}</div>` +
    `<small>Buik en sokjes</small><div class="meRow">${row("buik", ["#fff3e6", "#ffffff", "#ffd6e7", "#fff5b8", "#d8f0ff", "#2a2730"])}</div>` +
    `<small>Strepen en vlekken</small><div class="meRow">${row("streep", ["#4a2f7a", "#1f1410", "#cb6420", "#e4486a", "#3f8a50", "#4fa8e0", "#ffffff"])}</div>` +
    `<small>Ogen</small><div class="meRow">${row("ogen", ["#8fd14f", "#5ab4ff", "#f2b632", "#e4486a", "#b05ad0", "#ff8a3c"])}</div>` +
    `<small>Patroon</small><div class="meRow">${["effen", "strepen", "sokjes", "vlekken"]
      .map((p) => `<button class="pat" data-p="${p}" aria-pressed="${EIGEN.patroon == p}">${p[0].toUpperCase() + p.slice(1)}</button>`)
      .join("")}</div>`;
}
/* eigen kleur aanpassen: meteen aantrekken en bewaren */
function eigenSet(k, v) {
  EIGEN[k] = v;
  store.set("kat-eigen", JSON.stringify(EIGEN));
  eigenDot();
  fur = FURS.find((f) => f.id == "eigen");
  store.set("kat-vacht", "eigen");
  furBtns(); // kleurt de pootjes en het kopje opnieuw
  meDress();
  meInfo();
  MEK.hop = 1;
  SND.pat();
}
$("meEigen").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.p) eigenSet("patroon", b.dataset.p);
  else eigenSet(b.dataset.k, b.dataset.c);
});
$("meEigen").addEventListener("change", (e) => {
  if (e.target.type == "color") eigenSet(e.target.dataset.k, e.target.value);
});
function openMe() {
  if (MEK.open || kruid > 0) return;
  MEK.from = on ? "hud" : "start";
  on = false;
  document.exitPointerLock && document.exitPointerLock();
  $("start").hidden = true;
  hud.hidden = true;
  $("me").hidden = false;
  MEK.open = 1;
  MEK.rot = 0.5;
  meDress();
  meInfo();
  meSize();
  SND.meow();
  $("meX").focus();
}
function closeMe() {
  $("me").hidden = true;
  MEK.open = 0;
  if (MEK.from == "hud") begin();
  else {
    $("start").hidden = false;
    furBtns();
  }
}
function meSize() {
  const w = innerWidth,
    h = innerHeight || 1,
    tall = h > w * 1.1;
  meCam.aspect = w / h;
  meCam.fov = tall ? 48 : 32;
  // op een breed scherm staat de kat links van de kaart
  meCam.setViewOffset(w, h, tall ? 0 : w * 0.2, tall ? h * 0.22 : 0, w, h);
  meCam.position.set(0, 0.55, 1.75);
  meCam.lookAt(0, 0.28, 0);
  meCam.updateProjectionMatrix();
}
addEventListener("resize", () => MEK.open && meSize());
function meTick(dt) {
  if (!MEK.open) return;
  MEK.t += dt;
  if (!MEK.drag) MEK.rot += dt * (calm ? 0.15 : 0.35);
  MEC.rotation.y += (MEK.rot - MEC.rotation.y) * Math.min(1, dt * 10);
  // huppen na een tik
  if (MEK.hop > 0) MEK.hop = Math.max(0, MEK.hop - dt * 2.2);
  MEC.position.y = Math.sin(MEK.hop * Math.PI) * 0.18;
  MEK.legs.forEach((l, i) => (l.rotation.x = MEK.hop > 0 ? Math.sin(MEK.hop * 9 + (i % 2) * 2) * 0.5 : 0));
  // ademen, staart zwiepen, kop kijkt rond, knipogen
  MEC.scale.y = 1 + Math.sin(MEK.t * 2.4) * 0.012;
  MEK.tail.rotation.z = Math.sin(MEK.t * 1.6) * 0.35;
  MEK.head.rotation.y = Math.sin(MEK.t * 0.7) * 0.35;
  MEK.head.rotation.z = Math.sin(MEK.t * 0.5) * 0.08;
  if ((MEK.blink -= dt) < 0) MEK.blink = rnd(2, 5);
  const sh = MEK.blink < 0.12 ? 0.1 : 1;
  MEK.eyes.forEach((e) => (e.scale.y = sh));
  if (fur.id == "regenboog") meM.body.color.setHSL((MEK.t * 0.15) % 1, 0.75, 0.5);
}
// draaien met slepen, tikken = huppen en miauwen
{
  const cv = R.domElement;
  $("me").addEventListener("pointerdown", (e) => {
    if (e.target.closest("button,.card")) return;
    MEK.drag = { x: e.clientX, r: MEK.rot, moved: 0 };
  });
  addEventListener("pointermove", (e) => {
    if (!MEK.drag) return;
    const dx = e.clientX - MEK.drag.x;
    if (Math.abs(dx) > 4) MEK.drag.moved = 1;
    MEK.rot = MEK.drag.r + dx * 0.012;
  });
  addEventListener("pointerup", () => {
    if (!MEK.drag) return;
    if (!MEK.drag.moved && MEK.hop <= 0) {
      MEK.hop = 1;
      SND.meow();
    }
    MEK.drag = null;
  });
}
$("face").onclick = openMe;
$("meX").onclick = closeMe;
$("meFur").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  fur = FURS.find((f) => f.id == b.dataset.f);
  store.set("kat-vacht", fur.id);
  furBtns(); // kleurt ook de pootjes en het kopje opnieuw
  meDress();
  meInfo();
  SND.pat();
};
$("meHat").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  hoed = b.dataset.h;
  store.set("kat-hoed", hoed);
  drawFaces();
  meDress();
  meInfo();
  MEK.hop = 1;
  SND.love();
};
