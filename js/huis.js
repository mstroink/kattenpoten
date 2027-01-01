/* ---------- Het huis ---------- */
const H = 2.6,
  white = M("#fbf6f2"),
  oak = new T.MeshStandardMaterial({ map: woodT("#c98a4e", "#bd7c42"), roughness: 0.55 }),
  dark = new T.MeshStandardMaterial({ map: woodT("#7b4a30", "#6e4029"), roughness: 0.6 });
{
  const f = new T.MeshStandardMaterial({ map: woodT("#d99a5b", "#c98549"), roughness: 0.5 });
  f.map.repeat.set(4, 4);
  const a = add(new T.PlaneGeometry(8, 8), f, -2, 0, 0);
  a.rotation.x = -Math.PI / 2;
  const k = add(
    new T.PlaneGeometry(4, 8),
    new T.MeshStandardMaterial({
      // geblokte keukentegels met voegen, kleurverschil en een glansje
      map: tex(
        512,
        512,
        (g, w) => {
          const s = w / 4;
          g.fillStyle = "#b9aaa2";
          g.fillRect(0, 0, w, w);
          for (let i = 0; i < 4; i++)
            for (let j = 0; j < 4; j++) {
              const c = tint((i + j) % 2 ? "#fdf4ee" : "#c8434b", rnd(-0.035, 0.035)),
                x = i * s + 3,
                y = j * s + 3,
                q = g.createLinearGradient(x, y, x + s, y + s);
              q.addColorStop(0, tint(c, 0.04));
              q.addColorStop(1, tint(c, -0.03));
              g.fillStyle = q;
              g.fillRect(x, y, s - 6, s - 6);
              g.fillStyle = "#ffffff30";
              g.fillRect(x, y, s - 6, 2);
              g.fillRect(x, y, 2, s - 6);
              g.fillStyle = "#00000022";
              g.fillRect(x, y + s - 8, s - 6, 2);
            }
          grain(g, w, w, 1800, 0.03);
        },
        2.5,
        5,
      ),
      roughness: 0.35,
    }),
    4,
    0,
    0,
  );
  k.rotation.x = -Math.PI / 2;
  // behang: zachte streepjes met visjes
  const wp = (c, d) =>
    new T.MeshStandardMaterial({
      map: tex(
        512,
        512,
        (g, w) => {
          g.fillStyle = c;
          g.fillRect(0, 0, w, w);
          for (let x = 0; x < w; x += 64) {
            g.fillStyle = "#ffffff10";
            g.fillRect(x, 0, 30, w);
            g.fillStyle = "#ffffff1c";
            g.fillRect(x + 30, 0, 2, w);
          }
          for (let i = 0; i < 8; i++)
            for (let j = 0; j < 8; j++) {
              const x = i * 64 + (j % 2 ? 32 : 0) + 16,
                y = j * 64 + 32;
              g.fillStyle = d;
              g.beginPath();
              g.ellipse(x, y, 10, 5.5, 0, 0, 7);
              g.fill();
              g.beginPath();
              g.moveTo(x + 7, y);
              g.lineTo(x + 17, y - 6);
              g.lineTo(x + 17, y + 6);
              g.fill();
              g.fillStyle = "#ffffff55";
              g.beginPath();
              g.arc(x - 5, y - 1.5, 1.6, 0, 7);
              g.fill();
              g.beginPath();
              g.arc(x - 15, y - 9, 2, 0, 7);
              g.arc(x - 19, y - 16, 1.3, 0, 7);
              g.fill();
            }
          grain(g, w, w, 2500, 0.03);
        },
        2,
        1.3,
      ),
      roughness: 0.95,
    });
  const lw = wp("#4f95ad", "#5fa5bd"),
    kw = wp("#f3a79b", "#f7b9ae");
  block(lw, -6, 0, -4.15, 2, H, -4);
  block(kw, 2, 0, -4.15, 6.15, H, -4);
  block(lw, -6, 0, 4, 2, H, 4.15);
  block(kw, 2, 0, 4, 6.15, H, 4.15);
  block(kw, 6, 0, -4, 6.15, H, 4);
  // raamwand
  const wz0 = -1,
    wz1 = 1.7,
    wy0 = 0.55,
    wy1 = 2.25;
  block(lw, -6.15, 0, -4.15, -6, H, -2.5, { ghost: 1 });
  block(lw, -6.15, 2.05, -2.5, -6, H, -1.5, { ghost: 1 });
  block(lw, -6.15, 0, -1.5, -6, H, wz0, { ghost: 1 });
  block(lw, -6.15, 0, wz1, -6, H, 4.15, { ghost: 1 });
  block(lw, -6.15, 0, wz0, -6, wy0, wz1, { ghost: 1 });
  block(lw, -6.15, wy1, wz0, -6, H, wz1, { ghost: 1 });
  solid(-6.2, 0, -4, -6, 5, -2.22);
  solid(-6.2, 0, -1.78, -6, 5, 4.15);
  solid(-6.2, 0.44, -2.22, -6, 5, -1.78);
  for (const z of [wz0, (wz0 + wz1) / 2, wz1]) block(white, -6.12, wy0, z - 0.035, -6.02, wy1, z + 0.035, { ghost: 1 });
  for (const y of [wy0, wy1]) block(white, -6.12, y - 0.035, wz0, -6.02, y + 0.035, wz1, { ghost: 1 });
  block(white, -6, 0.5, wz0 - 0.1, -5.62, 0.56, wz1 + 0.1);
  const cu = cloth("#f4c33f");
  for (const z of [wz0 - 0.18, wz1 + 0.18]) {
    const c = { z, m: [], t: -1, box: [-5.99, 0, z - 0.16, -5.86, 2.45, z + 0.14] };
    for (let i = 0; i < 4; i++) {
      const m = add(new T.CylinderGeometry(0.05, 0.06, 2.1, 10), cu, -5.93 + (i % 2) * 0.03, 1.4, z - 0.13 + i * 0.085);
      m.userData.p = m.position.clone();
      c.m.push(m);
      scratch.push(m);
    }
    boxes.push(c.box);
    CURT.push(c);
  }
  // tussenwand met doorgang
  block(lw, 1.98, 0, -4, 2.06, H, -0.7);
  block(lw, 1.98, 0, 0.8, 2.06, H, 4);
  block(lw, 1.98, 2.05, -0.7, 2.06, H, 0.8);
  block(kw, 2.061, 0, -4, 2.1, H, -0.7, { ghost: 1 });
  block(kw, 2.061, 0, 0.8, 2.1, H, 4, { ghost: 1 });
  for (const z of [-0.7, 0.8]) block(white, 1.94, 0, z - 0.05, 2.14, 2.1, z + 0.05);
  block(white, 1.94, 2.05, -0.75, 2.14, 2.13, 0.85, { ghost: 1 });
  const pl = (x0, z0, x1, z1) => block(white, x0, 0, z0, x1, 0.12, z1, { ghost: 1 });
  pl(-6, -4, 1.98, -3.97);
  pl(-6, 3.97, 1.98, 4);
  pl(-6, -4, -5.97, -2.5);
  pl(-6, -1.5, -5.97, 4);
  pl(1.95, -4, 1.98, -0.75);
  pl(1.95, 0.85, 1.98, 4);
  block(M("#fff9f1"), -6.15, H, -4.15, 6.15, H + 0.12, 4.15);
}
/* kleed en zonnekussen */
const NAP = { x: -4.05, z: 0.05, r: 0.55 };
{
  const rug = add(
    new T.CircleGeometry(1.75, 48),
    new T.MeshStandardMaterial({
      map: tex(512, 512, (g, w) => {
        [
          ["#d9503f", 256],
          ["#fbe6cf", 226],
          ["#d9503f", 206],
          ["#f4b840", 150],
          ["#d9503f", 118],
          ["#fbe6cf", 60],
        ].forEach(([c, r]) => {
          g.fillStyle = c;
          g.beginPath();
          g.arc(256, 256, r, 0, 7);
          g.fill();
        });
        // zigzagrand en stipjes
        g.strokeStyle = "#fbe6cf";
        g.lineWidth = 4;
        g.beginPath();
        for (let i = 0; i <= 72; i++) {
          const a = (i / 72) * Math.PI * 2,
            r = i % 2 ? 176 : 190;
          g.lineTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r);
        }
        g.stroke();
        g.fillStyle = "#d9503f";
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2;
          g.beginPath();
          g.arc(256 + Math.cos(a) * 88, 256 + Math.sin(a) * 88, 7, 0, 7);
          g.fill();
        }
        for (let r = 20; r < 256; r += 6) {
          g.strokeStyle = r % 12 ? "#ffffff0c" : "#0000000e";
          g.lineWidth = 2;
          g.beginPath();
          g.arc(256, 256, r, 0, 7);
          g.stroke();
        }
        grain(g, w, w, 6000, 0.08);
      }),
      roughness: 1,
    }),
    -3.3,
    0.008,
    -0.6,
    { cast: false },
  );
  rug.rotation.x = -Math.PI / 2;
  const p = cloth("#5b3b78");
  const ring = add(new T.TorusGeometry(0.42, 0.1, 14, 36), p, NAP.x, 0.08, NAP.z);
  ring.rotation.x = Math.PI / 2;
  add(new T.CylinderGeometry(0.42, 0.42, 0.06, 32), cloth("#f7dfe6"), NAP.x, 0.05, NAP.z);
  solid(NAP.x - 0.4, 0, NAP.z - 0.4, NAP.x + 0.4, 0.08, NAP.z + 0.4);
}
/* bank */
{
  const s = cloth("#e4684f"),
    c = cloth("#ee7d62"),
    o = { r: 0.05 };
  scratch.push(
    block(s, -5.1, 0.1, -3.95, -2.1, 0.32, -3.02, o),
    block(s, -5.1, 0.1, -3.97, -2.1, 0.92, -3.68, { r: 0.1 }),
    block(s, -5.35, 0.06, -3.97, -5.05, 0.64, -3, { r: 0.09 }),
    block(s, -2.15, 0.06, -3.97, -1.85, 0.64, -3, { r: 0.09 }),
  );
  for (let i = 0; i < 2; i++)
    scratch.push(block(c, -5.04 + i * 1.44, 0.3, -3.72, -3.61 + i * 1.44, 0.46, -3, { r: 0.06 }));
  const k = add(rgeo(0.45, 0.42, 0.14, 0.07), cloth("#f4c33f"), -4.7, 0.66, -3.55);
  k.rotation.set(-0.35, 0.25, 0.1);
  solid(-5.35, 0, -3.97, -1.85, 0.12, -3);
}
/* laptop op de bank */
const LAP = { x: -2.75, y: 0.46, z: -3.3 },
  mail = { i: 0, text: "", sent: 0, k: 0, d: 0 };
const MAILS = [
  { to: "Aan: de baas van het baasje", msg: 'Oeps! Mailtje verstuurd naar de baas van het baasje: "jjjjkkk mrrrauw".' },
  { to: "Aan: Oma", msg: "Oma krijgt een mailtje vol pootjes. Ze vindt het vast lief." },
  { to: "Bestelling: 1000 blikjes tonijn", msg: "BESTELLING GEPLAATST: 1000 blikjes tonijn! Morgen bezorgd." },
  { to: "Aan: de hele klas", msg: 'De hele klas krijgt "fffffffffff". Dat snappen ze vast.' },
  { to: "Bericht aan de buurhond", msg: '"Woef?" De hond leest geen mail.' },
  { to: "Bestelling: krabpaal zo hoog als het huis", msg: "BESTELLING GEPLAATST: een krabpaal tot aan het dak!" },
];
const lapC = document.createElement("canvas");
lapC.width = 256;
lapC.height = 168;
const lapT = new T.CanvasTexture(lapC);
lapT.encoding = T.sRGBEncoding;
function drawMail() {
  const g = lapC.getContext("2d"),
    w = 256,
    h = 168;
  g.fillStyle = "#2b6f9a";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#fff";
  g.fillRect(8, 8, w - 16, h - 16);
  g.fillStyle = "#4f95ad";
  g.fillRect(8, 8, w - 16, 28);
  g.fillStyle = "#fff";
  g.font = '700 14px "Baloo 2",sans-serif';
  g.fillText(MAILS[mail.i].to, 16, 27);
  g.fillStyle = "#2b1a36";
  g.font = "bold 15px monospace";
  const L = [];
  for (let i = 0; i < mail.text.length; i += 24) L.push(mail.text.slice(i, i + 24));
  L.slice(-6).forEach((l, j) => g.fillText(l, 16, 56 + j * 18));
  if (mail.sent > 0) {
    g.fillStyle = "#3f9a50";
    g.fillRect(28, 58, 200, 60);
    g.fillStyle = "#fff";
    g.font = '800 28px "Baloo 2",sans-serif';
    g.textAlign = "center";
    g.fillText("VERSTUURD!", 128, 98);
    g.textAlign = "left";
  } else if (!mail.text) {
    g.fillStyle = "#8a8090";
    g.font = "13px sans-serif";
    g.fillText("Loop over het toetsenbord…", 16, 60);
  }
  lapT.needsUpdate = true;
}
{
  const g = new T.Group();
  g.position.set(LAP.x, LAP.y, LAP.z);
  S.add(g);
  const al = M("#9aa3ad", { metalness: 0.5, roughness: 0.35 });
  add(new T.BoxGeometry(0.32, 0.016, 0.22), al, 0, 0.008, 0, { to: g });
  const kb = add(
    new T.PlaneGeometry(0.28, 0.12),
    new T.MeshStandardMaterial({
      map: tex(128, 56, (q, w, h) => {
        q.fillStyle = "#2b2d33";
        q.fillRect(0, 0, w, h);
        q.fillStyle = "#55585f";
        for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) q.fillRect(3 + c * 10.3, 3 + r * 13, 8.5, 11);
      }),
      roughness: 0.6,
    }),
    0,
    0.0165,
    0.02,
    { to: g, cast: false },
  );
  kb.rotation.x = -Math.PI / 2;
  const sc = new T.Group();
  sc.position.set(0, 0.016, -0.11);
  sc.rotation.x = -0.25;
  g.add(sc);
  add(new T.BoxGeometry(0.32, 0.21, 0.012), al, 0, 0.105, 0, { to: sc });
  add(new T.PlaneGeometry(0.29, 0.19), new T.MeshBasicMaterial({ map: lapT, toneMapped: false }), 0, 0.105, 0.0065, {
    to: sc,
    cast: false,
  });
  solid(LAP.x - 0.16, LAP.y, LAP.z - 0.11, LAP.x + 0.16, LAP.y + 0.016, LAP.z + 0.11);
}
/* fauteuil: bewaard voor later, staat nu niet in het huis. fauteuil(x,z) zet hem neer met de rugleuning naar -z (oude plek: fauteuil(-.4,-3.43)). */
function fauteuil(x, z) {
  const s = cloth("#3e6f88"),
    dx = x + 0.4,
    dz = z + 3.43;
  for (const [x0, y0, z0, x1, y1, z1] of [
    [-0.9, 0.1, -3.8, 0.1, 0.42, -2.95],
    [-0.9, 0.1, -3.92, 0.1, 0.95, -3.68],
    [-1.05, 0.08, -3.9, -0.85, 0.6, -2.95],
    [0.05, 0.08, -3.9, 0.25, 0.6, -2.95],
  ])
    scratch.push(block(s, x0 + dx, y0, z0 + dz, x1 + dx, y1, z1 + dz, { r: 0.07 }));
  solid(-1.05 + dx, 0, -3.9 + dz, 0.25 + dx, 0.1, -2.95 + dz);
}
function table(mat, x0, z0, x1, z1, h, t = 0.05, l = 0.05) {
  block(mat, x0, h - t, z0, x1, h, z1);
  for (const x of [x0 + 0.05, x1 - 0.05 - l])
    for (const z of [z0 + 0.05, z1 - 0.05 - l]) block(mat, x, 0, z, x + l, h - t, z + l);
}
table(oak, -4.1, -2.3, -2.8, -1.6, 0.44);
/* tv-meubel */
block(dark, -3.4, 0.08, 3.5, -1.2, 0.5, 3.97);
for (const x of [-2.7, -2, -1.9]) block(M("#4b2a1b"), x - 0.01, 0.12, 3.485, x + 0.01, 0.46, 3.5, { ghost: 1 });
solid(-3.4, 0, 3.5, -1.2, 0.1, 3.97);
block(M("#17131c", { roughness: 0.25 }), -2.95, 0.58, 3.78, -1.65, 1.3, 3.84);
block(M("#17131c"), -2.5, 0.5, 3.7, -2.1, 0.6, 3.92, { ghost: 1 });
/* kattenboom */
{
  const p = cloth("#d9b98e"),
    g = cloth("#77618c"),
    post = (x, z, y0, y1) => {
      const m = add(
        new T.CylinderGeometry(0.06, 0.06, y1 - y0, 16),
        new T.MeshStandardMaterial({
          map: tex(
            64,
            128,
            (q, w, h) => {
              q.fillStyle = "#d8b07a";
              q.fillRect(0, 0, w, h);
              for (let y = 0; y < h; y += 8) {
                q.fillStyle = "#8f673b";
                q.fillRect(0, y, w, 2);
              }
            },
            1,
            (y1 - y0) * 3,
          ),
          roughness: 1,
        }),
        x,
        (y0 + y1) / 2,
        z,
      );
      solid(x - 0.06, y0, z - 0.06, x + 0.06, y1, z + 0.06);
      scratch.push(m);
      m.userData.post = 1;
    };
  block(g, -5.95, 0, 2.7, -4.75, 0.07, 3.95);
  post(-5, 3, 0.07, 0.5);
  post(-5.7, 3.65, 0.07, 1.55);
  post(-5.0, 3.7, 0.07, 1.0);
  block(g, -5.3, 0.5, 2.7, -4.7, 0.56, 3.3);
  block(g, -5.35, 1, 3.4, -4.7, 1.06, 3.95);
  block(g, -5.97, 1.55, 3.3, -5.4, 1.61, 3.95);
  void p;
}
/* boekenkast + kastje (de boeken op de planken zijn mepbaar, zie spawn) */
const BOOKS = [],
  bookM = ["#e4684f", "#f4c33f", "#4f95ad", "#5b3b78", "#fbe6cf", "#3f8a50", "#d13f5a"].map((c) => M(c));
{
  block(dark, 1.62, 0, -3.9, 1.98, 0.06, -1.85);
  for (const y of [0.45, 0.85, 1.25, 1.65]) block(dark, 1.62, y, -3.9, 1.98, y + 0.03, -1.85, { ghost: 1 });
  block(dark, 1.58, 1.95, -3.95, 1.98, 2, -1.8, { ghost: 1 });
  for (const z of [-3.9, -2.88, -1.89]) block(dark, 1.62, 0, z, 1.98, 1.95, z + 0.04, { ghost: 1 });
  block(M("#4b2a1b"), 1.94, 0, -3.9, 1.98, 1.95, -1.85, { ghost: 1 });
  solid(1.62, 0, -3.9, 1.98, 2, -1.85);
  const pal = ["#e4684f", "#f4c33f", "#4f95ad", "#5b3b78", "#fbe6cf", "#3f8a50", "#d13f5a"].map((c) => M(c));
  for (const y of [0.06])
    for (let z = -3.82; z < -1.96;) {
      const w = rnd(0.03, 0.07),
        h = rnd(0.18, y > 1.6 ? 0.25 : 0.32);
      if (Math.random() > 0.12 && Math.abs(z + 2.86) > 0.07)
        block(pal[(Math.random() * 7) | 0], 1.68, y, z, 1.92, y + h, z + w - 0.004, { ghost: 1, cast: false });
      z += w;
    }
  for (const y of [0.48, 0.88, 1.28, 1.68])
    for (let z = -3.84; z < -1.97;) {
      const w = rnd(0.045, 0.08),
        h = rnd(0.18, y > 1.6 ? 0.24 : 0.3);
      if (Math.abs(z + w / 2 + 2.86) > 0.07 && z + w < -1.9 && Math.random() > 0.06)
        BOOKS.push({ z: z + w / 2, y, w, h, c: (Math.random() * 7) | 0, geo: new T.BoxGeometry(0.2, h, w - 0.004) });
      z += w;
    }
  block(oak, 1.5, 0, -1.72, 1.98, 0.86, -1.0);
  for (const y of [0.28, 0.56]) block(M("#8a5528"), 1.49, y, -1.7, 1.5, y + 0.01, -1.02, { ghost: 1 });
}
/* kartonnen doos */
{
  const k = M("#c69a66", { roughness: 1 }),
    x = 0.7,
    z = 2.45,
    a = 0.36,
    h = 0.34;
  block(k, x - a, 0, z - a, x + a, 0.02, z + a);
  block(k, x - a, 0, z - a, x - a + 0.02, h, z + a);
  block(k, x + a - 0.02, 0, z - a, x + a, h, z + a);
  block(k, x - a, 0, z - a, x + a, h, z - a + 0.02);
  block(k, x - a, 0, z + a - 0.02, x + a, h, z + a);
  const f = add(new T.BoxGeometry(0.7, 0.012, 0.24), k, x, h - 0.05, z - a - 0.1);
  f.rotation.x = -0.7;
  const f2 = add(new T.BoxGeometry(0.24, 0.012, 0.7), k, x - a - 0.1, h - 0.05, z);
  f2.rotation.z = 0.7;
}
/* keuken */
{
  const cab = M("#3b7d94"),
    top = M("#fdf6ee", { roughness: 0.3 }),
    steel = M("#cfd6dc", { roughness: 0.25, metalness: 0.6 });
  block(cab, 2.12, 0, -3.98, 5.2, 0.86, -3.42);
  block(top, 2.12, 0.86, -4, 5.2, 0.9, -3.37);
  for (let i = 0; i < 5; i++) {
    block(M("#4b91a9"), 2.17 + i * 0.61, 0.12, -3.42, 2.72 + i * 0.61, 0.8, -3.405, { ghost: 1 });
    block(steel, 2.6 + i * 0.61, 0.62, -3.405, 2.63 + i * 0.61, 0.74, -3.385, { ghost: 1 });
  }
  block(steel, 3.4, 0.9, -3.85, 4, 0.905, -3.5, { ghost: 1 });
  block(M("#77808a"), 3.45, 0.904, -3.8, 3.95, 0.908, -3.55, { ghost: 1 });
  const kr = add(new T.TorusGeometry(0.1, 0.016, 10, 20, Math.PI), steel, 3.7, 1.08, -3.8);
  kr.rotation.y = Math.PI / 2;
  add(new T.CylinderGeometry(0.018, 0.018, 0.18, 10), steel, 3.7, 0.99, -3.9);
  block(M("#f7e6e0", { roughness: 0.3 }), 5.25, 0.04, -3.97, 5.97, 1.75, -3.3, { r: 0.05 });
  block(steel, 5.32, 0.7, -3.3, 5.35, 1.2, -3.26, { ghost: 1 });
  block(M("#c9b4ae"), 5.26, 0.6, -3.3, 5.96, 0.61, -3.295, { ghost: 1 });
  table(oak, 3.3, 0.2, 4.9, 1.3, 0.74);
  for (const [x, z] of [
    [3.75, -0.15],
    [4.45, 1.65],
  ]) {
    const b = z < 0.5 ? -1 : 1;
    block(M("#f4c33f"), x - 0.2, 0.42, z - 0.2, x + 0.2, 0.46, z + 0.2);
    for (const a of [-0.18, 0.15])
      for (const c of [-0.18, 0.15]) block(oak, x + a, 0, z + c, x + a + 0.03, 0.42, z + c + 0.03);
    const q = z + b * 0.2;
    block(M("#f4c33f"), x - 0.2, 0.62, Math.min(q, q - b * 0.03), x + 0.2, 0.95, Math.max(q, q - b * 0.03));
    for (const a of [-0.18, 0.15]) block(oak, x + a, 0.44, q - 0.02, x + a + 0.03, 0.64, q + 0.01, { ghost: 1 });
  }
}
/* schilderij: deftige vis */
{
  const art = (x, y, z, ry, w, h, d) => {
    const g = new T.Group();
    g.position.set(x, y, z);
    g.rotation.y = ry;
    S.add(g);
    add(new T.BoxGeometry(w + 0.1, h + 0.1, 0.03), M("#f4c33f", { roughness: 0.4 }), 0, 0, 0, { to: g });
    add(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex(256, (256 * h) / w, d) }), 0, 0, 0.017, {
      to: g,
      cast: false,
    });
  };
  const fish = (g, x, y, s, c) => {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(x, y, s, s * 0.55, 0, 0, 7);
    g.fill();
    g.beginPath();
    g.moveTo(x + s * 0.8, y);
    g.lineTo(x + s * 1.5, y - s * 0.5);
    g.lineTo(x + s * 1.5, y + s * 0.5);
    g.fill();
    g.fillStyle = "#fff";
    g.beginPath();
    g.arc(x - s * 0.5, y - s * 0.12, s * 0.16, 0, 7);
    g.fill();
    g.fillStyle = "#2b1a36";
    g.beginPath();
    g.arc(x - s * 0.53, y - s * 0.12, s * 0.08, 0, 7);
    g.fill();
  };
  art(-3.6, 1.6, -3.98, 0, 1.2, 0.7, (g, w, h) => {
    g.fillStyle = "#2f5f7c";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#ffffff22";
    g.beginPath();
    g.arc(120, 70, 58, 0, 7);
    g.fill();
    fish(g, 115, 80, 52, "#f08a3c");
    g.fillStyle = "#2b1a36";
    g.fillRect(70, 28, 44, 22);
    g.fillRect(58, 48, 68, 6);
  });
  art(5.98, 1.5, 1, -Math.PI / 2, 0.6, 0.6, (g, w, h) => {
    g.fillStyle = "#fbe6cf";
    g.fillRect(0, 0, w, h);
    fish(g, 100, 80, 38, "#d13f5a");
    fish(g, 130, 170, 46, "#4f95ad");
  });
}
/* staande plant */
function leaves(to, n, r, h, c) {
  const g = new T.SphereGeometry(1, 10, 8),
    m = M(c),
    m2 = M("#6fb35f");
  for (let i = 0; i < n; i++) {
    const a = i * 2.4,
      l = add(g, i % 3 ? m : m2, Math.cos(a) * r * 0.5, h * (0.35 + 0.6 * (i / n)), Math.sin(a) * r * 0.5, { to });
    l.scale.set(r * 0.55, r * 0.09, r * 0.2);
    l.rotation.set(0, -a, 0.75 - (0.5 * i) / n);
  }
}
{
  const g = new T.Group();
  g.position.set(5.6, 0, 2.5);
  S.add(g);
  add(new T.CylinderGeometry(0.2, 0.15, 0.34, 20), M("#fbf6f2"), 0, 0.17, 0, { to: g });
  leaves(g, 16, 0.75, 1.35, "#3f8a50");
  add(new T.CylinderGeometry(0.02, 0.03, 1, 8), M("#6b4a2c"), 0, 0.7, 0, { to: g });
  solid(5.4, 0, 2.3, 5.8, 0.34, 2.7);
}
/* voerbak */
const BOWL = { x: 5.4, z: 3.35 };
let kibble = [];
{
  const m = add(
    new T.LatheGeometry(
      [
        [0.0, 0.02],
        [0.1, 0.02],
        [0.13, 0.08],
        [0.15, 0.08],
        [0.17, 0],
        [0, 0],
      ].map((p) => new T.Vector2(...p)),
      28,
    ),
    M("#d13f5a", { roughness: 0.3, side: T.DoubleSide }),
    BOWL.x,
    0,
    BOWL.z,
  );
  solid(BOWL.x - 0.12, 0, BOWL.z - 0.12, BOWL.x + 0.12, 0.06, BOWL.z + 0.12);
  const mat = block(M("#4f95ad"), BOWL.x - 0.35, 0, BOWL.z - 0.28, BOWL.x + 0.35, 0.008, BOWL.z + 0.28, { ghost: 1 });
}
/* waterbak */
const WATER = { x: 4.84, z: 3.5 };
{
  add(
    new T.LatheGeometry(
      [
        [0.0, 0.02],
        [0.1, 0.02],
        [0.13, 0.08],
        [0.15, 0.08],
        [0.17, 0],
        [0, 0],
      ].map((p) => new T.Vector2(...p)),
      28,
    ),
    M("#f4c33f", { roughness: 0.3, side: T.DoubleSide }),
    WATER.x,
    0,
    WATER.z,
  );
  solid(WATER.x - 0.12, 0, WATER.z - 0.12, WATER.x + 0.12, 0.06, WATER.z + 0.12);
  const w = add(
    new T.CircleGeometry(0.125, 28),
    M("#7cc6e8", { roughness: 0.05, metalness: 0.1 }),
    WATER.x,
    0.062,
    WATER.z,
    { cast: false },
  );
  w.rotation.x = -Math.PI / 2;
}
/* slaapplekken: kussen in de zon, doos, bank, top van de kattenboom (+ luxe mand uit de winkel) */
const SPOTS = [
  { x: NAP.x, z: NAP.z, r: NAP.r, y: 0, zon: 1, rate: 0.1 },
  { x: 0.7, z: 2.45, r: 0.3, y: 0, rate: 0.05 },
  { x: -3.6, z: -3.36, r: 1.45, y: 0.46, rate: 0.07 },
  { x: -5.68, z: 3.62, r: 0.32, y: 1.61, rate: 0.07 },
];
const MAND = { x: 3.05, z: 3.42 };
function placeMand() {
  if (placeMand.done) return;
  placeMand.done = 1;
  const ring = add(new T.TorusGeometry(0.36, 0.11, 14, 36), cloth("#d13f5a"), MAND.x, 0.1, MAND.z);
  ring.rotation.x = Math.PI / 2;
  add(new T.CylinderGeometry(0.36, 0.38, 0.07, 32), cloth("#fff1df"), MAND.x, 0.05, MAND.z);
  solid(MAND.x - 0.36, 0, MAND.z - 0.36, MAND.x + 0.36, 0.08, MAND.z + 0.36);
  SPOTS.push({ x: MAND.x, z: MAND.z, r: 0.4, y: 0, rate: 0.18 });
}
if (has("mand")) placeMand();
/* dozen: hoe kleiner, hoe meer muntjes */
const DOZEN = [
  { x: 0.7, z: 2.45, a: 0.36, b: 0.36, c: 3, s: "Een doos! Mijn doos." },
  { x: 1.5, z: 2.3, a: 0.25, b: 0.25, h: 0.26, c: 6, s: "Lekker, een doosje." },
  { x: 5.3, z: -1.3, a: 0.17, b: 0.17, h: 0.17, c: 10, s: "Past nét!" },
  { x: -5.0, z: 1.55, a: 0.1, b: 0.15, h: 0.1, c: 15, s: "PAST PRECIES!!! (bijna)" },
];
{
  const k = M("#c69a66", { roughness: 1 });
  for (const d of DOZEN)
    if (d.h) {
      const { x, z, a, b, h } = d,
        o = { ghost: 1 };
      block(k, x - a, 0, z - b, x + a, 0.015, z + b, o);
      block(k, x - a, 0, z - b, x - a + 0.012, h, z + b, o);
      block(k, x + a - 0.012, 0, z - b, x + a, h, z + b, o);
      block(k, x - a, 0, z - b, x + a, h, z - b + 0.012, o);
      block(k, x - a, 0, z + b - 0.012, x + a, h, z + b, o);
      const f = add(new T.BoxGeometry(a * 2, 0.008, b * 0.7), k, x, h - 0.02, z - b - b * 0.3);
      f.rotation.x = -0.8;
      SPOTS.push({ x, z, r: Math.min(a, b) + 0.04, y: 0, rate: 0.06 });
    }
}
/* piano: loop over de toetsen */
const PIANO = { x0: -0.9, x1: 0.36, n: 21, keys: [], ph: 0, cnt: 0, pd: 0 };
{
  const bk = M("#2b1a26", { roughness: 0.35 }),
    wt = M("#fffdf6", { roughness: 0.4 }),
    bl = M("#17131c", { roughness: 0.3 }),
    w = (PIANO.x1 - PIANO.x0) / PIANO.n;
  block(bk, -0.92, 0, -3.97, 0.38, 1.15, -3.56);
  block(bk, -0.94, 1.15, -3.99, 0.4, 1.2, -3.5, { ghost: 1 });
  block(bk, -0.92, 0.62, -3.56, -0.88, 0.78, -3.28);
  block(bk, 0.34, 0.62, -3.56, 0.38, 0.78, -3.28);
  block(bk, -0.9, 0.62, -3.56, 0.36, 0.68, -3.3, { ghost: 1 });
  solid(-0.9, 0.6, -3.56, 0.36, 0.72, -3.28);
  block(bk, -0.91, 0, -3.34, -0.86, 0.62, -3.29);
  block(bk, 0.32, 0, -3.34, 0.37, 0.62, -3.29);
  block(bk, -0.72, 0.85, -3.58, 0.18, 1.1, -3.55, { ghost: 1 });
  add(
    new T.PlaneGeometry(0.5, 0.22),
    new T.MeshStandardMaterial({
      map: tex(128, 64, (g, W, H) => {
        g.fillStyle = "#fffaf0";
        g.fillRect(0, 0, W, H);
        g.strokeStyle = "#2b1a36";
        for (let r = 0; r < 2; r++)
          for (let l = 0; l < 5; l++) {
            g.fillRect(4, 8 + r * 28 + l * 4, W - 8, 1);
          }
        g.fillStyle = "#2b1a36";
        for (let i = 0; i < 14; i++) {
          g.beginPath();
          g.arc(10 + i * 8.5, 10 + r2(i) * 16, 2.4, 0, 7);
          g.fill();
        }
        function r2(i) {
          return ((i * 7) % 5) / 5 + (i % 2);
        }
      }),
      roughness: 0.9,
    }),
    -0.27,
    0.98,
    -3.545,
    { cast: false },
  );
  for (let i = 0; i < PIANO.n; i++)
    PIANO.keys.push(
      add(new T.BoxGeometry(w - 0.004, 0.03, 0.2), wt, PIANO.x0 + w * (i + 0.5), 0.695, -3.42, { cast: false }),
    );
  for (let i = 0; i < PIANO.n - 1; i++)
    if ([0, 1, 3, 4, 5].includes(i % 7))
      add(new T.BoxGeometry(w * 0.55, 0.03, 0.11), bl, PIANO.x0 + w * (i + 1), 0.715, -3.48, { cast: false });
}
/* robotstofzuiger: rijdt rond, zuigt scherven op, je kunt erop meerijden */
const ROBO = {
  p: new T.Vector3(-0.3, 0, 1.2),
  v: new T.Vector3(),
  r: 0.16,
  h: 0.09,
  a: rnd(0, 6.3),
  t: 2,
  g: new T.Group(),
  box: [0, 0, 0, 0, 0, 0],
  ride: 0,
  hum: 0,
  said: 0,
};
{
  const g = ROBO.g;
  add(new T.CylinderGeometry(0.17, 0.17, 0.07, 28), M("#3a3d44", { roughness: 0.4 }), 0, 0.045, 0, { to: g });
  add(new T.CylinderGeometry(0.15, 0.15, 0.012, 28), M("#5c6068", { roughness: 0.3, metalness: 0.3 }), 0, 0.085, 0, {
    to: g,
    cast: false,
  });
  const ring = add(
    new T.TorusGeometry(0.06, 0.008, 8, 24),
    new T.MeshBasicMaterial({ color: C("#4fd8ff"), toneMapped: false }),
    0,
    0.092,
    0,
    { to: g, cast: false },
  );
  ring.rotation.x = Math.PI / 2;
  add(new T.BoxGeometry(0.22, 0.035, 0.03), M("#22252a"), 0, 0.03, -0.16, { to: g, cast: false });
  S.add(g);
  boxes.push(ROBO.box);
}
/* de dikke rode buurkater */
const RIV = {
    st: "weg",
    t: 60,
    p: new T.Vector3(-6.6, 0, -2),
    wp: 0,
    g: new T.Group(),
    eat: 0,
    friend: 0,
    yaw: 0,
    k: 0,
    legs: [],
  },
  RWP = [
    [-6.6, -2],
    [-5.4, -2],
    [1.6, 0.05],
    [4.95, 2.95],
  ];
{
  const g = RIV.g,
    o = M("#e8863a"),
    d = M("#b85a1c"),
    w = M("#fff1df"),
    ball = (m, x, y, z, a, b, c, to = g) => {
      const q = add(new T.SphereGeometry(1, 16, 12), m, x, y, z, { to });
      q.scale.set(a, b, c);
      return q;
    };
  ball(o, 0, 0.2, 0, 0.14, 0.13, 0.25);
  ball(d, 0, 0.29, 0.02, 0.09, 0.04, 0.18);
  ball(w, 0, 0.16, -0.15, 0.09, 0.08, 0.09);
  const hd = new T.Group();
  hd.position.set(0, 0.32, -0.24);
  g.add(hd);
  ball(o, 0, 0, 0, 0.11, 0.1, 0.1, hd);
  ball(w, 0, -0.03, -0.07, 0.06, 0.045, 0.05, hd);
  for (const s of [-1, 1]) {
    const e = add(new T.ConeGeometry(0.04, 0.08, 4), o, s * 0.06, 0.09, 0, { to: hd });
    e.rotation.z = -s * 0.3;
    const y = ball(M("#c8e04a", { roughness: 0.2 }), s * 0.04, 0.02, -0.085, 0.022, 0.024, 0.012, hd);
    ball(M("#17131c"), s * 0.04, 0.02, -0.094, 0.006, 0.018, 0.006, hd);
  }
  ball(M("#ff9fb0"), 0, -0.015, -0.105, 0.014, 0.01, 0.01, hd);
  const tl = add(new T.CylinderGeometry(0.025, 0.02, 0.32, 8), o, 0, 0.3, 0.3, { to: g });
  tl.rotation.x = 0.7;
  for (const [x, z] of [
    [-0.07, -0.15],
    [0.07, -0.15],
    [-0.07, 0.15],
    [0.07, 0.15],
  ]) {
    const l = new T.Group();
    l.position.set(x, 0.14, z);
    g.add(l);
    add(new T.CylinderGeometry(0.03, 0.028, 0.14, 8), o, 0, -0.07, 0, { to: l });
    RIV.legs.push(l);
  }
  g.visible = false;
  S.add(g);
}
/* toverspiegel: laat je kattenkop met hoedje zien */
const mirC = document.createElement("canvas");
mirC.width = mirC.height = 256;
const mirT = new T.CanvasTexture(mirC);
mirT.encoding = T.sRGBEncoding;
{
  block(M("#f4c33f", { roughness: 0.4 }), 1.94, 0.04, 1.22, 1.98, 0.82, 1.78, { ghost: 1 });
  const m = add(
    new T.PlaneGeometry(0.5, 0.72),
    new T.MeshBasicMaterial({ map: mirT, toneMapped: false }),
    1.935,
    0.43,
    1.5,
    { cast: false },
  );
  m.rotation.y = -Math.PI / 2;
}
const noteF = (i) => 130.81 * Math.pow(2, (12 * Math.floor(i / 7) + [0, 2, 4, 5, 7, 9, 11][i % 7]) / 12);
function playKey(i, v) {
  if (PIANO.cnt >= 99) badge("piano");
  i = clamp(i, 0, PIANO.n - 1);
  SND.piano(noteF(i), v);
  const k = PIANO.keys[i];
  k.position.y = 0.683;
  k.userData.t = 0.15;
  PIANO.cnt++;
  score("piano");
  if (PIANO.cnt % 3 == 0) kwaad(1, 0.03);
  if (PIANO.cnt % 4 == 0) boem(["♪", "♫", "♩"][(Math.random() * 3) | 0]);
}
/* stof in het zonlicht */
const dust = new T.Points(
  new T.BufferGeometry().setAttribute(
    "position",
    new T.Float32BufferAttribute(
      Array.from({ length: 240 }, (_, i) =>
        i % 3 == 0 ? rnd(-5.7, -2.5) : i % 3 == 1 ? rnd(0.1, 1.7) : rnd(-1.4, 1.4),
      ),
      3,
    ),
  ),
  new T.PointsMaterial({ color: C("#fff0c4"), size: 0.012, transparent: true, opacity: 0.75, depthWrite: false }),
);
S.add(dust);

/* ---------- Botsingen ---------- */
function hits(x, y, z, r, h) {
  for (const b of boxes)
    if (
      x + r > b[0] &&
      x - r < b[3] &&
      z + r > b[2] &&
      z - r < b[5] &&
      y + h > b[1] + 0.001 &&
      y < b[4] - 0.001 &&
      !(b[6] && y < b[4] - 0.1)
    )
      return b;
  return null;
}
function move(b, dt, step) {
  // b: {p,v,r,h,ground}
  let bump = false;
  for (const a of ["x", "z"]) {
    const o = b.p[a];
    b.p[a] += b.v[a] * dt;
    const k = hits(b.p.x, b.p.y, b.p.z, b.r, b.h);
    if (k) {
      const up = k[4] - b.p.y;
      if (up > 0 && up <= step && !hits(b.p.x, k[4] + 0.002, b.p.z, b.r, b.h)) {
        b.p.y = k[4] + 0.001;
        if (b.v.y < 0) b.v.y = 0;
      } else {
        b.p[a] = o;
        bump = true;
        if (b.bounce) b.v[a] *= -0.3;
      }
    }
  }
  const was = b.p.y;
  b.v.y -= SET.zwaartekracht * dt;
  b.p.y += b.v.y * dt;
  b.ground = false;
  b.impact = 0;
  const k = hits(b.p.x, b.p.y, b.p.z, b.r, b.h);
  if (k) {
    if (b.v.y <= 0) {
      let t = k[4];
      for (const q of boxes)
        if (
          b.p.x + b.r > q[0] &&
          b.p.x - b.r < q[3] &&
          b.p.z + b.r > q[2] &&
          b.p.z - b.r < q[5] &&
          q[4] <= was + 0.06 &&
          q[4] > t
        )
          t = q[4];
      if (t <= was + 0.06) {
        b.p.y = t;
        b.impact = -b.v.y;
        b.v.y = 0;
        b.ground = true;
      } else {
        b.p.y = was;
        b.v.y = 0;
      }
    } else {
      b.p.y = was;
      b.v.y = 0;
    }
  }
  if (b.p.y <= 0) {
    b.p.y = 0;
    if (b.v.y < 0) {
      b.impact = Math.max(b.impact, -b.v.y);
      b.v.y = 0;
    }
    b.ground = true;
  }
  b.p.x = clamp(b.p.x, -19.98 + b.r, 5.98 - b.r);
  if (b.p.x > -6) b.p.z = clamp(b.p.z, -3.98 + b.r, 3.98 - b.r);
  else b.p.z = clamp(b.p.z, -12.98 + b.r, 7.98 - b.r);
  return bump;
}
