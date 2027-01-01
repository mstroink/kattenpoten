/* ---------- Spullen om te meppen ---------- */
let things = [],
  shards = [],
  fish = [],
  marks = [],
  splats = [],
  floppers = [];
/* wollen draad: kleine stukjes achter de bol aan */
const thread = new T.InstancedMesh(
  new T.CylinderGeometry(0.006, 0.006, 1, 5).rotateX(Math.PI / 2),
  new T.MeshStandardMaterial({ roughness: 1 }),
  900,
);
thread.setColorAt(0, new T.Color());
thread.count = 0;
thread.frustumCulled = false;
thread.receiveShadow = true;
S.add(thread);
function threadAdd(a, b, c, mesh = thread) {
  const thread = mesh;
  if (thread.count >= thread.instanceMatrix.count) return;
  const dx = b.x - a.x,
    dz = b.z - a.z;
  D3.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.012, (a.z + b.z) / 2);
  D3.rotation.set(0, Math.atan2(dx, dz), 0);
  D3.scale.set(1, 1, Math.hypot(dx, dz) + 0.01);
  D3.updateMatrix();
  thread.setMatrixAt(thread.count, D3.matrix);
  thread.setColorAt(thread.count, c);
  thread.count++;
  thread.instanceMatrix.needsUpdate = true;
  thread.instanceColor.needsUpdate = true;
}
const lathe = (pts, m) =>
  new T.Mesh(
    new T.LatheGeometry(
      pts.map((p) => new T.Vector2(...p)),
      24,
    ),
    m,
  );
const KIND = {
  mok: (c) => {
    const g = new T.Group();
    g.add(
      lathe(
        [
          [0, 0],
          [0.042, 0],
          [0.046, 0.1],
          [0.04, 0.1],
          [0.037, 0.012],
          [0, 0.012],
        ],
        M(c, { roughness: 0.3, side: T.DoubleSide }),
      ),
    );
    const o = new T.Mesh(new T.TorusGeometry(0.03, 0.008, 8, 16), M(c, { roughness: 0.3 }));
    o.position.set(0.055, 0.05, 0);
    g.add(o);
    return { g, r: 0.05, h: 0.1, frag: 1 };
  },
  vaas: (c) => {
    const g = new T.Group();
    g.add(
      lathe(
        [
          [0, 0],
          [0.05, 0],
          [0.085, 0.08],
          [0.07, 0.16],
          [0.03, 0.21],
          [0.045, 0.26],
          [0.038, 0.26],
          [0.022, 0.21],
          [0, 0.2],
        ],
        M(c, { roughness: 0.25, side: T.DoubleSide }),
      ),
    );
    for (let i = 0; i < 3; i++) {
      const s = new T.Mesh(new T.CylinderGeometry(0.004, 0.004, 0.2, 6), M("#3f8a50"));
      s.position.set((i - 1) * 0.025, 0.33, 0);
      s.rotation.z = -(i - 1) * 0.25;
      g.add(s);
      const f = new T.Mesh(new T.SphereGeometry(0.032, 10, 8), M(["#f4c33f", "#fff", "#d13f5a"][i]));
      f.position.set((i - 1) * 0.052, 0.43, 0);
      g.add(f);
    }
    return { g, r: 0.08, h: 0.26, frag: 1 };
  },
  boek: (c) => {
    const g = new T.Group();
    const a = new T.Mesh(new T.BoxGeometry(0.2, 0.035, 0.14), M(c)),
      b = new T.Mesh(new T.BoxGeometry(0.19, 0.027, 0.142), M("#fff8ea"));
    a.position.y = b.position.y = 0.018;
    b.position.x = 0.008;
    g.add(a, b);
    return { g, r: 0.08, h: 0.036 };
  },
  plant: (c) => {
    const g = new T.Group();
    g.add(
      lathe(
        [
          [0, 0],
          [0.055, 0],
          [0.08, 0.12],
          [0.07, 0.12],
          [0, 0.1],
        ],
        M(c),
      ),
    );
    leaves(g, 9, 0.2, 0.3, "#4c9a58");
    return { g, r: 0.075, h: 0.16, frag: 1 };
  },
  appel: (c) => {
    const g = new T.Group();
    const a = new T.Mesh(new T.SphereGeometry(0.042, 16, 12), M(c, { roughness: 0.35 }));
    a.position.y = 0.04;
    a.scale.y = 0.92;
    const s = new T.Mesh(new T.CylinderGeometry(0.003, 0.004, 0.03, 6), M("#5a3a20"));
    s.position.y = 0.088;
    g.add(a, s);
    return { g, r: 0.04, h: 0.08 };
  },
  lijst: (c) => {
    const g = new T.Group();
    const a = new T.Mesh(new T.BoxGeometry(0.03, 0.2, 0.16), M(c)),
      b = new T.Mesh(new T.BoxGeometry(0.032, 0.15, 0.11), M("#9fd3ea"));
    a.position.y = b.position.y = 0.1;
    g.add(a, b);
    return { g, r: 0.06, h: 0.2, frag: 1 };
  },
  taart: (c) => {
    const g = new T.Group(),
      a = (r, h, y, m) => {
        const q = new T.Mesh(new T.CylinderGeometry(r, r, h, 28), m);
        q.position.y = y;
        g.add(q);
      };
    a(0.13, 0.01, 0.005, M("#fff"));
    a(0.1, 0.07, 0.045, M("#f2d2a0"));
    a(0.103, 0.03, 0.09, M(c));
    for (let i = 0; i < 7; i++) {
      const k = new T.Mesh(new T.SphereGeometry(0.014, 10, 8), M("#d13f5a"));
      k.position.set(Math.cos(i * 0.9) * 0.075, 0.112, Math.sin(i * 0.9) * 0.075);
      g.add(k);
    }
    return { g, r: 0.12, h: 0.12 };
  },
  lamp: (c) => {
    const g = new T.Group();
    g.add(
      lathe(
        [
          [0, 0],
          [0.07, 0],
          [0.06, 0.02],
          [0.02, 0.05],
          [0.015, 0.2],
          [0, 0.2],
        ],
        M("#f4c33f", { roughness: 0.3 }),
      ),
    );
    const k = new T.Mesh(
      new T.CylinderGeometry(0.07, 0.12, 0.16, 24, 1, true),
      M(c, { side: T.DoubleSide, emissive: C("#ff9a5a"), emissiveIntensity: 0.35 }),
    );
    k.position.y = 0.26;
    g.add(k);
    return { g, r: 0.1, h: 0.33, frag: 1 };
  },
  bord: (c) => {
    const g = new T.Group();
    g.add(
      lathe(
        [
          [0, 0],
          [0.06, 0],
          [0.095, 0.012],
          [0.1, 0.018],
          [0.092, 0.018],
          [0.055, 0.006],
          [0, 0.006],
        ],
        M(c, { roughness: 0.25, side: T.DoubleSide }),
      ),
    );
    return { g, r: 0.1, h: 0.018, frag: 1 };
  },
  glas: (c) => {
    const g = new T.Group();
    g.add(
      lathe(
        [
          [0, 0],
          [0.035, 0],
          [0.04, 0.12],
          [0.036, 0.12],
          [0.031, 0.006],
          [0, 0.006],
        ],
        new T.MeshStandardMaterial({
          color: C("#e6f6ff"),
          roughness: 0.05,
          transparent: true,
          opacity: 0.35,
          side: T.DoubleSide,
        }),
      ),
    );
    const w = new T.Mesh(
      new T.CylinderGeometry(0.031, 0.03, 0.07, 16),
      new T.MeshStandardMaterial({ color: C("#7cc6e8"), transparent: true, opacity: 0.6, roughness: 0.05 }),
    );
    w.position.y = 0.042;
    g.add(w);
    return { g, r: 0.04, h: 0.12, frag: 1, splat: "water" };
  },
  ei: (c) => {
    const g = new T.Group(),
      e = new T.Mesh(new T.SphereGeometry(0.022, 14, 10), M(c, { roughness: 0.4 }));
    e.scale.y = 1.3;
    e.position.y = 0.028;
    g.add(e);
    return { g, r: 0.025, h: 0.056, frag: 1, splat: "ei" };
  },
  kom: (c) => {
    const g = new T.Group(),
      gl = new T.Mesh(
        new T.SphereGeometry(0.1, 24, 16, 0, 6.3, 0.5, 2.64),
        new T.MeshStandardMaterial({
          color: C("#e6f6ff"),
          roughness: 0.05,
          transparent: true,
          opacity: 0.3,
          side: T.DoubleSide,
        }),
      );
    gl.position.y = 0.095;
    const w = new T.Mesh(
      new T.SphereGeometry(0.09, 20, 14, 0, 6.3, 1.1, 2.04),
      new T.MeshStandardMaterial({ color: C("#6fc0e6"), transparent: true, opacity: 0.55, roughness: 0.05 }),
    );
    w.position.y = 0.095;
    const f = new T.Mesh(fishGeo, M("#ff8a1e", { roughness: 0.4 }));
    f.scale.setScalar(0.4);
    f.position.y = 0.08;
    g.add(gl, w, f);
    return { g, r: 0.1, h: 0.19, frag: 1, splat: "kom" };
  },
  pan: (c) => {
    const g = new T.Group(),
      m = M("#3a3d44", { metalness: 0.7, roughness: 0.35 });
    g.add(
      lathe(
        [
          [0, 0],
          [0.09, 0],
          [0.1, 0.05],
          [0.094, 0.05],
          [0.085, 0.008],
          [0, 0.008],
        ],
        m,
      ),
    );
    const h = new T.Mesh(new T.CylinderGeometry(0.009, 0.009, 0.16, 8), M("#1f1f24"));
    h.rotation.z = Math.PI / 2;
    h.position.set(0.17, 0.04, 0);
    g.add(h);
    return { g, r: 0.1, h: 0.05, metal: 1 };
  },
  schaal: (c) => {
    const g = new T.Group();
    g.add(
      lathe(
        [
          [0, 0],
          [0.05, 0],
          [0.11, 0.05],
          [0.1, 0.05],
          [0.045, 0.008],
          [0, 0.008],
        ],
        M(c, { roughness: 0.35, side: T.DoubleSide }),
      ),
    );
    return { g, r: 0.11, h: 0.05, frag: 1 };
  },
  rol: (c) => {
    const g = new T.Group(),
      r = new T.Mesh(new T.CylinderGeometry(0.055, 0.055, 0.22, 20), M("#fffdf8", { roughness: 0.9 }));
    r.position.y = 0.11;
    const k = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.222, 12), M("#a87b4f"));
    k.position.y = 0.11;
    g.add(r, k);
    return { g, r: 0.055, h: 0.22, wol: 1, paper: 1 };
  },
  bal: (c) => {
    const g = new T.Group(),
      b = new T.Mesh(new T.SphereGeometry(0.035, 16, 12), M(c, { roughness: 0.15, metalness: 0.5 }));
    b.position.y = 0.035;
    const k = new T.Mesh(
      new T.CylinderGeometry(0.008, 0.008, 0.012, 8),
      M("#f4c33f", { metalness: 0.7, roughness: 0.3 }),
    );
    k.position.y = 0.074;
    g.add(b, k);
    return { g, r: 0.04, h: 0.07, frag: 1 };
  },
  wol: (c) => {
    const g = new T.Group(),
      b = new T.Mesh(new T.SphereGeometry(0.06, 18, 14), M(c, { roughness: 1 }));
    b.position.y = 0.06;
    g.add(b);
    const d = M(c, { roughness: 1 });
    d.color.multiplyScalar(0.7);
    for (let i = 0; i < 5; i++) {
      const t = new T.Mesh(new T.TorusGeometry(0.06, 0.005, 6, 24), d);
      t.position.y = 0.06;
      t.rotation.set(rnd(0, 3), rnd(0, 3), 0);
      g.add(t);
    }
    return { g, r: 0.06, h: 0.12, wol: 1 };
  },
};
const PLACE = [
  ["mok", "#4f95ad", -3.0, 0.44, -1.8],
  ["vaas", "#fbe6cf", -3.5, 0.44, -2.0],
  ["boek", "#5b3b78", -3.92, 0.44, -1.85],
  ["boek", "#f4c33f", -3.9, 0.477, -1.86],
  ["mok", "#f4c33f", -3.25, 0.44, -2.15],
  ["plant", "#d9784f", -3.2, 0.5, 3.7],
  ["lijst", "#fbf6f2", -1.4, 0.5, 3.7],
  ["plant", "#4f95ad", -5.82, 0.56, -0.7],
  ["lamp", "#ffd9c4", 1.76, 0.86, -1.25],
  ["lijst", "#d13f5a", 1.76, 0.86, -1.58],
  ["mok", "#d13f5a", 3.5, 0.74, 0.45],
  ["appel", "#d13f5a", 4.1, 0.74, 0.75],
  ["appel", "#8fbf4a", 4.22, 0.74, 0.68],
  ["appel", "#e8b13a", 4.16, 0.74, 0.87],
  ["vaas", "#4f95ad", 4.6, 0.74, 0.5],
  ["mok", "#fbf6f2", 2.5, 0.9, -3.6],
  ["mok", "#4f95ad", 2.75, 0.9, -3.72],
  ["plant", "#fbe6cf", 4.6, 0.9, -3.7],
  ["mok", "#5b3b78", 4.95, 0.9, -3.6],
  ["taart", "#ffb3c7", -8.5, 0.72, 2.3, 1],
  ["vaas", "#4f95ad", -8.25, 0.72, 1.75, 1],
  ["mok", "#f4c33f", -8.8, 0.72, 1.85, 1],
  ["mok", "#d13f5a", -8.2, 0.72, 2.75, 1],
  ["appel", "#d13f5a", -8.75, 0.72, 2.75, 1],
  ["appel", "#8fbf4a", -8.65, 0.72, 2.85, 1],
  ["mok", "#fff", -8.15, 0.72, 2.15, 1],
  ["bord", "#fff", -8.45, 0.72, 1.68, 1],
  ["bord", "#f4c33f", -8.45, 0.738, 1.68, 1],
  ["glas", "#cfeaf5", -8.9, 0.72, 2.4, 1],
  // keuken: goudvissenkom, eieren, pan, borden
  ["kom", "#cfeaf5", 2.3, 0.9, -3.62],
  ["ei", "#fff4e6", 4.18, 0.9, -3.55],
  ["ei", "#e8c9a0", 4.26, 0.9, -3.6],
  ["ei", "#fff4e6", 4.34, 0.9, -3.55],
  ["ei", "#e8c9a0", 4.22, 0.9, -3.68],
  ["ei", "#fff4e6", 4.3, 0.9, -3.7],
  ["pan", "#3a3d44", 5.02, 0.9, -3.74],
  ["schaal", "#f4c33f", 3.85, 0.74, 1.0],
  ["appel", "#d13f5a", 3.83, 0.77, 0.98],
  ["appel", "#8fbf4a", 3.9, 0.77, 1.03],
  ["glas", "#cfeaf5", 3.55, 0.74, 0.95],
  ["glas", "#cfeaf5", 4.55, 0.74, 1.1],
  ["bord", "#4f95ad", 3.95, 0.74, 0.4],
  ["bord", "#fff", 4.38, 0.74, 0.38],
  ["plant", "#d13f5a", 5.45, 1.75, -3.6],
  ["mok", "#f4c33f", 5.75, 1.75, -3.7],
  // woonkamer
  ["glas", "#cfeaf5", -3.75, 0.44, -1.75],
  ["vaas", "#d13f5a", -5.8, 0.56, 0.35],
  ["mok", "#fbe6cf", -5.8, 0.56, 1.25],
  ["glas", "#cfeaf5", -5.8, 0.56, -0.25],
  ["vaas", "#f4c33f", -2.3, 0.5, 3.6],
  ["glas", "#cfeaf5", 1.76, 0.86, -1.42],
  ["wol", "#e4486a", -2.6, 0, 1.0],
  ["wol", "#4f95ad", 3.0, 0, 2.4],
];
for (let i = 0; i < 7; i++) PLACE.push(["bord", i % 2 ? "#fbe6cf" : "#fff", 3.1, 0.9 + i * 0.018, -3.62]);
PLACE.push(
  ["rol", "#fff", 2.85, 0.9, -3.55],
  ["vaas", "#4f95ad", -0.62, 1.2, -3.75],
  ["plant", "#fbe6cf", -0.22, 1.2, -3.8],
  ["mok", "#d13f5a", 0.08, 1.2, -3.75],
);
const paper = new T.InstancedMesh(
  new T.BoxGeometry(0.1, 0.003, 1),
  new T.MeshStandardMaterial({ roughness: 0.9 }),
  700,
);
paper.setColorAt(0, new T.Color());
paper.count = 0;
paper.frustumCulled = false;
paper.receiveShadow = true;
S.add(paper);
/* kerstboom met kerstballen */
const XMAS = { x: 1.38, z: 3.4, g: new T.Group(), fall: -1, dir: 0, lights: [], tw: 0 };
XMAS.box = [XMAS.x - 0.2, 0, XMAS.z - 0.2, XMAS.x + 0.2, 1.2, XMAS.z + 0.2];
{
  const g = XMAS.g;
  g.position.set(XMAS.x, 0, XMAS.z);
  S.add(g);
  add(new T.CylinderGeometry(0.17, 0.2, 0.22, 16), M("#d13f5a"), 0, 0.11, 0, { to: g });
  add(new T.CylinderGeometry(0.04, 0.05, 0.5, 8), M("#6b4a2c"), 0, 0.4, 0, { to: g });
  const gm = M("#2f7a3f", { flatShading: true }),
    gm2 = M("#3c8f4b", { flatShading: true }),
    LV = [
      [0.6, 0.6, 0.55],
      [0.48, 0.55, 0.92],
      [0.36, 0.5, 1.25],
      [0.22, 0.42, 1.55],
    ];
  LV.forEach(([r, hh, y], i) => add(new T.ConeGeometry(r, hh, 10), i % 2 ? gm2 : gm, 0, y, 0, { to: g }));
  add(new T.OctahedronGeometry(0.08), new T.MeshBasicMaterial({ color: C("#ffd23f"), toneMapped: false }), 0, 1.82, 0, {
    to: g,
    cast: false,
  });
  const lg = new T.SphereGeometry(0.014, 8, 6),
    LC = ["#ff5a5a", "#ffd23f", "#7cd6ff", "#9be07a", "#ff8fe0"].map(
      (c) => new T.MeshBasicMaterial({ color: C(c), toneMapped: false }),
    );
  LV.forEach(([r, hh, y], i) => {
    for (let j = 0; j < 9 - i * 2; j++) {
      const a = (j / (9 - i * 2)) * 6.283 + i,
        yy = y - hh / 2 + hh * (0.3 + 0.4 * (j % 2)),
        rr = r * (1 - (yy - (y - hh / 2)) / hh) + 0.01;
      XMAS.lights.push(add(lg, LC[(i + j) % 5], Math.cos(a) * rr, yy, Math.sin(a) * rr, { to: g, cast: false }));
    }
  });
  boxes.push(XMAS.box);
  const BC = ["#d13f5a", "#ffd23f", "#4fa8e0", "#b05ad0", "#fbf6f2", "#3f9a50"];
  LV.forEach(([r, hh, y], i) => {
    const n = [6, 5, 4, 3][i];
    for (let j = 0; j < n; j++) {
      const a = (j / n) * 6.283 + i * 0.7,
        yy = y - hh / 2 + 0.06,
        rr = r * (1 - 0.06 / hh) + 0.035;
      PLACE.push(["bal", BC[(i * 2 + j) % 6], XMAS.x + Math.cos(a) * rr, yy - 0.035, XMAS.z + Math.sin(a) * rr]);
    }
  });
}
const FISH = [
  [1.8, 2.0, -2.9],
  [5.6, 1.75, -3.65],
  [-5.68, 1.61, 3.62],
  [-5.8, 0.56, 1.4],
  [0.7, 0.02, 2.45],
];
const fishGeo = (() => {
  const s = new T.Shape();
  s.moveTo(-0.07, 0);
  s.quadraticCurveTo(-0.02, 0.055, 0.045, 0.008);
  s.lineTo(0.085, 0.042);
  s.lineTo(0.072, 0);
  s.lineTo(0.085, -0.042);
  s.lineTo(0.045, -0.008);
  s.quadraticCurveTo(-0.02, -0.055, -0.07, 0);
  const g = new T.ExtrudeGeometry(s, {
    depth: 0.012,
    bevelEnabled: true,
    bevelSize: 0.006,
    bevelThickness: 0.008,
    bevelSegments: 3,
  });
  g.translate(0, 0, -0.006);
  return g;
})();
function spawn() {
  for (const l of [things, shards, fish, marks, kibble, splats, floppers])
    for (const o of l) {
      const m = o.m || o;
      m.parent && m.parent.remove(m);
    }
  things = [];
  shards = [];
  fish = [];
  marks = [];
  kibble = [];
  splats = [];
  floppers = [];
  thread.count = 0;
  paper.count = 0;
  for (const [k, c, x, y, z, uit] of PLACE) {
    const o = KIND[k](c),
      m = new T.Group();
    o.g.position.y = -o.h / 2;
    m.add(o.g);
    const sh = !TABLET || o.h > 0.08;
    m.traverse((q) => {
      q.castShadow = sh;
      q.receiveShadow = true;
    });
    S.add(m);
    things.push({
      k,
      c,
      m,
      job: o.toy ? "speel" : uit ? "tuin" : "mep",
      toy: o.toy,
      r: o.r,
      h: o.h,
      frag: o.frag,
      splat: o.splat,
      metal: o.metal,
      wol: o.wol ? { len: 0, last: null, col: new T.Color(c).convertSRGBToLinear(), n: 0, paper: o.paper } : 0,
      p: new T.Vector3(x, y, z),
      v: new T.Vector3(),
      y0: y,
      spin: 0,
      rot: 0,
      lie: 0,
      yaw: k == "lijst" ? Math.PI * (x > 1 ? 0 : 0.5) : k == "boek" ? rnd(-0.5, 0.5) : 0,
      axis: 0,
      rest: true,
      bounce: 1,
    });
  }
  for (const b of BOOKS) {
    const g = new T.Group(),
      q = new T.Mesh(b.geo, bookM[b.c]);
    q.position.y = b.h / 2;
    q.receiveShadow = true;
    g.add(q);
    g.position.y = -b.h / 2;
    const m = new T.Group();
    m.add(g);
    S.add(m);
    things.push({
      k: "rugboek",
      m,
      job: "mep",
      r: 0.04,
      h: b.h,
      shelf: 1,
      p: new T.Vector3(1.8, b.y, b.z),
      v: new T.Vector3(),
      y0: b.y,
      spin: 0,
      rot: 0,
      lie: 0,
      yaw: 0,
      axis: 0,
      rest: true,
      bounce: 1,
    });
  }
  for (const f of FISH) {
    const m = new T.Mesh(
      fishGeo,
      M("#ffc21a", { metalness: 0.35, roughness: 0.25, emissive: C("#ff9d00"), emissiveIntensity: 0.4 }),
    );
    m.castShadow = true;
    S.add(m);
    fish.push({ m, b: f });
  }
}
const BOEM = ["KRAK!", "BOEM!", "PATS!", "KLETS!", "RINKEL!", "OEPS!", "KABOEM!", "KLABAM!"];
let shake = 0;
function boem(w) {
  const e = document.createElement("div");
  e.className = "boem";
  e.textContent = w || BOEM[(Math.random() * BOEM.length) | 0];
  e.style.left = rnd(28, 72) + "%";
  e.style.top = rnd(36, 62) + "%";
  e.style.setProperty("--r", (rnd(-18, 18) | 0) + "deg");
  e.style.color = ["#ffc93c", "#ff8fa3", "#7cd6ff", "#9be07a"][(Math.random() * 4) | 0];
  hud.appendChild(e);
  setTimeout(() => e.remove(), 850);
}
function splat(t) {
  const at = t.p,
    S2 = (r, c, y, o) => {
      const m = new T.Mesh(
        new T.CircleGeometry(r, 22),
        new T.MeshStandardMaterial({ color: C(c), roughness: 0.08, transparent: true, opacity: o, depthWrite: false }),
      );
      m.rotation.x = -Math.PI / 2;
      m.position.set(at.x + rnd(-0.02, 0.02), at.y + y, at.z + rnd(-0.02, 0.02));
      m.scale.set(1, rnd(0.7, 1), 1);
      S.add(m);
      splats.push(m);
    };
  if (t.splat == "water" || t.splat == "kom") {
    S2(t.splat == "kom" ? 0.34 : 0.17, "#8fd3f0", 0.005, 0.6);
    SND.splash();
  }
  if (t.splat == "ei") {
    S2(0.07, "#fffaf0", 0.005, 0.95);
    S2(0.03, "#ffb21a", 0.007, 1);
    SND.plop();
  }
  if (t.splat == "kom") {
    const m = new T.Mesh(fishGeo, M("#ff8a1e", { roughness: 0.4, emissive: C("#ff5a00"), emissiveIntensity: 0.2 }));
    m.scale.setScalar(0.6);
    m.castShadow = true;
    S.add(m);
    floppers.push({ m, p: at.clone(), t: 0, st: 0 });
    say("Oei, het visje! Spartel spartel…", 2);
  }
}
const shardG = new T.TetrahedronGeometry(1),
  SMAT = {},
  shardM = (c) => SMAT[c] || (SMAT[c] = M(c, { roughness: 0.4 }));
function shatter(t) {
  badge("kapot1");
  if (++kapotN >= 100) badge("kapot100");
  if (!saveT) saveT = setTimeout(saveNow, 2000);
  boem();
  if (!calm) shake = Math.min(1.2, shake + 0.55);
  splat(t);
  score("breek");
  if (t.k == "bal") score("ballen");
  if (!baas.warn && baas.t > 16) baas.t = Math.max(16, baas.t - 1.5);
  for (let i = 0; i < (TABLET ? 9 : 13); i++) {
    const s = new T.Mesh(shardG, shardM(i % 4 == 3 && t.k == "plant" ? "#4a2f20" : t.c));
    const k = rnd(0.012, 0.034);
    s.scale.set(k, k * 0.5, k);
    S.add(s);
    shards.push({
      m: s,
      p: t.p.clone().add(new T.Vector3(rnd(-0.03, 0.03), 0.05, rnd(-0.03, 0.03))),
      v: new T.Vector3(rnd(-1.1, 1.1), rnd(0.6, 1.9), rnd(-1.1, 1.1)),
      r: 0.01,
      h: 0.02,
      bounce: 1,
    });
  }
  t.m.parent.remove(t.m);
  t.gone = true;
  while (shards.length > (TABLET ? 80 : 160)) {
    const s = shards.shift();
    S.remove(s.m);
  }
}

/* ---------- Opwindmuis ---------- */
const mouse = {
  p: new T.Vector3(-0.4, 0, 1.6),
  v: new T.Vector3(),
  r: 0.05,
  h: 0.07,
  a: 0,
  t: 0,
  hide: 0,
  g: new T.Group(),
};
{
  const g = mouse.g,
    b = new T.Mesh(new T.SphereGeometry(0.05, 18, 14), M("#8d8798"));
  b.scale.set(0.8, 0.75, 1.35);
  b.position.y = 0.042;
  g.add(b);
  for (const s of [-1, 1]) {
    const e = new T.Mesh(new T.SphereGeometry(0.02, 12, 8), M("#f4a9b4"));
    e.scale.z = 0.4;
    e.position.set(s * 0.025, 0.078, -0.03);
    g.add(e);
    const o = new T.Mesh(new T.SphereGeometry(0.006, 8, 6), M("#17131c", { roughness: 0.2 }));
    o.position.set(s * 0.018, 0.055, -0.058);
    g.add(o);
  }
  const n = new T.Mesh(new T.SphereGeometry(0.008, 8, 6), M("#d13f5a"));
  n.position.set(0, 0.04, -0.07);
  g.add(n);
  const t = new T.Mesh(
    new T.TubeGeometry(
      new T.CatmullRomCurve3(
        [
          [0, 0.03, 0.06],
          [0.02, 0.02, 0.1],
          [-0.02, 0.03, 0.14],
          [0.01, 0.05, 0.18],
        ].map((p) => new T.Vector3(...p)),
      ),
      16,
      0.004,
      6,
    ),
    M("#f4a9b4"),
  );
  g.add(t);
  const k = new T.Group();
  for (const s of [-1, 1]) {
    const o = new T.Mesh(new T.TorusGeometry(0.014, 0.004, 6, 12), M("#f4c33f", { metalness: 0.5, roughness: 0.3 }));
    o.position.x = s * 0.016;
    k.add(o);
  }
  k.position.set(0, 0.105, 0.01);
  g.add(k);
  mouse.key = k;
  k.name = "key";
  const st = new T.Mesh(new T.CylinderGeometry(0.003, 0.003, 0.03, 6), M("#f4c33f"));
  st.position.set(0, 0.085, 0.01);
  st.name = "key2";
  g.add(st);
  g.traverse((m) => (m.castShadow = true));
  g.scale.setScalar(1.35);
  S.add(g);
}
