/* ---------- Pootjes met echte vacht (laagjes) ---------- */
const furA = (() => {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = "#000";
  g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 1500; i++) {
    const v = rnd(60, 255) | 0,
      x = rnd(0, 128),
      y = rnd(0, 128);
    g.fillStyle = `rgb(${v},${v},${v})`;
    for (const dx of [0, -128])
      for (const dy of [0, -128]) {
        g.beginPath();
        g.arc(x + dx, y + dy, rnd(0.9, 1.7), 0, 7);
        g.fill();
      }
  }
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
})();
function pawGeo() {
  const parts = [];
  const ball = (x, y, z, a, b, c) => {
    const g = new T.SphereGeometry(1, 26, 20);
    g.rotateZ(Math.PI / 2);
    g.scale(a, b, c);
    g.translate(x, y, z);
    const u = g.attributes.uv;
    for (let i = 0; i < u.count; i++)
      u.setXY(i, u.getX(i) * Math.max(1, Math.round((6.28 * (b + c)) / 2 / 0.05)), (u.getY(i) * 3.14 * a) / 0.05);
    parts.push(g);
  };
  ball(0, 0, 0, 0.043, 0.027, 0.044);
  for (const [x, z, r] of [
    [-0.036, -0.03, 0.0155],
    [-0.0135, -0.046, 0.0175],
    [0.0135, -0.046, 0.0175],
    [0.036, -0.03, 0.0155],
  ])
    ball(x, -0.003, z, r * 0.92, r * 1.08, r * 1.45);
  const l = new T.CylinderGeometry(0.042, 0.03, 0.34, 26, 44, true);
  l.rotateX(Math.PI / 2);
  l.rotateX(0.5);
  l.translate(0, -0.083, 0.16);
  const u = l.attributes.uv;
  for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 5, u.getY(i) * 7);
  parts.push(l);
  const P = [],
    N = [],
    U = [];
  for (const g of parts) {
    const q = g.toNonIndexed();
    P.push(...q.attributes.position.array);
    N.push(...q.attributes.normal.array);
    U.push(...q.attributes.uv.array);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(N, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(U, 2));
  return g;
}
const base = pawGeo(),
  LAY = 10,
  paws = [];
for (const s of [-1, 1]) {
  const g = new T.Group();
  PS.add(g);
  const meshes = [];
  const col = new T.Float32BufferAttribute(new Float32Array(base.attributes.position.count * 3), 3);
  for (let i = 0; i <= LAY; i++) {
    const k = i / LAY,
      q = new T.BufferGeometry(),
      p = base.attributes.position,
      n = base.attributes.normal,
      a = new Float32Array(p.count * 3);
    for (let j = 0; j < p.count; j++) {
      a[j * 3] = p.getX(j) + n.getX(j) * 0.0062 * k;
      a[j * 3 + 1] = p.getY(j) + n.getY(j) * 0.0062 * k - 0.0016 * k * k;
      a[j * 3 + 2] = p.getZ(j) + n.getZ(j) * 0.0062 * k + 0.003 * k * k;
    }
    q.setAttribute("position", new T.BufferAttribute(a, 3));
    q.setAttribute("normal", n);
    q.setAttribute("uv", base.attributes.uv);
    q.setAttribute("color", col);
    const v = lerp(0.62, 1.08, k);
    const m = new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 1,
      color: new T.Color(v, v, v),
      ...(i ? { alphaMap: furA, alphaTest: 0.12 + 0.72 * k } : {}),
    });
    const o = new T.Mesh(q, m);
    o.frustumCulled = false;
    g.add(o);
    meshes.push(o);
  }
  const claws = new T.Group();
  for (const [x, z] of [
    [-0.036, -0.056],
    [-0.0135, -0.076],
    [0.0135, -0.076],
    [0.036, -0.056],
  ]) {
    const c = new T.Mesh(new T.ConeGeometry(0.0034, 0.022, 8), M("#fff4e6", { roughness: 0.25 }));
    c.rotation.x = -Math.PI / 2 - 0.45;
    c.position.set(x, -0.008, z);
    claws.add(c);
  }
  g.add(claws);
  paws.push({ s, g, col, claws, hit: 0 });
}
/* snorharen */
{
  const m = new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 });
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const c = new T.QuadraticBezierCurve3(
        new T.Vector3(s * 0.06, -0.1, -0.12),
        new T.Vector3(s * 0.13, -0.07 + i * 0.02, -0.17),
        new T.Vector3(s * 0.24, -0.1 + i * 0.045, -0.2),
      );
      PS.add(new T.Line(new T.BufferGeometry().setFromPoints(c.getPoints(14)), m));
    }
}
let fur = FURS.find((f) => f.id == store.get("kat-vacht") && (!f.prijs || has("v-" + f.id))) || FURS[0];
function dress() {
  const p = base.attributes.position;
  for (const w of paws) {
    for (let i = 0; i < p.count; i++) {
      let c = fur.f(p.getX(i), p.getY(i), p.getZ(i), w.s);
      c = (c.isColor ? c.clone() : new T.Color(c)).convertSRGBToLinear();
      {
        const X = Math.abs(p.getX(i)),
          Z = p.getZ(i);
        if (Z < -0.034) c.multiplyScalar(1 - 0.6 * Math.max(0, 1 - Math.min(X, Math.abs(X - 0.0255)) / 0.0055));
      }
      w.col.setXYZ(i, c.r, c.g, c.b);
    }
    w.col.needsUpdate = true;
  }
  for (const b of $("furs").children) b.setAttribute("aria-pressed", b.dataset.id == fur.id);
  drawFaces();
}
function furBtns() {
  $("furs").innerHTML = FURS.map((f) => {
    const lock = f.prijs && !has("v-" + f.id);
    return `<button data-id="${f.id}"${lock ? ' class="lock" aria-label="' + f.naam + ", kost " + f.prijs + ' muntjes"' : ""}><i class="d" style="background:${f.dot}"></i>${f.naam}${lock ? `<small><i class="coin"></i> ${f.prijs}</small>` : ""}</button>`;
  }).join("");
  $("wallet").innerHTML = `Je spaarpot: <i class="coin"></i> <b>${coins}</b> muntjes`;
  dress();
}
$("furs").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const f = FURS.find((f) => f.id == b.dataset.id);
  if (f.prijs && !has("v-" + f.id)) {
    openShop();
    return;
  }
  fur = f;
  store.set("kat-vacht", fur.id);
  dress();
};
