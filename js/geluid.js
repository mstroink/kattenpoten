/* ---------- Geluid (zelf gemaakt, geen bestanden) ---------- */
let AC = null,
  out = null,
  muted = false,
  purr = null;
function wake() {
  if (!AC)
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      out = AC.createGain();
      out.gain.value = muted ? 0 : 0.8;
      out.connect(AC.destination);
      const b = AC.createBuffer(1, AC.sampleRate, AC.sampleRate),
        d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      AC.nz = b;
      const o = AC.createOscillator(),
        f = AC.createBiquadFilter(),
        l = AC.createOscillator(),
        lg = AC.createGain(),
        am = AC.createGain();
      purr = AC.createGain();
      purr.gain.value = 0;
      o.type = "sawtooth";
      o.frequency.value = 52;
      f.type = "lowpass";
      f.frequency.value = 240;
      l.frequency.value = 24;
      lg.gain.value = 0.5;
      am.gain.value = 0.5;
      l.connect(lg).connect(am.gain);
      o.connect(f).connect(am).connect(purr).connect(out);
      o.start();
      l.start();
    } catch (e) {
      AC = null;
    }
  if (AC && AC.state != "running") AC.resume().catch(() => {});
}
function env(g, t, a, d, v) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
}
function noise(freq, q, dur, v, type = "bandpass", at = 0) {
  if (!AC) return;
  const t = AC.currentTime + at,
    s = AC.createBufferSource(),
    f = AC.createBiquadFilter(),
    g = AC.createGain();
  s.buffer = AC.nz;
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  env(g, t, 0.004, dur, v);
  s.connect(f).connect(g).connect(out);
  s.start(t, Math.random() * 0.5);
  s.stop(t + dur + 0.05);
}
function tone(f0, f1, dur, v, type = "sine", at = 0) {
  if (!AC) return;
  const t = AC.currentTime + at,
    o = AC.createOscillator(),
    g = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  env(g, t, 0.008, dur, v);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.06);
}
const SND = {
  meow() {
    if (!AC) return;
    const t = AC.currentTime,
      d = rnd(0.55, 0.8),
      b = rnd(430, 540),
      o = AC.createOscillator(),
      g = AC.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(b * 0.85, t);
    o.frequency.linearRampToValueAtTime(b * 1.45, t + d * 0.35);
    o.frequency.linearRampToValueAtTime(b * 0.8, t + d);
    env(g, t, 0.07, d, 0.4);
    for (const [a, c, e, q, v] of [
      [500, 1150, 600, 5, 1],
      [2100, 1500, 900, 7, 0.6],
    ]) {
      const f = AC.createBiquadFilter(),
        k = AC.createGain();
      f.type = "bandpass";
      f.Q.value = q;
      f.frequency.setValueAtTime(a, t);
      f.frequency.linearRampToValueAtTime(c, t + d * 0.4);
      f.frequency.linearRampToValueAtTime(e, t + d);
      k.gain.value = v;
      o.connect(f).connect(k).connect(g);
    }
    g.connect(out);
    o.start(t);
    o.stop(t + d + 0.15);
  },
  swipe() {
    noise(900, 0.8, 0.12, 0.25);
  },
  pat() {
    noise(180, 1, 0.07, 0.5, "lowpass");
  },
  step() {
    noise(240, 1, 0.04, 0.12, "lowpass");
  },
  crash() {
    noise(3500, 0.6, 0.35, 0.6, "highpass");
    for (let i = 0; i < 6; i++) tone(rnd(1800, 5200), rnd(1500, 4000), rnd(0.08, 0.3), 0.09, "sine", rnd(0, 0.15));
  },
  thud() {
    tone(150, 60, 0.14, 0.5);
    noise(300, 1, 0.08, 0.3, "lowpass");
  },
  scratch() {
    for (let i = 0; i < 3; i++) noise(1700 + i * 300, 2, 0.09, 0.45, "bandpass", i * 0.06);
  },
  flap() {
    noise(420, 1.5, 0.09, 0.5);
    noise(300, 1.5, 0.07, 0.3, "bandpass", 0.16);
    noise(260, 1.5, 0.06, 0.18, "bandpass", 0.3);
  },
  rustle(v) {
    for (let i = 0; i < 4; i++) noise(rnd(3000, 5200), 0.7, rnd(0.05, 0.12), v, "bandpass", i * 0.05);
  },
  bird() {
    const b = rnd(2300, 3300),
      n = (2 + Math.random() * 3) | 0;
    for (let i = 0; i < n; i++) tone(b * rnd(0.9, 1.15), b * rnd(1, 1.35), 0.07, 0.035, "sine", i * 0.13);
  },
  bark(v) {
    tone(330, 150, 0.13, 0.5 * v, "sawtooth");
    noise(700, 1.2, 0.13, 0.7 * v);
    tone(300, 130, 0.12, 0.4 * v, "sawtooth", 0.2);
    noise(650, 1.2, 0.11, 0.5 * v, "bandpass", 0.2);
  },
  hiss() {
    noise(5200, 0.6, 0.55, 0.55, "highpass");
  },
  pee() {
    noise(2400, 1.4, 2, 0.16);
    noise(1500, 2, 2, 0.1);
  },
  plop() {
    tone(420, 120, 0.1, 0.45);
    noise(500, 2, 0.05, 0.2, "bandpass", 0.03);
  },
  squeak() {
    tone(1700, 2700, 0.08, 0.16, "triangle");
    tone(2300, 1500, 0.1, 0.13, "triangle", 0.09);
  },
  munch() {
    noise(1300, 1.5, 0.06, 0.4);
    noise(700, 1.5, 0.06, 0.35, "bandpass", 0.08);
  },
  car() {
    tone(70, 95, 1.6, 0.25, "sawtooth");
    noise(200, 0.7, 1.6, 0.25, "lowpass");
  },
  keys() {
    for (let i = 0; i < 6; i++) tone(rnd(3500, 6000), rnd(3000, 5500), 0.05, 0.06, "triangle", i * 0.07 + rnd(0, 0.03));
  },
  door() {
    tone(110, 55, 0.25, 0.5);
    noise(250, 1, 0.2, 0.4, "lowpass", 0.02);
  },
  lap() {
    noise(1100, 3, 0.05, 0.25);
  },
  coin() {
    tone(1320, 1320, 0.06, 0.07, "square");
    tone(1760, 1760, 0.14, 0.07, "square", 0.06);
  },
  foei() {
    tone(260, 200, 0.22, 0.3, "sawtooth");
    tone(240, 170, 0.3, 0.3, "sawtooth", 0.3);
  },
  love() {
    tone(500, 700, 0.18, 0.2, "triangle");
    tone(650, 900, 0.25, 0.2, "triangle", 0.2);
  },
  clang() {
    for (const f of [620, 930, 1480]) tone(f, f * 0.98, 0.6, 0.11, "triangle");
    noise(4000, 1, 0.15, 0.2, "highpass");
  },
  splash() {
    noise(900, 0.7, 0.35, 0.45, "lowpass");
    noise(2500, 1, 0.25, 0.2, "bandpass", 0.05);
  },
  type() {
    for (let i = 0; i < 3; i++) noise(rnd(2500, 4000), 3, 0.02, 0.25, "bandpass", i * 0.035);
  },
  tweet() {
    for (let i = 0; i < 5; i++) tone(rnd(3000, 4200), rnd(2200, 3000), 0.05, 0.06, "sine", i * 0.06);
    noise(600, 1, 0.3, 0.15, "bandpass");
  },
  trip() {
    const n = [523, 587, 659, 784, 880, 1047, 1175][(Math.random() * 7) | 0];
    tone(n, n * rnd(0.98, 1.03), 0.16, 0.05, "triangle");
  },
  combo(n) {
    const f = 440 * Math.pow(2, Math.min(n, 16) / 12);
    tone(f, f, 0.08, 0.09, "square");
  },
  rip() {
    for (let i = 0; i < 6; i++) noise(rnd(1500, 3800), 1.2, 0.08, 0.35, "bandpass", i * 0.05);
  },
  piano(f, v = 0.2) {
    tone(f, f * 0.999, 0.8, v, "triangle");
    tone(f * 2, f * 2, 0.35, v * 0.25, "sine");
  },
  jingle() {
    for (let i = 0; i < 10; i++) tone(rnd(2000, 3300), rnd(1900, 3100), 0.12, 0.06, "triangle", i * 0.05);
  },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.28, 0.2, "triangle", i * 0.09));
  },
  ding() {
    tone(880, 880, 0.14, 0.17, "triangle");
    tone(1320, 1320, 0.25, 0.17, "triangle", 0.08);
  },
};
$("mute").onclick = () => {
  muted = !muted;
  if (out) out.gain.value = muted ? 0 : 0.8;
  $("mute").textContent = muted ? "🔇" : "🔊";
  $("mute").setAttribute("aria-label", muted ? "Geluid aan" : "Geluid uit");
};
