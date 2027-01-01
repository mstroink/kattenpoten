/* ---------- DE TUIN ---------- */
let SKY = null;
const G = { x0: -20, x1: -6.2, z0: -8, z1: 8 },
  SOIL = [
    [-18.4, 6.3, -9.4, 7.8],
    [-11.6, -7, -9.4, -5],
    [-18.8, 1.2, -15.8, 4.2],
  ],
  TREE = { x: -13.6, z: -3, r: 0.28, top: 2.4 },
  HOLE = { x0: -16.45, x1: -15.95 },
  POND = { x: -11.6, z: 0.9, r: 0.62 };
const inSoil = (x, z) => SOIL.some((s) => x > s[0] && x < s[2] && z > s[1] && z < s[3]);
const fuse = (l) => {
  const P = [],
    N = [];
  for (const g of l) {
    const q = g.index ? g.toNonIndexed() : g;
    P.push(...q.attributes.position.array);
    N.push(...q.attributes.normal.array);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(N, 3));
  return g;
};
const D3 = new T.Object3D();
const leafG = (() => {
  const g = new T.BufferGeometry();
  g.setAttribute(
    "position",
    new T.Float32BufferAttribute([0, -0.5, 0, 0.32, 0, 0.12, 0, 0.5, 0, 0, -0.5, 0, 0, 0.5, 0, -0.32, 0, 0.12], 3),
  );
  g.computeVertexNormals();
  return g;
})();
function foliage(n, pal, put, to, cast) {
  const m = new T.InstancedMesh(leafG, new T.MeshStandardMaterial({ roughness: 0.75, side: T.DoubleSide }), n),
    cs = pal.map(C);
  for (let i = 0; i < n; i++) {
    put(D3, i);
    D3.updateMatrix();
    m.setMatrixAt(i, D3.matrix);
    m.setColorAt(i, cs[(Math.random() * cs.length) | 0]);
  }
  m.castShadow = !!cast;
  m.receiveShadow = true;
  m.frustumCulled = false;
  to.add(m);
  return m;
}
const onBall = (o, x, y, z, a, b, c, s) => {
  const u = rnd(-1, 1),
    t = rnd(0, 6.283),
    q = Math.sqrt(1 - u * u),
    k = rnd(0.86, 1.06);
  o.position.set(x + q * Math.cos(t) * a * k, y + u * b * k, z + q * Math.sin(t) * c * k);
  o.rotation.set(rnd(-1.2, 1.2), rnd(0, 6.3), rnd(-1.2, 1.2));
  o.scale.setScalar(s * rnd(0.7, 1.25));
};
{
  // lucht
  const sky = new T.Mesh(
    new T.SphereGeometry(46, 32, 20),
    new T.MeshBasicMaterial({
      side: T.BackSide,
      toneMapped: false,
      fog: false,
      // lucht: verloop, zonnegloed, waas bij de horizon en dikke wolken met schaduw aan de onderkant
      map: tex(1024, 512, (g, w, h) => {
        const hz = h * 0.5,
          s = g.createLinearGradient(0, 0, 0, hz);
        s.addColorStop(0, "#2f86c8");
        s.addColorStop(0.55, "#6fbde8");
        s.addColorStop(0.88, "#bfe4f4");
        s.addColorStop(1, "#fff0d6");
        g.fillStyle = s;
        g.fillRect(0, 0, w, h);
        // zonnegloed
        const sx = w * 0.62,
          sy = hz * 0.62,
          sg = g.createRadialGradient(sx, sy, 0, sx, sy, 150);
        sg.addColorStop(0, "#fffbe8ff");
        sg.addColorStop(0.12, "#fff6d0cc");
        sg.addColorStop(1, "#fff6d000");
        g.fillStyle = sg;
        g.fillRect(sx - 150, sy - 150, 300, 300);
        // wolken (naadloos rondom)
        const puff = (x, y, r) =>
          wrap(w, h, x, y, r * 1.2, (px, py) => {
            const q = g.createRadialGradient(px - r * 0.25, py - r * 0.35, r * 0.1, px, py, r);
            q.addColorStop(0, "#ffffff");
            q.addColorStop(0.65, "#f4f7fb");
            q.addColorStop(1, "#c9d8e8");
            g.fillStyle = q;
            g.beginPath();
            g.arc(px, py, r, 0, 7);
            g.fill();
          });
        for (let i = 0; i < 14; i++) {
          const x = rnd(0, w),
            y = rnd(hz * 0.35, hz * 0.82),
            r = rnd(10, 22) * (0.6 + (y / hz) * 0.6),
            n = 5 + ((Math.random() * 5) | 0);
          // platte onderkant in schaduw
          g.fillStyle = "#c9d8e8";
          wrap(w, h, x, y, r * n, (px, py) => {
            g.beginPath();
            g.ellipse(px + r * n * 0.3, py + r * 0.35, r * n * 0.55, r * 0.45, 0, 0, 7);
            g.fill();
          });
          for (let k = 0; k < n; k++) puff(x + k * r * 0.62, y - Math.sin((k / (n - 1)) * Math.PI) * r * 0.9 + rnd(-3, 3), r * rnd(0.75, 1.15));
        }
        // waas bij de horizon
        const hzG = g.createLinearGradient(0, hz * 0.8, 0, hz * 1.05);
        hzG.addColorStop(0, "#fff0d600");
        hzG.addColorStop(1, "#fff0d6ee");
        g.fillStyle = hzG;
        g.fillRect(0, hz * 0.8, w, hz * 0.25);
        g.fillStyle = "#cfe6f0";
        g.fillRect(0, hz * 1.05, w, h);
      }),
    }),
  );
  sky.position.set(-7, 0, -2);
  S.add(sky);
  SKY = sky;
  S.fog = new T.Fog(C("#cfe6f0"), 22, 70); // nevel in de verte; binnen is alles dichterbij dan 22 m
  // gras
  // gras: vlekken in verschillende tinten, sprietjes en klavertjes
  const gt = tex(
    512,
    512,
    (g, w, h) => {
      g.fillStyle = "#6cab45";
      g.fillRect(0, 0, w, h);
      soft(g, w, h, 40, ["#5a9a38aa", "#86c2558a", "#4f8c33aa", "#93c9607a", "#a0a84c44"], 30, 90);
      for (let i = 0; i < 7000; i++) {
        const x = rnd(0, w),
          y = rnd(0, h),
          l = rnd(4, 11),
          a = rnd(-0.5, 0.5);
        g.strokeStyle = ["#4f8c33", "#7fbd52", "#64a040", "#8ac65b", "#5a9a38"][i % 5] + "cc";
        g.lineWidth = rnd(1, 2);
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + Math.sin(a) * l, y - Math.cos(a) * l);
        g.stroke();
      }
      // klavertjes en madeliefjes
      for (let i = 0; i < 40; i++) {
        const x = rnd(0, w),
          y = rnd(0, h);
        g.fillStyle = "#4f9a3a";
        for (let k = 0; k < 3; k++) {
          g.beginPath();
          g.arc(x + Math.cos(k * 2.1) * 3, y + Math.sin(k * 2.1) * 3, 2.8, 0, 7);
          g.fill();
        }
      }
      for (let i = 0; i < 14; i++) {
        const x = rnd(0, w),
          y = rnd(0, h);
        g.fillStyle = "#ffffffdd";
        for (let k = 0; k < 6; k++) {
          g.beginPath();
          g.arc(x + Math.cos(k * 1.05) * 2.4, y + Math.sin(k * 1.05) * 2.4, 1.5, 0, 7);
          g.fill();
        }
        g.fillStyle = "#ffd23f";
        g.beginPath();
        g.arc(x, y, 1.4, 0, 7);
        g.fill();
      }
    },
    5,
    7,
  );
  // grote kleurvlakken over het hele veld (vertex-kleuren), zodat je de herhaling niet ziet
  const grG = new T.PlaneGeometry(13.85, 21.2, 28, 42),
    gc = [],
    gp = grG.attributes.position;
  for (let i = 0; i < gp.count; i++) {
    const x = gp.getX(i),
      y = gp.getY(i),
      v =
        0.93 +
        Math.sin(x * 0.55 + 1.3) * Math.cos(y * 0.4) * 0.05 +
        Math.sin(x * 1.7 - y * 1.1) * 0.025 +
        rnd(-0.015, 0.015);
    gc.push(v * 0.98, v, v * 0.94);
  }
  grG.setAttribute("color", new T.Float32BufferAttribute(gc, 3));
  const gr = add(grG, new T.MeshStandardMaterial({ map: gt, roughness: 1, vertexColors: true }), -13.12, -0.004, -2.5, {
    cast: false,
  });
  gr.rotation.x = -Math.PI / 2;
  const far = add(new T.PlaneGeometry(90, 90), M("#6aa548"), -7, -0.05, 0, { cast: false });
  far.rotation.x = -Math.PI / 2;
  // terras
  const te = add(
    new T.PlaneGeometry(3.4, 9),
    new T.MeshStandardMaterial({
      map: tex(
        256,
        256,
        (g, w) => {
          // terrastegels met schuine randjes en spikkels
          g.fillStyle = "#8d7768";
          g.fillRect(0, 0, w, w);
          for (let i = 0; i < 2; i++)
            for (let j = 0; j < 2; j++) {
              const x = i * 128 + 3,
                y = j * 128 + 3,
                s = 122,
                c = tint((i + j) % 2 ? "#d9c3b1" : "#cdb4a2", rnd(-0.03, 0.03));
              g.fillStyle = c;
              g.fillRect(x, y, s, s);
              g.save();
              g.beginPath();
              g.rect(x, y, s, s);
              g.clip();
              for (let k = 0; k < 6; k++) {
                const cx = x + rnd(0, s),
                  cy = y + rnd(0, s),
                  q = g.createRadialGradient(cx, cy, 0, cx, cy, rnd(20, 50));
                q.addColorStop(0, k % 2 ? "#ffffff18" : "#5a463a18");
                q.addColorStop(1, "#00000000");
                g.fillStyle = q;
                g.fillRect(x, y, s, s);
              }
              g.restore();
              g.fillStyle = "#ffffff38";
              g.fillRect(x, y, s, 3);
              g.fillRect(x, y, 3, s);
              g.fillStyle = "#5a463a40";
              g.fillRect(x, y + s - 3, s, 3);
              g.fillRect(x + s - 3, y, 3, s);
            }
          grain(g, w, w, 3000, 0.1);
        },
        3.4,
        9,
      ),
      roughness: 0.95,
    }),
    -7.9,
    0.006,
    0,
    { cast: false },
  );
  te.rotation.x = -Math.PI / 2;
  // aarde
  const st = new T.MeshStandardMaterial({
    map: tex(
      256,
      256,
      (g, w, h) => {
        // aarde: kluitjes met licht en schaduw, steentjes
        g.fillStyle = "#6e4630";
        g.fillRect(0, 0, w, h);
        soft(g, w, h, 20, ["#5a372588", "#83573c88", "#4c2e1f99"], 15, 45);
        for (let i = 0; i < 700; i++) {
          const x = rnd(0, w),
            y = rnd(0, h),
            r = rnd(1.5, 5);
          g.fillStyle = "#3d241699";
          g.beginPath();
          g.arc(x + 1, y + 1.5, r, 0, 7);
          g.fill();
          g.fillStyle = ["#5a3725", "#83573c", "#6b4430", "#946648"][i % 4];
          g.beginPath();
          g.arc(x, y, r, 0, 7);
          g.fill();
          g.fillStyle = "#ffffff14";
          g.beginPath();
          g.arc(x - r * 0.3, y - r * 0.3, r * 0.5, 0, 7);
          g.fill();
        }
        for (let i = 0; i < 25; i++) {
          const x = rnd(0, w),
            y = rnd(0, h);
          g.fillStyle = ["#a59a8c", "#8c8276", "#bdb2a2"][i % 3];
          g.beginPath();
          g.ellipse(x, y, rnd(2, 4), rnd(1.5, 3), rnd(0, 3), 0, 7);
          g.fill();
        }
      },
      3,
      2,
    ),
    roughness: 1,
  });
  for (const [a, b, c, d] of SOIL) {
    const p = add(new T.PlaneGeometry(c - a, d - b), st, (a + c) / 2, 0.012, (b + d) / 2, { cast: false });
    p.rotation.x = -Math.PI / 2;
    for (const [x0, z0, x1, z1] of [
      [a, b - 0.06, c, b],
      [a, d, c, d + 0.06],
      [a - 0.06, b - 0.06, a, d + 0.06],
      [c, b - 0.06, c + 0.06, d + 0.06],
    ])
      block(oak, x0, 0, z0, x1, 0.07, z1);
  }
  // sprietjes
  foliage(
    6500,
    ["#5fa03c", "#78b84c", "#8fcb5e", "#4f8c35"],
    (o) => {
      let x, z;
      do {
        x = rnd(-19.9, -6.3);
        z = rnd(-12.8, 7.9);
      } while ((x > -9.7 && z > -4.6 && z < 4.6) || inSoil(x, z) || Math.hypot(x - POND.x, z - POND.z) < POND.r + 0.12);
      const h = rnd(0.05, 0.13);
      o.position.set(x, h * 0.45, z);
      o.rotation.set(rnd(-0.35, 0.35), rnd(0, 6.3), 0);
      o.scale.set(0.05, h, 0.05);
    },
    S,
  );
  // gevel
  // bakstenen met voegen, kleurverschil en een licht randje
  const bt = tex(512, 512, (g, w, h) => {
      g.fillStyle = "#d8c2b2";
      g.fillRect(0, 0, w, h);
      grain(g, w, h, 3000, 0.1);
      for (let r = 0; r < 16; r++)
        for (let c = -1; c < 8; c++) {
          const x = c * 64 + (r % 2 ? 32 : 0) + 3,
            y = r * 32 + 3,
            k = tint(["#b4543f", "#a94b38", "#c0614a", "#9f4635", "#b85e3f"][(r * 3 + c * 5 + 16) % 5], rnd(-0.04, 0.04));
          g.fillStyle = k;
          g.fillRect(x, y, 58, 26);
          g.fillStyle = "#ffffff22";
          g.fillRect(x, y, 58, 2);
          g.fillStyle = "#00000026";
          g.fillRect(x, y + 24, 58, 2);
          if (Math.random() < 0.3) {
            g.fillStyle = "#00000018";
            g.fillRect(x + rnd(5, 40), y + rnd(4, 18), rnd(6, 14), rnd(3, 6));
          }
        }
      grain(g, w, h, 2500, 0.06);
    }),
    bm = (w, h) => {
      const t = bt.clone();
      t.needsUpdate = true;
      t.repeat.set(w * 1.1, h * 1.6);
      return new T.MeshStandardMaterial({ map: t, roughness: 0.95 });
    };
  const wallP = (z0, z1, y0, y1) => {
    const p = add(new T.PlaneGeometry(z1 - z0, y1 - y0), bm(z1 - z0, y1 - y0), -6.2, (y0 + y1) / 2, (z0 + z1) / 2, {
      cast: false,
    });
    p.rotation.y = -Math.PI / 2;
  };
  wallP(-4.15, -2.5, 0, 2.72);
  wallP(-2.5, -1.5, 2.05, 2.72);
  wallP(-1.5, -1, 0, 2.72);
  wallP(-1, 1.7, 0, 0.55);
  wallP(-1, 1.7, 2.25, 2.72);
  wallP(1.7, 4.15, 0, 2.72);
  wallP(-4.15, 4.15, 2.72, 5.1);
  for (const z of [-2.2, 1.6]) {
    block(white, -6.26, 3.2, z - 0.65, -6.18, 4.5, z + 0.65, { ghost: 1 });
    block(M("#6fb5cf", { roughness: 0.15 }), -6.28, 3.28, z - 0.57, -6.2, 4.42, z - 0.03, { ghost: 1 });
    block(M("#6fb5cf", { roughness: 0.15 }), -6.28, 3.28, z + 0.03, -6.2, 4.42, z + 0.57, { ghost: 1 });
  }
  block(white, -6.3, 0.44, -1.1, -6.12, 0.55, 1.8, { ghost: 1 });
  const rf = add(new T.BoxGeometry(5, 0.14, 8.9), M("#4a3550"), -4.4, 5.95, 0);
  rf.rotation.z = 0.42;
  // schuttingen
  const pt = woodT("#b98352", "#a8733f");
  pt.rotation = Math.PI / 2;
  const fm = (l) => {
    const t = pt.clone();
    t.needsUpdate = true;
    t.repeat.set(1, l / 1.1);
    return new T.MeshStandardMaterial({ map: t, roughness: 0.9 });
  };
  const fence = (x0, z0, x1, z1) => {
    const l = Math.max(x1 - x0, z1 - z0);
    block(fm(l), x0, 0, z0, x1, 1.75, z1);
    block(oak, x0 - 0.03, 1.75, z0 - 0.03, x1 + 0.03, 1.82, z1 + 0.03, { ghost: 1 });
    for (let i = 0; i <= l; i += 2)
      if (x1 - x0 > z1 - z0)
        block(oak, Math.min(x0 + i, x1 - 0.1), 0, z0 - 0.05, Math.min(x0 + i + 0.1, x1), 1.86, z1 + 0.05, { ghost: 1 });
  };
  fence(-20.1, -13.1, -20, 8.1);
  fence(-20, 8, -6.2, 8.1);
  fence(-20, -8.06, HOLE.x0, -8);
  fence(HOLE.x1, -8.06, -6.2, -8);
  fence(-20, -13.1, -6.2, -13);
  fence(-6.25, 4.15, -6.15, 8);
  fence(-6.25, -13, -6.15, -4.15);
  block(fm(0.5), HOLE.x0, 0.46, -8.06, HOLE.x1, 1.75, -8);
  block(oak, HOLE.x0, 1.75, -8.09, HOLE.x1, 1.82, -7.97, { ghost: 1 });
  // verte
  for (const [x, z, r, c] of [
    [-27, -8, 3.4, "#4f9a57"],
    [-29, -1, 4.2, "#5fa964"],
    [-26, 6, 3, "#468c4f"],
    [-22, 14, 3.6, "#5fa964"],
    [-12, 16, 3.2, "#4f9a57"],
    [-14, -20, 4, "#4f9a57"],
    [-24, -17, 3.6, "#5fa964"],
    [-7, -19, 2.8, "#468c4f"],
  ]) {
    const b = add(new T.IcosahedronGeometry(r, 2), M(c, { flatShading: true }), x, r * 0.75, z, { cast: false });
  }
}
{
  const b = add(
    new T.PlaneGeometry(0.86, 0.5),
    new T.MeshStandardMaterial({
      map: tex(344, 200, (g, w, h) => {
        g.fillStyle = "#ffd23f";
        g.fillRect(0, 0, w, h);
        g.strokeStyle = "#2b1a36";
        g.lineWidth = 10;
        g.strokeRect(8, 8, w - 16, h - 16);
        g.fillStyle = "#2b1a36";
        g.textAlign = "center";
        g.font = '800 46px "Baloo 2","Trebuchet MS",sans-serif';
        g.fillText("Sssst!", w / 2, 72);
        g.font = '700 38px "Baloo 2","Trebuchet MS",sans-serif';
        g.fillText("Hond slaapt", w / 2, 122);
        g.beginPath();
        g.moveTo(w / 2 - 26, 140);
        g.lineTo(w / 2 + 26, 140);
        g.lineTo(w / 2, 176);
        g.fill();
      }),
      roughness: 0.7,
    }),
    -16.2,
    1.0,
    -7.97,
    { cast: false },
  );
}
/* tuindeur met kattenluik */
const flap = { a: 0, v: 0, g: new T.Group() };
{
  const d = M("#d13f5a", { roughness: 0.5 });
  for (const [y0, y1, z0, z1] of [
    [0, 2.05, -2.5, -2.22],
    [0, 2.05, -1.78, -1.5],
    [0.44, 2.05, -2.22, -1.78],
  ])
    block(d, -6.13, y0, z0, -6.03, y1, z1, { ghost: 1 });
  block(M("#9fd3ea", { roughness: 0.1 }), -6.14, 1.15, -2.32, -6.02, 1.85, -1.68, { ghost: 1 });
  for (const x of [-6.17, -6.0]) {
    block(white, x - 0.012, 0.42, -2.27, x + 0.012, 0.48, -1.73, { ghost: 1 });
    for (const z of [-2.27, -1.78]) block(white, x - 0.012, 0, z, x + 0.012, 0.44, z + 0.05, { ghost: 1 });
  }
  add(new T.SphereGeometry(0.035, 14, 10), M("#f4c33f", { metalness: 0.6, roughness: 0.3 }), -5.99, 1, -1.6);
  block(oak, -6.2, -0.02, -2.5, -6, 0.008, -1.5, { ghost: 1 });
  const m = add(
    new T.BoxGeometry(0.012, 0.4, 0.42),
    new T.MeshStandardMaterial({ color: C("#ffe9a8"), roughness: 0.2, transparent: true, opacity: 0.72 }),
    0,
    -0.21,
    0,
    { to: flap.g },
  );
  flap.g.position.set(-6.08, 0.43, -2);
  S.add(flap.g);
  block(M("#8a5a3c"), -5.9, 0, -2.35, -5.4, 0.012, -1.65, { ghost: 1 });
}
/* boom */
{
  const bark = new T.MeshStandardMaterial({
    map: tex(
      256,
      256,
      (g, w, h) => {
        g.fillStyle = "#7a5238";
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 220; i++) {
          g.strokeStyle = ["#5b3a26", "#94684a", "#4c2f1e"][i % 3];
          g.lineWidth = rnd(1, 4);
          const x = rnd(0, w),
            y = rnd(0, h);
          g.beginPath();
          g.moveTo(x, y);
          g.bezierCurveTo(x + 4, y + 20, x - 5, y + 40, x + 2, y + 70);
          g.stroke();
        }
      },
      2,
      2,
    ),
    roughness: 1,
  });
  const t = add(new T.CylinderGeometry(0.3, 0.36, 2.4, 18), bark, TREE.x, 1.2, TREE.z);
  t.userData.tree = 1;
  scratch.push(t);
  for (let i = 0; i < 5; i++) {
    const a = i * 1.26 + 0.4,
      r = add(new T.ConeGeometry(0.14, 0.7, 8), bark, TREE.x + Math.cos(a) * 0.38, 0.08, TREE.z + Math.sin(a) * 0.38);
    r.rotation.set(Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25);
  }
  solid(TREE.x - 0.3, 0, TREE.z - 0.3, TREE.x + 0.3, 2.4, TREE.z + 0.3);
  const limb = (a, b, r0, r1) => {
    const A = new T.Vector3(...a),
      B = new T.Vector3(...b),
      m = add(new T.CylinderGeometry(r1, r0, A.distanceTo(B), 10), bark, 0, 0, 0);
    m.position.copy(A).add(B).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  };
  const { x, z } = TREE;
  limb([x - 0.25, 2.3, z - 0.2], [x - 1.3, 4.3, z - 0.9], 0.15, 0.07);
  limb([x - 0.2, 2.3, z + 0.25], [x - 0.7, 4.4, z + 1.2], 0.14, 0.06);
  limb([x + 0.1, 2.3, z - 0.28], [x + 0.8, 4.5, z - 1.2], 0.14, 0.06);
  limb([x, 2.29, z], [x + 2.4, 2.3, z], 0.13, 0.09);
  boxes.push([x + 0.2, 2.2, z - 0.13, x + 2.4, 2.4, z + 0.13, 1]);
  const h = new T.Group();
  h.position.set(x + 2.1, 2.4, z);
  S.add(h);
  add(new T.BoxGeometry(0.2, 0.2, 0.2), M("#f4c33f"), 0, 0.1, 0, { to: h });
  const ro = add(new T.ConeGeometry(0.19, 0.14, 4), M("#d13f5a"), 0, 0.27, 0, { to: h });
  ro.rotation.y = Math.PI / 4;
  add(new T.CircleGeometry(0.04, 16), M("#2b1a36"), -0.101, 0.12, 0, { to: h }).rotation.y = -Math.PI / 2;
  for (const [a, b, c, r] of [
    [-1.2, 4.5, -0.8, 1.25],
    [0.7, 4.8, -0.9, 1.35],
    [-0.6, 4.7, 1, 1.25],
    [0.1, 5.5, 0, 1.4],
  ]) {
    add(new T.IcosahedronGeometry(r * 0.86, 2), M("#3c7f41"), x + a, b, z + c);
    foliage(
      330,
      ["#4f9a4d", "#68b45a", "#3f8a45", "#86c968"],
      (o) => onBall(o, x + a, b, z + c, r, r * 0.85, r, 0.4),
      S,
      1,
    );
  }
}
/* struiken */
const BUSH = [
  [-18.7, -6.4],
  [-18.6, -1.2],
  [-18.9, 5.4],
  [-12.4, 4.4],
  [-7.6, 6.2],
  [-7.4, -6.6],
  [-12.6, -6.6],
].map(([x, z], i) => {
  const g = new T.Group();
  g.position.set(x, 0, z);
  S.add(g);
  for (const [a, b, r] of [
    [0, 0, 0.55],
    [0.42, 0.18, 0.4],
    [-0.36, 0.24, 0.42],
  ]) {
    add(new T.IcosahedronGeometry(r * 0.8, 2), M("#2f6f3a"), a, r * 0.72, b, { to: g });
    foliage(
      130,
      i % 2 ? ["#3f8f48", "#58a955", "#7cc163"] : ["#4d8f3a", "#6fae45", "#94c95a"],
      (o) => onBall(o, a, r * 0.75, b, r, r * 0.9, r, 0.19),
      g,
      1,
    );
  }
  return { x, z, g, s: 0 };
});
/* tuintafel */
table(white, -9.1, 1.5, -7.9, 3.1, 0.72);
for (const [x, z, b] of [
  [-7.55, 2.3, 1],
  [-9.45, 2.1, -1],
]) {
  const c = M("#4f95ad");
  block(c, x - 0.2, 0.4, z - 0.2, x + 0.2, 0.44, z + 0.2);
  for (const a of [-0.18, 0.15])
    for (const e of [-0.18, 0.15]) block(white, x + a, 0, z + e, x + a + 0.03, 0.4, z + e + 0.03);
  const q = x + b * 0.18;
  block(c, Math.min(q, q + b * 0.03), 0.55, z - 0.2, Math.max(q, q + b * 0.03), 0.9, z + 0.2);
  for (const e of [-0.18, 0.15]) block(white, q - 0.01, 0.42, z + e, q + 0.02, 0.56, z + e + 0.03, { ghost: 1 });
}
/* vijvertje om uit te drinken */
{
  const w = add(
    new T.CircleGeometry(POND.r, 40),
    new T.MeshStandardMaterial({
      color: C("#4fa0c8"),
      roughness: 0.06,
      metalness: 0.15,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    }),
    POND.x,
    0.018,
    POND.z,
    { cast: false },
  );
  w.rotation.x = -Math.PI / 2;
  const bt = add(new T.CircleGeometry(POND.r, 40), M("#1f4a5e"), POND.x, 0.004, POND.z, { cast: false });
  bt.rotation.x = -Math.PI / 2;
  const st = M("#aba49f", { flatShading: true });
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * 6.283,
      s = add(
        new T.DodecahedronGeometry(rnd(0.08, 0.12)),
        st,
        POND.x + Math.cos(a) * (POND.r + 0.06),
        0.03,
        POND.z + Math.sin(a) * (POND.r + 0.06),
      );
    s.scale.y = 0.6;
    s.rotation.y = a;
  }
  for (const [a, b] of [
    [0.22, -0.16],
    [-0.25, 0.2],
  ]) {
    const l = add(new T.CircleGeometry(0.1, 16, 0.3, 5.6), M("#4c9a3f"), POND.x + a, 0.024, POND.z + b, {
      cast: false,
    });
    l.rotation.x = -Math.PI / 2;
  }
}
const KOI = [0, 1, 2].map((i) => {
  const m = new T.Mesh(fishGeo, M(["#ff8a1e", "#fff1df", "#ff5a3c"][i], { roughness: 0.4 }));
  S.add(m);
  return {
    m,
    a: rnd(0, 6.3),
    r: rnd(0.18, 0.42),
    sp: (i % 2 ? 1 : -1) * rnd(0.5, 0.9),
    t: rnd(1, 3),
    vis: 1,
    jump: -1,
    i,
  };
});
function koi(dt) {
  for (const f of KOI) {
    const m = f.m;
    if (f.jump >= 0) {
      f.jump += dt;
      const k = f.jump / 0.9;
      m.position.y = 0.01 + Math.sin(Math.min(1, k) * Math.PI) * 0.38;
      m.rotation.z = k * 7;
      if (k >= 1) {
        f.jump = -1;
        m.rotation.z = 0;
        SND.splash();
        burst(m.position, "#8fd3f0", 6);
      }
      continue;
    }
    f.t -= dt;
    if (f.t < 0) {
      f.vis = !f.vis;
      f.t = f.vis ? rnd(2, 4.5) : rnd(0.8, 2);
    }
    f.a += ((f.sp * dt) / f.r) * 0.35;
    m.position.set(
      POND.x + Math.cos(f.a) * f.r,
      lerp(m.position.y, f.vis ? 0.01 : -0.03, Math.min(1, dt * 4)),
      POND.z + Math.sin(f.a) * f.r,
    );
    m.rotation.set(0, (f.sp > 0 ? Math.PI / 2 : -Math.PI / 2) - f.a, 0);
    if (f.vis && outNow && Math.random() < dt * 0.04) {
      f.jump = 0;
      SND.splash();
    }
  }
}
/* nacht: sterren, vuurvliegjes, egel, motten */
const starM = new T.PointsMaterial({
    fog: false,
    color: 0xffffff,
    size: 2.2,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  }),
  flyM = new T.PointsMaterial({
    color: C("#eaff7a"),
    size: 0.07,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    toneMapped: false,
  });
const stars = new T.Points(
  new T.BufferGeometry().setAttribute(
    "position",
    new T.Float32BufferAttribute(
      Array.from({ length: 260 }, () => {
        const a = rnd(0, 6.3),
          u = rnd(0.12, 1),
          q = Math.sqrt(1 - u * u);
        return [-7 + Math.cos(a) * q * 40, u * 40, -2 + Math.sin(a) * q * 40];
      }).flat(),
      3,
    ),
  ),
  starM,
);
stars.visible = false;
S.add(stars);
const FLYB = Array.from({ length: 40 }, () => [rnd(-19, -7), rnd(0.2, 1.2), rnd(-12, 7), rnd(0, 6.3)]),
  flies = new T.Points(
    new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(new Float32Array(120), 3)),
    flyM,
  );
flies.visible = false;
flies.frustumCulled = false;
S.add(flies);
const EGEL = { p: new T.Vector3(-17, 0, -4), to: new T.Vector3(-17, 0, -4), g: new T.Group(), curl: 0, got: 0, t: 0 };
{
  const g = EGEL.g,
    sp = new T.Mesh(new T.IcosahedronGeometry(0.12, 1), M("#5a4030", { flatShading: true, roughness: 1 }));
  sp.scale.set(1, 0.7, 1.3);
  sp.position.y = 0.08;
  g.add(sp);
  const f = new T.Mesh(new T.ConeGeometry(0.05, 0.12, 10), M("#c8a27a"));
  f.rotation.x = -Math.PI / 2;
  f.position.set(0, 0.06, -0.17);
  g.add(f);
  const n = new T.Mesh(new T.SphereGeometry(0.015, 8, 6), M("#17131c"));
  n.position.set(0, 0.06, -0.23);
  g.add(n);
  EGEL.body = sp;
  g.visible = false;
  S.add(g);
}
const MOTH = [0, 1, 2].map((i) => {
  const g = new T.Group(),
    m = new T.MeshStandardMaterial({ color: C("#d8cbb8"), side: T.DoubleSide, roughness: 1 });
  for (const s of [-1, 1]) {
    const w = new T.Mesh(new T.CircleGeometry(0.022, 8), m);
    w.rotation.x = -Math.PI / 2;
    w.position.x = s * 0.02;
    g.add(w);
  }
  g.visible = false;
  S.add(g);
  return { g, p: new T.Vector3(), a: i * 2.1, away: 0, i, h: 0.03 };
});
const MC = new T.Vector3(1.76, 1.22, -1.25);
/* kolen in de moestuin */
for (let i = 0; i < 4; i++) {
  const x = -18.3 + i * 0.75,
    z = 3.75;
  foliage(
    26,
    ["#8fc979", "#b5dd97", "#6fb35f"],
    (o, k) => {
      const a = k * 2.4,
        r = 0.04 + k * 0.005;
      o.position.set(x + Math.cos(a) * r, 0.12 - k * 0.002, z + Math.sin(a) * r);
      o.rotation.set(0, -a + Math.PI / 2, 0);
      o.rotateX(0.3 + k * 0.03);
      o.scale.setScalar(0.2);
    },
    S,
    1,
  );
}
/* bloemen */
const FL = [];
for (const [s, n] of [
  [SOIL[0], 64],
  [SOIL[1], 26],
])
  for (let i = 0; i < n; i++)
    FL.push({
      x: rnd(s[0] + 0.12, s[2] - 0.12),
      z: rnd(s[1] + 0.12, s[3] - 0.12),
      h: rnd(0.26, 0.56),
      k: rnd(0.8, 1.25),
      y: rnd(0, 6.3),
      b: 0,
      to: 0,
      dx: 1,
      dz: 0,
    });
const petal = [];
for (let i = 0; i < 8; i++) {
  const g = new T.SphereGeometry(1, 6, 5);
  g.scale(0.022, 0.006, 0.012);
  g.translate(0.034, 0, 0);
  g.rotateY((i * Math.PI) / 4);
  petal.push(g);
}
const stemI = new T.InstancedMesh(
    fuse([
      new T.CylinderGeometry(0.005, 0.007, 1, 5).translate(0, 0.5, 0),
      new T.SphereGeometry(1, 6, 4).scale(0.05, 0.05, 0.014).translate(0.045, 0.3, 0),
      new T.SphereGeometry(1, 6, 4).scale(0.05, 0.05, 0.014).translate(-0.045, 0.45, 0),
    ]),
    M("#4c9a3f"),
    FL.length,
  ),
  headI = new T.InstancedMesh(fuse(petal), new T.MeshStandardMaterial({ roughness: 0.7 }), FL.length),
  eyeI = new T.InstancedMesh(new T.SphereGeometry(0.017, 8, 6), M("#ffc21a"), FL.length);
FL.forEach((f, i) => headI.setColorAt(i, C(["#ffffff", "#e4486a", "#ff8a3c", "#b05ad0", "#ffd23f", "#ff9fc0"][i % 6])));
for (const m of [stemI, headI, eyeI]) {
  m.castShadow = true;
  m.frustumCulled = false;
  S.add(m);
}
const Q = new T.Quaternion(),
  V = new T.Vector3(),
  VU = new T.Vector3(0, 1, 0);
function setFlower(f, i) {
  Q.setFromAxisAngle(V.set(f.dz, 0, -f.dx), f.b * 1.4);
  V.set(0, f.h, 0).applyQuaternion(Q);
  const hx = f.x + V.x,
    hy = V.y + 0.012,
    hz = f.z + V.z;
  D3.position.set(f.x, 0, f.z);
  D3.quaternion.copy(Q);
  D3.rotateY(f.y);
  D3.scale.set(1, f.h, 1);
  D3.updateMatrix();
  stemI.setMatrixAt(i, D3.matrix);
  D3.position.set(hx, hy, hz);
  D3.rotateX(0.75);
  D3.scale.setScalar(f.k * 1.35);
  D3.updateMatrix();
  headI.setMatrixAt(i, D3.matrix);
  D3.translateY(0.006);
  D3.updateMatrix();
  eyeI.setMatrixAt(i, D3.matrix);
}
const flUp = () => {
  for (const m of [stemI, headI, eyeI]) m.instanceMatrix.needsUpdate = true;
};
/* vlinders */
const FLY = ["#ff8a3c", "#4fa8e0", "#ffd23f", "#e4486a"].map((c, i) => {
  const g = new T.Group(),
    m = new T.MeshStandardMaterial({ color: C(c), side: T.DoubleSide, emissive: C(c), emissiveIntensity: 0.25 }),
    w = [];
  for (const s of [-1, 1]) {
    const p = new T.Group();
    for (const [a, b, r] of [
      [0.035, -0.015, 0.034],
      [0.028, 0.026, 0.024],
    ]) {
      const q = new T.Mesh(new T.CircleGeometry(r, 14), m);
      q.rotation.x = -Math.PI / 2;
      q.position.set(s * a, 0, b);
      p.add(q);
    }
    g.add(p);
    w.push(p);
  }
  const b = new T.Mesh(new T.SphereGeometry(0.008, 8, 6), M("#2b1a36"));
  b.scale.z = 4;
  g.add(b);
  S.add(g);
  const f = FL[i * 17 + 3];
  return { g, w, p: new T.Vector3(f.x, 0.6, f.z), to: new T.Vector3(f.x, 0.5, f.z), h: 0.06, t: 0, away: 0, i };
});
/* voederhuisje + vogeltjes */
const FEED = { x: -10.8, z: -3.6 },
  PERCH = [
    [FEED.x, 1.71, FEED.z],
    [TREE.x + 2.1, 2.74, TREE.z],
    [TREE.x - 0.9, 4.1, TREE.z - 0.5],
    [-11.5, 1.83, -8.03],
    [-7.5, 1.83, 8.05],
    [-14.5, 1.83, 8.05],
  ];
{
  add(new T.CylinderGeometry(0.035, 0.04, 1.4, 10), M("#7a5238"), FEED.x, 0.7, FEED.z);
  solid(FEED.x - 0.05, 0, FEED.z - 0.05, FEED.x + 0.05, 1.4, FEED.z + 0.05);
  add(new T.BoxGeometry(0.34, 0.03, 0.34), M("#f4c33f"), FEED.x, 1.41, FEED.z);
  for (const [a, b] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ])
    add(new T.CylinderGeometry(0.01, 0.01, 0.16, 6), M("#f4c33f"), FEED.x + a * 0.15, 1.5, FEED.z + b * 0.15);
  const r = add(new T.ConeGeometry(0.29, 0.14, 4), M("#d13f5a"), FEED.x, 1.64, FEED.z);
  r.rotation.y = Math.PI / 4;
  const sd = M("#d9b98e");
  for (let i = 0; i < 14; i++)
    add(new T.SphereGeometry(0.008, 6, 4), sd, FEED.x + rnd(-0.12, 0.12), 1.432, FEED.z + rnd(-0.12, 0.12), {
      cast: false,
    });
  for (let i = 0; i < 40; i++)
    add(new T.SphereGeometry(0.007, 6, 4), sd, FEED.x + rnd(-1, 1), 0.01, FEED.z + rnd(-1, 1), { cast: false });
}
const BIRDS = [
  ["#8a5a3c", "#f08a3c"],
  ["#5b8fd0", "#ffd23f"],
  ["#6b5a4a", "#e4486a"],
].map(([a, b], i) => {
  const g = new T.Group(),
    B = new T.Group();
  g.add(B);
  const ma = M(a),
    mb = M(b),
    ball = (m, x, y, z, sx, sy, sz, to = B) => {
      const o = new T.Mesh(new T.SphereGeometry(1, 14, 10), m);
      o.position.set(x, y, z);
      o.scale.set(sx, sy, sz);
      o.castShadow = true;
      to.add(o);
      return o;
    };
  ball(ma, 0, 0.06, 0, 0.045, 0.042, 0.06);
  ball(mb, 0, 0.05, -0.03, 0.036, 0.032, 0.036);
  const hd = new T.Group();
  hd.position.set(0, 0.1, -0.045);
  B.add(hd);
  ball(ma, 0, 0, 0, 0.032, 0.032, 0.032, hd);
  const bk = new T.Mesh(new T.ConeGeometry(0.009, 0.026, 8), M("#f4a51c"));
  bk.rotation.x = -Math.PI / 2;
  bk.position.set(0, -0.004, -0.04);
  hd.add(bk);
  for (const s of [-1, 1]) ball(M("#17131c", { roughness: 0.2 }), s * 0.02, 0.008, -0.024, 0.006, 0.006, 0.006, hd);
  const tl = new T.Mesh(new T.BoxGeometry(0.04, 0.008, 0.06), ma);
  tl.position.set(0, 0.07, 0.07);
  tl.rotation.x = -0.3;
  B.add(tl);
  const w = [-1, 1].map((s) => {
    const p = new T.Group();
    p.position.set(s * 0.04, 0.075, 0);
    B.add(p);
    ball(ma, s * 0.04, 0, 0, 0.05, 0.008, 0.035, p);
    return p;
  });
  for (const s of [-1, 1]) {
    const l = new T.Mesh(new T.CylinderGeometry(0.003, 0.003, 0.03, 5), M("#f4a51c"));
    l.position.set(s * 0.015, 0.015, 0);
    B.add(l);
  }
  S.add(g);
  const p = new T.Vector3(FEED.x + rnd(-1, 1), 0, FEED.z + rnd(-1, 1));
  return { g, B, hd, w, p, to: p.clone(), st: "grond", t: rnd(0.5, 2), peck: 0, i, yaw: rnd(0, 6), h: 0.1 };
});
function scare(b) {
  b.st = "vlucht";
  const q = PERCH.filter((p) => !BIRDS.some((o) => o !== b && o.to.x == p[0] && o.to.y == p[1])),
    p = q[(Math.random() * q.length) | 0] || PERCH[0];
  b.to.set(p[0], p[1], p[2]);
  SND.tweet();
}
function birds(dt, o, px, pz, sp) {
  for (const b of BIRDS) {
    const d = o ? Math.hypot(b.p.x - px, b.p.z - pz) : 99;
    let fl = 0;
    if (b.st == "grond") {
      b.t -= dt;
      if (b.t < 0) {
        if (Math.random() < 0.55) {
          b.peck = 0.5;
          b.t = rnd(0.6, 1.4);
        } else {
          const a = rnd(0, 6.3),
            r = rnd(0.2, 1.2);
          b.to.set(FEED.x + Math.cos(a) * r, 0, FEED.z + Math.sin(a) * r);
          b.t = rnd(1, 2.2);
        }
      }
      const dx = b.to.x - b.p.x,
        dz = b.to.z - b.p.z,
        l = Math.hypot(dx, dz);
      if (l > 0.03) {
        const s = Math.min(l, dt * 0.55);
        b.p.x += (dx / l) * s;
        b.p.z += (dz / l) * s;
        b.yaw = Math.atan2(-dx, -dz);
      }
      b.peck -= dt;
      b.g.position.set(b.p.x, l > 0.03 ? Math.abs(Math.sin(now * 14 + b.i)) * 0.03 : 0, b.p.z);
      b.hd.rotation.x = b.peck > 0 ? -Math.abs(Math.sin(b.peck * 14)) * 0.9 : 0;
      if (on && ((d < 2.3 && sp > 1.15) || (d < 0.45 && Math.random() < dt * 0.8) || (d < 2.6 && cat.impact > 2)))
        scare(b);
      if (d < 6 && Math.random() < dt * 0.12) SND.bird();
    } else if (b.st == "zit") {
      b.t -= dt;
      b.g.position.copy(b.p);
      b.hd.rotation.x = 0;
      b.yaw += Math.sin(now * 0.7 + b.i) * dt;
      const dg = o ? Math.hypot(FEED.x - px, FEED.z - pz) : 99;
      if (b.t < 0 && dg > 2.4) {
        b.st = "terug";
        const a = rnd(0, 6.3),
          r = rnd(0.2, 1.1);
        b.to.set(FEED.x + Math.cos(a) * r, 0, FEED.z + Math.sin(a) * r);
      }
      if (on && d < 1.2 && sp > 1.3) scare(b);
    } else {
      fl = 1;
      const dx = b.to.x - b.p.x,
        dy = b.to.y - b.p.y,
        dz = b.to.z - b.p.z,
        l = Math.hypot(dx, dy, dz),
        s = Math.min(l, dt * 3.4);
      if (l > 0.02) {
        b.p.x += (dx / l) * s;
        b.p.y += (dy / l) * s;
        b.p.z += (dz / l) * s;
        if (Math.hypot(dx, dz) > 0.05) b.yaw = Math.atan2(-dx, -dz);
      }
      b.g.position.copy(b.p);
      if (l < 0.03) {
        if (b.st == "vlucht") {
          b.st = "zit";
          b.t = rnd(4, 8);
        } else {
          b.st = "grond";
          b.t = rnd(0.5, 1.5);
        }
      }
    }
    b.g.rotation.y = b.yaw;
    const fa = fl ? Math.sin(now * 40 + b.i) * 0.9 : 0;
    b.w[0].rotation.z = fa;
    b.w[1].rotation.z = -fa;
  }
}
/* veldmuizen */
const RAT = [0, 2, 5].map((b) => {
  const g = mouse.g.clone();
  for (const n of ["key", "key2"]) {
    const k = g.getObjectByName(n);
    k && g.remove(k);
  }
  g.children[0].material = M("#a5774f");
  S.add(g);
  g.visible = false;
  return {
    g,
    b,
    to: b,
    p: new T.Vector3(BUSH[b].x, 0, BUSH[b].z),
    v: new T.Vector3(),
    r: 0.05,
    h: 0.07,
    run: false,
    t: 0,
    off: 0,
    rest: 0,
  };
});
/* buurhond */
const ANK = { x: -13, z: -11.65, len: 2.25 },
  BED = { x: -13, z: -10.95 },
  BOT = { x: -12.25, z: -10.35 };
const dog = {
  p: new T.Vector3(BED.x, 0, BED.z),
  w: 0,
  alert: 0,
  awake: 0,
  ear: 6,
  listen: 0,
  bark: 0,
  cool: 0,
  yaw: 0.5,
  g: new T.Group(),
};
let bone = 0;
{
  const r = M("#d13f5a"),
    k = M("#4f95ad");
  block(k, -13.6, 0, -12.85, -12.4, 0.75, -11.75);
  block(M("#241630"), -13.27, 0.02, -11.76, -12.73, 0.55, -11.74, { ghost: 1 });
  for (const s of [-1, 1]) {
    const p = add(new T.BoxGeometry(0.85, 0.06, 1.3), r, -13 + s * 0.33, 0.94, -12.3);
    p.rotation.z = -s * 0.6;
  }
  solid(-13.4, 0.75, -12.85, -12.6, 1, -11.75);
  const b = M("#c58a4e"),
    wt = M("#fff4e2"),
    bl = M("#2b1a26", { roughness: 0.3 }),
    dk = M("#7a4a2a"),
    g = dog.g,
    ball = (m, x, y, z, a, c, d, to) => {
      const o = add(new T.SphereGeometry(1, 20, 14), m, x, y, z, { to });
      o.scale.set(a, c, d);
      return o;
    };
  dog.body = new T.Group();
  g.add(dog.body);
  ball(b, 0, 0, 0, 0.2, 0.17, 0.36, dog.body);
  ball(wt, 0, -0.05, 0.22, 0.15, 0.13, 0.16, dog.body);
  ball(dk, 0.06, 0.1, -0.12, 0.13, 0.09, 0.15, dog.body);
  dog.tail = new T.Group();
  dog.tail.position.set(0, 0.06, -0.33);
  dog.body.add(dog.tail);
  ball(b, 0, 0.05, -0.1, 0.035, 0.035, 0.14, dog.tail).rotation.x = 0.5;
  dog.head = new T.Group();
  g.add(dog.head);
  ball(b, 0, 0, 0, 0.14, 0.13, 0.14, dog.head);
  ball(wt, 0, -0.035, 0.14, 0.075, 0.06, 0.1, dog.head);
  ball(bl, 0, -0.005, 0.235, 0.03, 0.024, 0.02, dog.head);
  dog.eyes = [-1, 1].map((s) => ball(bl, s * 0.055, 0.04, 0.12, 0.018, 0.02, 0.012, dog.head));
  dog.ears = [-1, 1].map((s) => {
    const e = new T.Group();
    e.position.set(s * 0.11, 0.07, 0);
    dog.head.add(e);
    ball(dk, s * 0.02, -0.08, 0, 0.03, 0.1, 0.06, e);
    return e;
  });
  const c = add(new T.TorusGeometry(0.125, 0.02, 8, 20), r, 0, -0.05, -0.1, { to: dog.head });
  c.rotation.x = 0.25;
  dog.legs = [
    [-0.12, 0.22],
    [0.12, 0.22],
    [-0.12, -0.22],
    [0.12, -0.22],
  ].map(([x, z]) => {
    const l = new T.Group();
    l.position.set(x, 0, z);
    g.add(l);
    add(new T.CylinderGeometry(0.045, 0.04, 0.34, 10), b, 0, -0.17, 0, { to: l });
    ball(wt, 0, -0.34, 0.03, 0.052, 0.035, 0.07, l);
    return l;
  });
  g.traverse((m) => {
    m.castShadow = true;
  });
  S.add(g);
  add(new T.CylinderGeometry(0.15, 0.18, 0.08, 24), M("#f4c33f"), BOT.x, 0.04, BOT.z);
  solid(BOT.x - 0.12, 0, BOT.z - 0.12, BOT.x + 0.12, 0.07, BOT.z + 0.12);
}
const chain = new T.InstancedMesh(
  new T.TorusGeometry(0.024, 0.007, 6, 10),
  M("#aeb6bf", { metalness: 0.7, roughness: 0.3 }),
  44,
);
chain.frustumCulled = false;
chain.castShadow = true;
S.add(chain);
const boneG = () => {
  const g = new T.Group(),
    m = M("#fff6e3", { roughness: 0.5 });
  const c = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.17, 12), m);
  c.rotation.z = Math.PI / 2;
  g.add(c);
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const b = new T.Mesh(new T.SphereGeometry(0.028, 12, 10), m);
      b.position.set(s * 0.09, t * 0.02, 0);
      g.add(b);
    }
  return g;
};
const boneW = boneG(),
  boneM = boneG();
boneW.position.set(BOT.x, 0.12, BOT.z);
boneW.rotation.y = 0.6;
boneW.traverse((m) => (m.castShadow = true));
S.add(boneW);
boneM.position.set(0, -0.155, -0.21);
boneM.rotation.z = 0.08;
boneM.visible = false;
PS.add(boneM);
const zz = [0, 1, 2].map((i) => {
  const s = new T.Sprite(
    new T.SpriteMaterial({
      map: tex(64, 64, (g) => {
        g.fillStyle = "#fff";
        g.strokeStyle = "#2b1a36";
        g.lineWidth = 8;
        g.font = '800 52px "Baloo 2",sans-serif';
        g.textAlign = "center";
        g.strokeText("z", 32, 48);
        g.fillText("z", 32, 48);
      }),
      transparent: true,
      depthWrite: false,
    }),
  );
  S.add(s);
  return s;
});
/* graven */
let holes = [],
  pit = null,
  wc = 0;
const dirt = M("#5a3725", { roughness: 1 }),
  dirt2 = M("#83573c", { roughness: 1 });
function clods(x, z, n) {
  for (let i = 0; i < n; i++) {
    const m = new T.Mesh(new T.DodecahedronGeometry(rnd(0.01, 0.024)), i % 2 ? dirt : dirt2);
    m.position.set(x + rnd(-0.08, 0.08), 0.05, z + rnd(-0.08, 0.08));
    S.add(m);
    sparks.push({
      m,
      v: new T.Vector3(Math.sin(cat.yaw) * 1.2 + rnd(-0.7, 0.7), rnd(1, 2.4), Math.cos(cat.yaw) * 1.2 + rnd(-0.7, 0.7)),
      t: 0.75,
    });
  }
}
function dig() {
  const x = cat.p.x - Math.sin(cat.yaw) * 0.27,
    z = cat.p.z - Math.cos(cat.yaw) * 0.27;
  SND.scratch();
  if (!pit || Math.hypot(pit.x - x, pit.z - z) > 0.4) {
    if (pit) S.remove(pit.m);
    const m = new T.Group(),
      h = new T.Mesh(new T.CircleGeometry(0.15, 24), M("#2c1a10"));
    h.rotation.x = -Math.PI / 2;
    h.position.y = 0.02;
    m.add(h);
    for (let i = 0; i < 11; i++) {
      const c = new T.Mesh(new T.DodecahedronGeometry(rnd(0.03, 0.05)), i % 2 ? dirt : dirt2);
      c.position.set(Math.cos(i * 0.571) * 0.16, 0.015, Math.sin(i * 0.571) * 0.16);
      c.castShadow = true;
      m.add(c);
    }
    m.position.set(x, 0, z);
    S.add(m);
    pit = { x, z, m, n: 0 };
  }
  pit.n++;
  pit.m.scale.setScalar(0.35 + pit.n * 0.165);
  clods(pit.x, pit.z, 9);
  if (pit.n == 1) say("Graaf door…", 1.4);
  if (pit.n >= 4) {
    wc = 0.01;
    say(done.wc ? "En nu het grote werk…" : "Niet kijken. Even plassen.", 2.6);
  }
}
function toilet(dt) {
  const was = wc;
  wc += dt;
  const big = (done.wc || 0) >= 1;
  if (!big && was < 0.5 && wc >= 0.5) SND.pee();
  if (big)
    for (const t of [0.7, 1.5, 2.2])
      if (was < t && wc >= t) {
        SND.plop();
        const y = [0.03, 0.062, 0.088][[0.7, 1.5, 2.2].indexOf(t)],
          r = [0.05, 0.036, 0.022][[0.7, 1.5, 2.2].indexOf(t)],
          o = new T.Mesh(new T.SphereGeometry(r, 14, 10), M("#6b3d20", { roughness: 0.5 }));
        o.scale.y = 0.6;
        o.position.y = y;
        pit.m.add(o);
      }
  if (was < 2.9 && wc >= 2.9) {
    SND.scratch();
    clods(pit.x, pit.z, 12);
  }
  if (wc > 3.3) {
    const m = new T.Mesh(new T.SphereGeometry(0.17, 16, 10), dirt2);
    m.scale.y = 0.38;
    m.receiveShadow = m.castShadow = true;
    pit.m.scale.setScalar(1);
    pit.m.add(m);
    holes.push(pit.m);
    pit = null;
    wc = 0;
    kwaad(6, 0.15);
    score("wc", big ? "" : "Netjes afgedekt. Nu nog een keer!");
    if ((done.wc || 0) > 2) say("Netjes afgedekt.");
  }
}
function gardenReset() {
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
  bone = 0;
  boneW.visible = true;
  boneM.visible = false;
  Object.assign(dog, { alert: 0, awake: 0, listen: 0, ear: 6, cool: 0 });
  dog.p.set(BED.x, 0, BED.z);
  RAT.forEach((r, i) => {
    r.b = r.to = [0, 2, 5][i];
    r.run = false;
    r.rest = 0;
    r.p.set(BUSH[r.b].x, 0, BUSH[r.b].z);
  });
  for (const b of FLY) b.away = 0;
}
function wakeDog() {
  if (dog.awake <= 0) {
    dog.bark = 0;
    say(bone == 1 ? "RENNEN!" : "Hij is wakker! Weg hier!", 2.2);
  }
  dog.awake = 5;
  dog.alert = 1;
}
function hitFlowers() {
  const x = cat.p.x - Math.sin(cat.yaw) * 0.35,
    z = cat.p.z - Math.cos(cat.yaw) * 0.35;
  for (const f of FL)
    if (!f.down && Math.hypot(f.x - x, f.z - z) < 0.26)
      bend(f, -Math.sin(cat.yaw) + rnd(-0.5, 0.5), -Math.cos(cat.yaw) + rnd(-0.5, 0.5));
}
function bend(f, x, z) {
  const l = Math.hypot(x, z) || 1;
  f.dx = x / l;
  f.dz = z / l;
  f.to = 1;
  f.down = 1;
  SND.rustle(0.12);
  kwaad(1, 0.03);
  score("bloem");
}
let outNow = null,
  chirp = 2;
function garden(dt, sp) {
  const o = cat.p.x < -6.1,
    px = cat.p.x,
    pz = cat.p.z;
  if (o !== outNow) {
    const first = outNow !== null;
    outNow = o;
    const c = sun.shadow.camera;
    sun.intensity = o ? 1.65 : 2.5;
    R.toneMappingExposure = o ? 0.92 : 1.12;
    if (o) {
      sun.position.set(-26, 8, 2.3);
      sun.target.position.set(-13, 0, -1);
      Object.assign(c, { left: -13, right: 13, top: 9, bottom: -9, far: 48 });
    } else {
      sun.position.set(-14, 8, 3.5);
      sun.target.position.set(-1, 0, 0.2);
      Object.assign(c, { left: -7, right: 7, top: 6, bottom: -6, far: 30 });
    }
    c.updateProjectionMatrix();
    todo();
    if (first) say(o ? "Buiten! Ruikt naar muis." : "Weer binnen.", 2);
  }
  // kattenluik
  const near = Math.abs(px + 6.08) < 0.36 && Math.abs(pz + 2) < 0.26;
  if (near && !flap.on) {
    flap.on = 1;
    flap.d = cat.v.x < 0 ? -1 : 1;
    SND.flap();
  }
  if (!near) flap.on = 0;
  const goal = near ? flap.d * 1.5 : 0;
  flap.v += ((goal - flap.a) * (near ? 260 : 70) - flap.v * (near ? 24 : 5)) * dt;
  flap.a = clamp(flap.a + flap.v * dt, -1.6, 1.6);
  flap.g.rotation.z = flap.a;
  if (o && !calm && (chirp -= dt) < 0) {
    chirp = rnd(1.5, 5);
    SND.bird();
  }
  // struiken
  for (const b of BUSH) {
    const d = Math.hypot(b.x - px, b.z - pz);
    if (d < 0.8 && sp > 0.4) {
      if (b.s < 0.4) SND.rustle(0.3);
      b.s = 1;
    }
    b.s *= Math.exp(-dt * 3);
    b.g.rotation.z = Math.sin(now * 24) * 0.05 * b.s;
    b.g.rotation.x = Math.cos(now * 19) * 0.04 * b.s;
  }
  // veldmuizen
  for (const r of RAT) {
    if (r.rest > 0) {
      r.rest -= dt;
      r.g.visible = false;
      continue;
    }
    const B = BUSH[r.to];
    if (!r.run) {
      r.g.visible = false;
      r.t -= dt;
      if (r.t < 0) {
        r.t = rnd(1.5, 4);
        const b = BUSH[r.b];
        b.s = Math.max(b.s, 0.6);
        if (o && Math.hypot(b.x - px, b.z - pz) < 5) SND.rustle(0.12);
      }
      if (on && o && Math.hypot(r.p.x - px, r.p.z - pz) < 0.95) {
        const c = BUSH.map((b, i) => i).filter(
          (i) => i != r.b && Math.hypot(BUSH[i].x - px, BUSH[i].z - pz) > 3.5 && !RAT.some((q) => q !== r && q.to == i),
        );
        r.to = c[(Math.random() * c.length) | 0];
        if (r.to === undefined) r.to = (r.b + 3) % BUSH.length;
        r.run = true;
        r.t = 9;
        const b = BUSH[r.to],
          a = Math.atan2(b.x - px, b.z - pz);
        r.p.x += Math.sin(a) * 0.7;
        r.p.z += Math.cos(a) * 0.7;
        SND.squeak();
        if (!done.veld) say("Een muis! Erachteraan!", 1.8);
      }
    } else {
      r.t -= dt;
      const dx = B.x - r.p.x,
        dz = B.z - r.p.z,
        d = Math.hypot(dx, dz);
      r.off *= Math.exp(-dt * 1.6);
      const a = Math.atan2(dx, dz) + r.off + Math.sin(now * 3.1 + r.b) * 0.45 * Math.min(1, d / 2),
        s = 2.15;
      r.v.x = Math.sin(a) * s;
      r.v.z = Math.cos(a) * s;
      if (move(r, dt, 0.09)) r.off += (r.off < 0 ? -1 : 1) * dt * 14;
      if (d < 0.35 || r.t < 0) {
        r.run = false;
        r.b = r.to;
        r.p.set(B.x, 0, B.z);
        r.v.set(0, 0, 0);
        r.t = rnd(1, 3);
        B.s = 1;
      }
      r.g.visible = true;
      r.g.position.copy(r.p).y += Math.abs(Math.sin(now * 20)) * 0.015;
      r.g.rotation.y = a + Math.PI;
    }
  }
  // vlinders
  for (const b of FLY) {
    if (b.away > 0) {
      b.away -= dt;
      b.p.y += dt * 1.3;
      if (b.away <= 0) {
        const f = FL[(Math.random() * FL.length) | 0];
        b.p.set(f.x, 1.4, f.z);
      }
    } else {
      b.t -= dt;
      if (b.t < 0) {
        b.t = rnd(1.2, 3);
        const f = FL[(Math.random() * FL.length) | 0];
        b.to.set(clamp(f.x, b.p.x - 2, b.p.x + 2), rnd(0.38, 0.72), clamp(f.z, b.p.z - 2, b.p.z + 2));
      }
      b.p.lerp(b.to, 1 - Math.exp(-dt * 1.1));
    }
    b.g.position.copy(b.p);
    b.g.position.y += Math.sin(now * 5 + b.i) * 0.03;
    b.g.rotation.y = Math.atan2(b.p.x - b.to.x, b.p.z - b.to.z);
    const a = Math.abs(Math.sin(now * (calm ? 3 : 13) + b.i)) * 1.15;
    b.w[0].rotation.z = -a;
    b.w[1].rotation.z = a;
  }
  birds(dt, o, px, pz, sp);
  // bloemen
  let ch = false;
  FL.forEach((f, i) => {
    if (
      !f.down &&
      o &&
      on &&
      sp > 0.5 &&
      cat.p.y < 0.3 &&
      Math.abs(f.x - px) < 0.2 &&
      Math.hypot(f.x - px, f.z - pz) < 0.19
    )
      bend(f, f.x - px + cat.v.x * 0.3, f.z - pz + cat.v.z * 0.3);
    if (f.to - f.b > 0.005) {
      f.b = lerp(f.b, f.to, 1 - Math.exp(-dt * 8));
      setFlower(f, i);
      ch = true;
    }
  });
  if (ch) flUp();
  // boom
  if (on && cat.p.y > 2.3 && Math.abs(px - TREE.x) < 2.6 && Math.abs(pz - TREE.z) < 0.5 && !baas.boom) {
    baas.boom = 1;
    kwaad(5, 0.2);
    score("boom");
  }
  if (o && !done.boom && !garden.tip && Math.hypot(px - TREE.x, pz - TREE.z) < 1.1) {
    garden.tip = 1;
    say("Blijf tegen de stam lopen om te klimmen.", 3);
  }
  if (wc > 0) toilet(dt);
  // hond
  const dd = Math.hypot(dog.p.x - px, dog.p.z - pz),
    yard = o && pz < -8;
  if (dog.awake > 0) {
    dog.awake = yard && dd < 4.5 ? Math.max(dog.awake, 3) : dog.awake - dt;
    dog.cool -= dt;
    let tx = px,
      tz = pz;
    if (!yard) {
      tx = ANK.x;
      tz = ANK.z + 1.6;
    }
    let ax2 = tx - ANK.x,
      az2 = tz - ANK.z,
      l = Math.hypot(ax2, az2);
    if (l > ANK.len) {
      ax2 *= ANK.len / l;
      az2 *= ANK.len / l;
    }
    tx = ANK.x + ax2;
    tz = Math.max(ANK.z + 0.55, ANK.z + az2);
    const mx = tx - dog.p.x,
      mz = tz - dog.p.z,
      ml = Math.hypot(mx, mz),
      st = Math.min(ml, 3.1 * dt * dog.w);
    if (ml > 0.02) {
      dog.p.x += (mx / ml) * st;
      dog.p.z += (mz / ml) * st;
    }
    dog.go = ml > 0.05;
    dog.yaw = Math.atan2(px - dog.p.x, pz - dog.p.z);
    if ((dog.bark -= dt) < 0 && dog.w > 0.5) {
      dog.bark = rnd(0.45, 0.8);
      dog.b = 1;
      SND.bark(clamp(1.3 - dd / 9, 0.15, 1));
    }
    if (yard && dd < 0.62 && dog.cool <= 0 && cat.p.y < 0.7) {
      dog.cool = 1.4;
      const l = dd || 1;
      cat.v.set(((px - dog.p.x) / l) * 5, 3, ((pz - dog.p.z) / l) * 5);
      cat.ground = false;
      air = 1;
      cat.stun = 0.6;
      SND.hiss();
      if (bone == 1) {
        bone = 0;
        boneW.visible = true;
        boneM.visible = false;
        say("Kssss! Kluif kwijt. Sluip opnieuw.", 3);
      } else say("Kssss!", 1.5);
    }
    if (dog.awake <= 0) {
      dog.alert = 0;
      dog.ear = rnd(5, 8);
      if (yard || pz < -6) say("Hij slaapt weer.", 2);
    }
  } else {
    dog.go = false;
    const bx = BED.x - dog.p.x,
      bz = BED.z - dog.p.z;
    dog.p.x += bx * Math.min(1, dt * 2);
    dog.p.z += bz * Math.min(1, dt * 2);
    dog.yaw = lerp(dog.yaw, 0.5, Math.min(1, dt * 2));
    if (on && yard) {
      if ((dog.ear -= dt) < 0 && dd < 5) {
        dog.listen = 1.7;
        dog.ear = rnd(6, 9);
        say("Hij spitst zijn oren. Sta stil!", 1.6);
      }
      dog.listen -= dt;
      const nr = clamp(1.25 - dd / 5, 0, 1);
      let up = Math.max(0, sp - 1) * 0.95 * nr;
      if (dog.listen > 0 && dog.listen < 1.15 && sp > 0.25) up += 0.75 * nr;
      if (has("stil")) up *= 0.5;
      if ((dog.deep = (dog.deep || 0) - dt) > 0) {
        up = 0;
        dog.listen = 0;
      }
      if (cat.impact > 2.2) dog.alert += 0.35 * nr;
      dog.alert = clamp(dog.alert + (up > 0 ? up : -0.16) * dt, 0, 1);
      if (dog.alert >= 1) wakeDog();
    } else dog.alert = Math.max(0, dog.alert - dt * 0.4);
    if (on && yard && bone == 0 && Math.hypot(px - BOT.x, pz - BOT.z) < 0.55) {
      bone = 1;
      boneW.visible = false;
      boneM.visible = true;
      SND.ding();
      say("Hebbes. Nu stilletjes terug naar het gat.", 3);
    }
    if (yard && !garden.t2) {
      garden.t2 = 1;
      say("Sssst. Sluip naar de kluif.", 3);
    }
  }
  if (on && bone == 1 && pz > -7.75) {
    bone = 2;
    boneM.visible = false;
    kwaad(15, 0.35);
    score("hond");
  }
  $("dog").hidden = !(on && yard);
  if (yard) {
    $("dogB").style.width = dog.alert * 100 + "%";
    $("dogT").textContent = dog.awake > 0 ? "Hond is wakker!" : dog.listen > 0 ? "Hond luistert…" : "Hond slaapt";
  }
  dog.w = lerp(dog.w, dog.awake > 0 ? 1 : 0, 1 - Math.exp(-dt * 9));
  dog.b = (dog.b || 0) * Math.exp(-dt * 9);
  const w = dog.w,
    br = Math.sin(now * 1.8) * 0.01 * (1 - w);
  dog.g.position.copy(dog.p);
  dog.g.rotation.y = dog.yaw;
  dog.body.position.y = lerp(0.15, 0.45, w) + br + (dog.go ? Math.abs(Math.sin(now * 14)) * 0.04 : 0);
  dog.body.scale.y = 1 + br * 4;
  dog.head.position.set(lerp(0.1, 0, w), lerp(0.13, 0.66, w) + dog.b * 0.04, lerp(0.42, 0.4, w));
  dog.head.rotation.set(-dog.b * 0.35, lerp(0.5, 0, w), lerp(0.25, 0, w));
  for (const e of dog.eyes) e.scale.y = lerp(0.004, 0.02, w);
  const pr = dog.listen > 0 || w > 0.5 ? 1 : 0;
  dog.ears.forEach((e, i) => {
    e.rotation.z = lerp(e.rotation.z, (i ? 1 : -1) * (pr ? 1.5 : 0.15), Math.min(1, dt * 10));
  });
  dog.legs.forEach((l, i) => {
    l.position.y = lerp(0.06, 0.38, w);
    l.rotation.x = lerp(i < 2 ? -1.5 : 1.4, dog.go ? Math.sin(now * 14 + (i % 3 ? Math.PI : 0)) * 0.6 : 0, w);
  });
  dog.tail.rotation.y = Math.sin(now * (w > 0.5 ? 16 : 1)) * 0.4 * w;
  if (o || dog.w > 0.05 || !garden.c) {
    garden.c = 1;
    const a = V.set(ANK.x, 0.12, ANK.z),
      hx = dog.p.x + Math.sin(dog.yaw) * 0.32,
      hz = dog.p.z + Math.cos(dog.yaw) * 0.32,
      hy = lerp(0.1, 0.55, w);
    for (let i = 0; i < 44; i++) {
      const t = i / 43,
        l = Math.hypot(hx - ANK.x, hz - ANK.z),
        sl = Math.max(0, 1 - l / ANK.len);
      D3.position.set(
        lerp(ANK.x, hx, t) + Math.sin(t * Math.PI * 3) * 0.22 * sl * Math.sin(t * Math.PI),
        Math.max(0.02, lerp(0.12, hy, t) - Math.sin(t * Math.PI) * 0.4 * (sl + 0.15)),
        lerp(ANK.z, hz, t),
      );
      D3.rotation.set(0, dog.yaw + (i % 2 ? 0 : 1.57), i % 2 ? 1.4 : 0);
      D3.scale.setScalar(1);
      D3.updateMatrix();
      chain.setMatrixAt(i, D3.matrix);
    }
    chain.instanceMatrix.needsUpdate = true;
  }
  zz.forEach((s, i) => {
    const t = (now * 0.35 + i / 3) % 1;
    s.visible = dog.w < 0.2 && dog.listen <= 0;
    s.position.set(dog.p.x + 0.35 + t * 0.25, 0.4 + t * 0.7, dog.p.z + 0.4);
    s.scale.setScalar(0.09 + t * 0.13);
    s.material.opacity = Math.sin(t * Math.PI);
  });
}
