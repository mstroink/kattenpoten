/* ---------- De spellus ---------- */
function tick(dt) {
  now += dt;
  const [ax, ay, rx, ry] = pad();
  // lopen
  let mx = stick.x + ax + (key.KeyD ? 1 : 0) - (key.KeyA ? 1 : 0),
    mz = stick.y + ay + (key.KeyS || key.ArrowDown ? 1 : 0) - (key.KeyW || key.ArrowUp ? 1 : 0);
  const tr = (key.ArrowRight ? 1 : 0) - (key.ArrowLeft ? 1 : 0);
  if (on && (tr || rx || ry)) {
    cat.yaw -= (tr * 2.1 + rx * 2.8) * dt;
    cat.pitch = clamp(cat.pitch - ry * 2 * dt, -1.25, 1.2);
    wokeUp();
  }
  if (cat.stun > 0) cat.stun -= dt;
  if (!on || eat > 0 || wc > 0 || cat.stun > 0 || baas.blink > 0) {
    mx = mz = 0;
  }
  const l = Math.hypot(mx, mz);
  if (l > 1) {
    mx /= l;
    mz /= l;
  }
  if (l > 0.05) wokeUp();
  const V0 =
    (slow || key.ShiftLeft || key.ShiftRight ? SET.sluipen : outNow ? SET.rennenBuiten : SET.loop) *
    (has("snel") ? 1.15 : 1) *
    (kruid > 0 ? 1.7 : 1) *
    (need.honger <= 0 || need.dorst <= 0 ? 0.7 : 1) *
    (need.energie <= 0 ? 0.7 : 1);
  const sn = Math.sin(cat.yaw),
    cs = Math.cos(cat.yaw),
    k = cat.stun > 0 ? 0 : 1 - Math.exp(-dt * (cat.ground ? 12 : flyT >= 0 ? 0.4 : 5));
  cat.v.x = lerp(cat.v.x, (mx * cs + mz * sn) * V0, k);
  cat.v.z = lerp(cat.v.z, (-mx * sn + mz * cs) * V0, k);
  climb = null;
  if (on && mz < -0.3)
    for (const c of CLIMB) {
      if ((c.cur && c.cur.t >= 0) || (c.xmas && XMAS.fall >= 0)) continue;
      const bx = c.x - cat.p.x,
        bz = c.z - cat.p.z,
        bl = Math.hypot(bx, bz) || 0.01;
      if (
        Math.max(Math.abs(bx), Math.abs(bz)) < c.r + cat.r + 0.07 &&
        cat.p.y < c.top - 0.02 &&
        (bx * -sn + bz * -cs) / bl > 0.55
      ) {
        climb = c;
        break;
      }
    }
  if (climb) {
    cat.v.y = 1.55;
    cat.ground = false;
    air = 0;
    const q = climbT;
    climbT += dt * 3.2;
    if (Math.floor(q) != Math.floor(climbT)) {
      noise(1500, 2, 0.07, 0.3);
    }
  }
  if (!hangTick(dt, mx, mz)) move(cat, dt, cat.ground ? 0.1 : 0.26);
  if (cat.ground) {
    if (cat.impact > 2.2) {
      SND.pat();
      cat.eye -= 0.05;
    }
    air = 0;
  } else air += dt;
  const sp = Math.hypot(cat.v.x, cat.v.z),
    pw = walk;
  walk += sp * dt * 5.6;
  if (cat.ground && sp > 0.4 && Math.floor(walk / Math.PI) != Math.floor(pw / Math.PI)) SND.step();
  garden(dt, sp);
  if (on && baas.blink <= 0) {
    needs(dt, sp);
    baasje(dt);
  }
  baasTick(dt);
  needsHud(dt);
  comboTick(dt);
  kruidTick(dt);
  laptop(dt, sp);
  floppy(dt);
  extras(dt, sp);
  koi(dt);
  robot(dt);
  rival(dt, sp);
  dayNight(dt);
  night(dt);
  liefTick(dt);
  badgeTick(dt);
  meTick(dt);
  sprinkler(dt);
  // spullen
  for (const t of things) {
    if (t.gone) continue;
    const dx = t.p.x - cat.p.x,
      dz = t.p.z - cat.p.z,
      d = Math.hypot(dx, dz);
    if (d < t.r + cat.r * 0.8 && Math.abs(t.p.y - cat.p.y) < 0.2 && sp > 0.2) {
      t.v.x += (dx / (d || 1)) * 5 * dt + cat.v.x * dt * 3;
      t.v.z += (dz / (d || 1)) * 5 * dt + cat.v.z * dt * 3;
      t.rest = false;
    }
    if (!t.rest && t.shelf && !t.out) {
      t.v.y -= SET.zwaartekracht * dt;
      t.p.addScaledVector(t.v, dt);
      t.rot += t.spin * dt;
      knock(t);
      if (t.p.x < 1.6 - t.r) {
        t.out = 1;
        t.fell = true;
        kwaad(1, 0.03, 0.3);
        score("boeken");
      }
    } else if (!t.rest) {
      move(t, dt, 0);
      knock(t);
      if (t.wol) wool(t);
      if (t.ground) {
        if (t.impact > 2.4 && t.p.y < t.y0 - 0.2 && !t.fell) {
          t.fell = true;
          kwaad(t.frag ? 5 : 3, 0.12, 1);
          score(t.job, PRET[(Math.random() * PRET.length) | 0]);
          if (t.frag) {
            SND.crash();
            shatter(t);
            continue;
          }
          if (t.metal) {
            SND.clang();
            boem("KLENG!");
            if (!calm) shake = Math.min(1.2, shake + 0.35);
          } else SND.thud();
        } else if (t.impact > 2.4 && t.out) SND.thud();
        const f = Math.exp(-dt * (t.k == "appel" || t.wol ? 1 : t.toy ? 1.4 : 5));
        t.v.x *= f;
        t.v.z *= f;
        t.spin *= Math.exp(-dt * 9);
        if (t.fell || t.p.y < t.y0 - 0.05) t.lie = lerp(t.lie, 1, 1 - Math.exp(-dt * 10));
        if (Math.hypot(t.v.x, t.v.z) < 0.02) t.rest = true;
      } else t.rot += t.spin * dt;
    }
    const flat = t.k == "boek" || t.k == "appel",
      goal = flat ? 0 : (t.lie * Math.PI) / 2;
    if (t.ground) t.rot = lerp(t.rot % (Math.PI * 2), goal, 1 - Math.exp(-dt * 12));
    t.m.position.set(t.p.x, t.p.y + lerp(t.h / 2, flat ? t.h / 2 : t.r * 0.8, t.lie), t.p.z);
    t.m.rotation.set(0, 0, 0);
    t.m.rotateY(t.axis);
    t.m.rotateX(-t.rot);
    t.m.rotateY(t.yaw - t.axis);
  }
  for (const s of shards)
    if (!s.still) {
      move(s, dt, 0);
      if (s.ground) {
        s.v.x *= 0.8;
        s.v.z *= 0.8;
        if (Math.hypot(s.v.x, s.v.z) < 0.02) s.still = 1;
      } else s.m.rotation.x += dt * 9;
      s.m.position.copy(s.p).y += 0.006;
    }
  for (let i = sparks.length; i--;) {
    const s = sparks[i];
    s.t -= dt;
    s.v.y -= 6 * dt;
    s.m.position.addScaledVector(s.v, dt);
    s.m.rotation.y += dt * 8;
    if (s.t <= 0) {
      S.remove(s.m);
      sparks.splice(i, 1);
    }
  }
  // muis
  if (mouse.hide > 0) {
    mouse.hide -= dt;
    if (mouse.hide <= 0) {
      mouse.hide = 0;
      let p;
      const spots = [
        [-1.2, 2.2],
        [-5, -2],
        [0.6, -1.2],
        [3, 2.8],
        [5.4, -1.5],
        [-4.2, 2],
      ];
      do p = spots[(Math.random() * 6) | 0];
      while (Math.hypot(p[0] - cat.p.x, p[1] - cat.p.z) < 1.8);
      mouse.p.set(p[0], 0, p[1]);
      mouse.g.visible = true;
      SND.squeak();
    }
  } else {
    const dx = mouse.p.x - cat.p.x,
      dz = mouse.p.z - cat.p.z,
      d = Math.hypot(dx, dz);
    mouse.t -= dt;
    const flee = on && d < 1.3 && sp > 0.3;
    if (flee && mouse.t < 0.25) {
      mouse.a = Math.atan2(dx, dz) + rnd(-0.7, 0.7);
      mouse.t = 0.5;
    } else if (mouse.t <= 0) {
      mouse.a += rnd(-1.8, 1.8);
      mouse.t = rnd(0.5, 1.8);
      mouse.go = Math.random() < 0.65;
    }
    const s = flee ? SET.muisSnelheid : mouse.go ? 0.6 : 0;
    mouse.v.x = Math.sin(mouse.a) * s;
    mouse.v.z = Math.cos(mouse.a) * s;
    if (mouse.p.x < -5.6) {
      mouse.p.x = -5.6;
      mouse.a = 1.5;
    }
    if (move(mouse, dt, 0.02)) {
      mouse.a += rnd(1.2, 2.6);
      mouse.t = 0.4;
    }
    mouse.g.position.copy(mouse.p);
    let da = mouse.a + Math.PI - mouse.g.rotation.y;
    da = Math.atan2(Math.sin(da), Math.cos(da));
    mouse.g.rotation.y += da * Math.min(1, dt * 12);
    mouse.key.rotation.y += dt * (2 + s * 6);
    mouse.g.position.y += s ? Math.abs(Math.sin(now * 22)) * 0.006 : 0;
  }
  // visjes
  for (const f of fish)
    if (!f.got) {
      f.m.position.set(f.b[0], f.b[1] + 0.16 + Math.sin(now * 2.2 + f.b[0]) * 0.02, f.b[2]);
      f.m.rotation.y = now * 1.4;
      if (on && Math.hypot(f.b[0] - cat.p.x, f.b[2] - cat.p.z) < 0.33 && Math.abs(f.b[1] - cat.p.y) < 0.3) {
        f.got = true;
        S.remove(f.m);
        burst(f.m.position, "#ffc93c");
        kwaad(4, 0.05);
        score("vis", "Een visje!");
      }
    }
  // eten
  for (const m of kibble)
    if (m.position.y > m.userData.y) m.position.y = Math.max(m.userData.y, m.position.y - dt * 2.6);
  const bd = Math.hypot(cat.p.x - BOWL.x, cat.p.z - BOWL.z);
  if (on && bowl == "leeg" && !done.eten && bd < 1.1 && !fed) {
    fed = true;
    say("Leeg?! Dit vraagt om een miauw.", 3);
  }
  if (on && bowl == "vol" && bd < 0.55 && !eat && kibble.every((m) => m.position.y <= m.userData.y)) {
    eat = 0.01;
  }
  if (eat > 0) {
    const a = Math.atan2(-(BOWL.x - cat.p.x), -(BOWL.z - cat.p.z));
    let da = Math.atan2(Math.sin(a - cat.yaw), Math.cos(a - cat.yaw));
    cat.yaw += da * Math.min(1, dt * 6);
    cat.pitch = lerp(cat.pitch, -0.85 + Math.sin(now * 9) * 0.06, Math.min(1, dt * 6));
    const n = eat;
    eat += dt;
    need.honger = Math.min(1, need.honger + dt * 0.24);
    if (Math.floor(n * 3) != Math.floor(eat * 3)) {
      SND.munch();
      for (let i = 0; i < 3 && kibble.length; i++) S.remove(kibble.pop());
    }
    if (eat > 3.2) {
      eat = 0;
      bowl = "leeg";
      for (const m of kibble) S.remove(m);
      kibble = [];
      score("eten");
    }
  }
  // drinken: stilstaan bij de waterbak of de vijver
  const wd = Math.hypot(cat.p.x - WATER.x, cat.p.z - WATER.z),
    pd = Math.hypot(cat.p.x - POND.x, cat.p.z - POND.z),
    atW = cat.p.y < 0.15 && (wd < 0.48 || pd < POND.r + 0.4);
  if (on && atW && sp < 0.15 && !eat && !wc && need.dorst < 0.995 && baas.blink <= 0) {
    if (!drink) say("Slurp, slurp…", 1.4);
    const q = drink;
    drink += dt;
    need.dorst = Math.min(1, need.dorst + dt * 0.2);
    cat.pitch = lerp(cat.pitch, -0.8 + Math.sin(now * 10) * 0.04, Math.min(1, dt * 5));
    if (Math.floor(q * 3) != Math.floor(drink * 3)) SND.lap();
    if (need.dorst >= 0.995) say("Aah. Lekker.", 1.4);
  } else drink = 0;
  // slapen
  const spot = napSpot(),
    inBed = !!spot;
  if (on && spot && sp < 0.2 && !eat && baas.blink <= 0) {
    const s = still;
    still += dt;
    if (s < 0.5 && still >= 0.5 && !baas.warn)
      say(
        spot.zon && !done.slaap
          ? "Lekker warm. Blijf stil liggen…"
          : need.energie < 0.9
            ? "Even een dutje…"
            : "Lekker plekje.",
        2.2,
      );
    if (still > 1.6) nap += dt;
    if (nap > 0) {
      const e = need.energie;
      need.energie = Math.min(1, e + dt * spot.rate);
      if (e < 1 && need.energie >= 1) say("Helemaal uitgerust!", 2);
    }
    if (spot.zon && nap > 4.2 && !done.slaap) score("slaap");
  } else {
    still = 0;
    nap = 0;
  }
  const lt = Math.max(
    nap > 0 ? Math.min(1, nap / 2) : 0,
    baas.blink > 0.25 ? 1 : 0,
    on && need.energie < 0.12 ? 0.3 + Math.sin(now * 0.8) * 0.08 : 0,
  );
  lid = lerp(lid, lt, Math.min(1, dt * (lt > lid ? (baas.blink > 0 ? 5 : 3) : 7)));
  $("lidT").style.transform = `translateY(${-101 + lid * 92}%)`;
  $("lidB").style.transform = `translateY(${101 - lid * 92}%)`;
  if (purr) purr.gain.value = lerp(purr.gain.value, nap > 0 || (inBed && on) ? 0.5 : 0, Math.min(1, dt * 3));
  if (sayT > 0 && (sayT -= dt) <= 0) $("say").classList.remove("on");
  if (wc > 0)
    cat.pitch = lerp(
      cat.pitch,
      0.08 + ((done.wc || 0) >= 1 && !calm ? Math.sin(now * 40) * 0.012 : 0),
      Math.min(1, dt * 5),
    );
  // ogen
  const wantEye =
    SET.ooghoogte *
    (nap > 0 || still > 0.6 ? 0.6 : eat > 0 || drink > 0 ? 0.72 : wc > 0 ? 0.62 : slow && sp > 0.05 ? 0.82 : 1);
  cat.eye = lerp(cat.eye, wantEye, 1 - Math.exp(-dt * 9));
  const bob = calm ? 0 : Math.sin(walk * 2) * 0.01 * Math.min(1, sp);
  const ty = cat.p.y + cat.eye + bob;
  cam.position.set(
    cat.p.x,
    Math.abs(ty - cam.position.y) > 1.5 ? ty : lerp(cam.position.y, ty, 1 - Math.exp(-dt * 22)),
    cat.p.z,
  );
  cam.rotation.set(
    cat.pitch,
    cat.yaw + (on || calm ? 0 : Math.sin(now * 0.3) * 0.12),
    calm ? 0 : Math.sin(walk) * 0.008 * Math.min(1, sp),
  );
  camFx(dt);
  cam.updateMatrixWorld();
  cam.getWorldDirection(fw);
  aim = on ? look() : null;
  const lab = aim ? { krab: "Krab", graaf: "Graaf", laptop: "Typ" }[aim.t] || "Mep" : "Mep";
  if ($("bPaw").textContent != lab) $("bPaw").textContent = lab;
  $("dot").classList.toggle("hit", !!aim);
  // pootjes: alleen in beeld als dat klopt (omlaag kijken, stappen, springen, meppen, liggen)
  const wide = clamp(cam.aspect * 1.05, 0.62, 1),
    low = -(0.3 * Math.tan((pcam.fov * Math.PI) / 360) + 0.075),
    dn = clamp((-cat.pitch - 0.22) / 0.5, 0, 1),
    down = dn * dn * (3 - 2 * dn);
  const lying = !on || nap > 0 || (still > 0.6 && inBed),
    want = aim && aim.t != "krab";
  paws.forEach((w, i) => {
    const s = w.s,
      g = w.g,
      ph = walk + (s > 0 ? Math.PI : 0),
      m = cat.ground ? Math.min(1, sp / 1.2) : 0,
      stap = Math.max(0, Math.sin(ph)) * m;
    let v = lying
      ? 1
      : climb
        ? 1
        : Math.max(down, cat.ground ? 0 : cat.v.y > 0 ? 0.75 : 0.95, want && i == nextPaw && m < 0.3 ? 0.45 : 0);
    w.vis = lerp(w.vis === undefined ? 1 : w.vis, v, 1 - Math.exp(-dt * (cat.ground ? 8 : 14)));
    v = Math.max(w.vis, stap * 0.72);
    let x = s * lerp(0.066, 0.092, lying ? 1 : 0) * wide,
      y = -0.148,
      z = -0.3,
      rx = 0.42,
      rz = 0,
      ry = -s * 0.05;
    z -= Math.sin(ph) * 0.055 * m;
    y += Math.max(0, Math.cos(ph)) * 0.022 * m * down;
    rx += Math.cos(ph) * 0.2 * m;
    if (!on && !calm) {
      const q = Math.max(0, Math.sin(now * 2.4 + (s > 0 ? Math.PI : 0)));
      y += q * 0.022;
      z -= q * 0.012;
      rx += q * 0.18;
    } else y += Math.sin(now * 1.7) * 0.0016;
    if (climb) {
      const a = Math.sin(climbT * Math.PI + (s > 0 ? Math.PI : 0));
      y += 0.07 + a * 0.05;
      z -= 0.02;
      rx += 0.35;
    } else if (!cat.ground) {
      const a = Math.min(1, air * 5);
      y += 0.03 * a;
      z -= 0.05 * a;
      rx += (cat.v.y > 0 ? 0.3 : -0.12) * a;
    }
    if (w.hit > 0) {
      w.hit = Math.max(0, w.hit - dt * 2.9);
      const q = 1 - w.hit,
        a = Math.sin(Math.min(1, q * 1.15) * Math.PI);
      v = Math.max(v, Math.min(1, a * 1.6));
      y += a * 0.125;
      z -= a * 0.13;
      x += -s * (q - 0.25) * 0.17 * a;
      rx += a * 0.35;
      rz = s * a * 0.5;
      ry += s * a * 0.35 * (q * 2 - 0.6);
    }
    g.position.set(x, lerp(low, y, v), z);
    g.rotation.set(rx, ry, rz);
    g.visible = v > 0.02;
    w.claws.visible = w.hit > 0;
  });
  const d = dust.geometry.attributes.position;
  if (!calm) {
    for (let i = 0; i < d.count; i++) d.setY(i, (d.getY(i) + dt * 0.012 * (1 + (i % 3))) % 1.75);
    d.needsUpdate = true;
  }
}
let fov0 = 68;
function size() {
  const w = innerWidth,
    h = innerHeight || 1;
  R.setSize(w, h, false);
  fov0 = w < h ? 82 : 68;
  for (const c of [cam, pcam]) {
    c.aspect = w / h;
    c.fov = fov0;
    c.updateProjectionMatrix();
  }
}
function camFx(dt) {
  if (shake > 0.01) {
    cam.rotation.x += rnd(-1, 1) * shake * 0.03;
    cam.rotation.y += rnd(-1, 1) * shake * 0.03;
    shake *= Math.exp(-dt * 7);
  }
  if (kruid > 0 && !calm) {
    cam.rotation.z += Math.sin(now * 2.2) * 0.07;
    cam.fov = fov0 + Math.sin(now * 3.1) * 7;
    cam.updateProjectionMatrix();
  } else if (cam.fov !== fov0) {
    cam.fov = fov0;
    cam.updateProjectionMatrix();
  }
}
addEventListener("resize", size);
let last = 0,
  qn = 0,
  qs = 0,
  pr = Math.min(devicePixelRatio || 1, PRMAX);
function frame(t) {
  requestAnimationFrame(frame);
  const raw = t - last;
  if (raw < 200) {
    qs += raw;
    if (++qn == 80) {
      if (qs / 80 > 21 && pr > 0.75) {
        pr = Math.max(0.75, pr - 0.25);
        R.setPixelRatio(pr);
        size();
      }
      qn = qs = 0;
    }
  }
  const dt = Math.min(0.04, (t - last) / 1000 || 0.016);
  last = t;
  tick(dt);
  draw();
}
function draw() {
  R.clear();
  if (MEK.open) {
    R.toneMappingExposure = 1.05; // de studio is altijd licht, ook 's nachts
    return R.render(ME, meCam);
  }
  R.render(S, cam);
  R.clearDepth();
  R.render(PS, pcam);
}
size();
furBtns();
reset();
requestAnimationFrame(frame);
$("play").disabled = false;
$("play").textContent = "Speel";
window.kat = {
  need,
  baas,
  get coins() {
    return coins;
  },
  munt,
  get mess() {
    return mess;
  },
  dog,
  RAT,
  BUSH,
  FLY,
  FL,
  garden,
  sneak,
  get wc() {
    return wc;
  },
  get bone() {
    return bone;
  },
  cat,
  things,
  mouse,
  tick,
  draw,
  get done() {
    return done;
  },
  get aim() {
    return aim;
  },
  get things2() {
    return things;
  },
  key,
  swipe,
  jump,
  meow,
};
