import * as T from "three";
import type { Day } from "@/site/contributions";
import { PROJECTS } from "@/site/data";
import { COLOR } from "../colors";
import { makeBuildings } from "./buildings";
import { makeTools } from "./kit";
import { land, mix, PAD, plot, reseed, river, sm } from "./land";
import { DIR, makeField, makeGround, makeScenery, makeSky } from "./scenery";

export type Town = {
  go: (id: string, quick?: boolean) => void;
  plant: (days: Day[]) => void;
  light: (u: number) => void;
  stop: () => void;
};

/* go: move to a section. plant: add the GitHub field. light: set the time of day (0 to 1). stop: free everything.

   Draws the town behind the page and walks the camera through it as the page scrolls.
   root holds the page's words; the camera stops are its sections. Throws if the browser has no WebGL. */
export function startTown(root: HTMLElement): Town {
  const $ = (s: string) => root.querySelector(s) as HTMLElement,
    calm = matchMedia("(prefers-reduced-motion:reduce)").matches,
    off = new AbortController(),
    { signal } = off;
  let planted = false;
  // Edge smoothing is the slowest part of this scene. Sharp or large screens draw extra pixels instead.
  const smooth = devicePixelRatio < 1.5 && innerWidth * innerHeight < 1.4e6;
  const R = new T.WebGLRenderer({ canvas: $("#c") as HTMLCanvasElement, antialias: smooth, alpha: true });
  const small = Math.min(innerWidth, innerHeight) < 700; // a phone, either way up: fewer pixels and lighter shadows
  let ratio = smooth
    ? devicePixelRatio
    : Math.min(Math.max(devicePixelRatio, 1.35), small ? 1.5 : 1.75, Math.max(1, Math.sqrt(4.2e6 / innerWidth / innerHeight)));
  R.setPixelRatio(ratio);
  R.shadowMap.autoUpdate = false;
  R.shadowMap.enabled = true;
  R.shadowMap.type = small ? T.PCFShadowMap : T.PCFSoftShadowMap;
  R.toneMapping = T.NoToneMapping;
  const S = new T.Scene(),
    cam = new T.PerspectiveCamera(32, 1, 0.5, 260);
  const fog = (S.fog = new T.Fog("#fff", 62, 140));
  const sun = new T.DirectionalLight("#fff", 3);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
  sun.shadow.normalBias = 0.06;
  Object.assign(sun.shadow.camera, { left: -46, right: 46, top: 36, bottom: -36, near: 1, far: 160 });
  const sky = new T.HemisphereLight("#fff", "#7a9a5a", 1.4);
  S.add(sun, sun.target, sky);

  reseed();
  const tools = makeTools(),
    { mats, glass, boards } = tools;
  makeSky(R, S);
  const { water, wu } = makeGround(S, tools);
  const { B, paving, siren, mind, rings, heart, eye, beam, hh, mm, coin, steam, skin, led } = makeBuildings(S, tools);
  const { clouds, cloudM, folk, fo, fm, lorry, boat, night } = makeScenery(S, tools, B, paving, led);
  const pins = Object.entries(B)
    .filter(([s]) => COLOR[s])
    .map(([s, b]) => {
      const m = new T.Mesh(new T.ConeGeometry(0.55, 1.1, 4).rotateX(Math.PI), new T.MeshBasicMaterial({ color: "#fff" }));
      m.visible = false;
      S.add(m);
      return { s, b, m, top: 0 };
    });

  // --- the day: 0 is morning, .3 noon, .72 sunset, 1 night (see daylight.ts) --------
  type Hour = [at: number, top: string, low: string, sun: string, sunPower: number, skyPower: number, x: number, y: number, lamps: number];
  const day: Hour[] = [
    [0, "#7fb2d9", "#e3edf0", "#ffe9cc", 2.5, 0.55, 34, 30, 0],
    [0.3, "#6aa6d6", "#dfeaf0", "#fff6ea", 2.7, 0.6, 14, 44, 0],
    [0.55, "#7ba3c4", "#f3e2c6", "#ffdfb4", 2.6, 0.6, -26, 28, 0],
    [0.72, "#4a4f80", "#d98f72", "#ffb27a", 2.1, 0.6, -34, 17, 0.5],
    [0.86, "#2c3860", "#8d7793", "#a9aede", 0.9, 0.7, -20, 28, 0.9],
    [1, "#0c1730", "#2c4166", "#a9bdf0", 0.75, 0.6, 16, 38, 1],
  ];
  const ca = new T.Color(),
    cb = new T.Color(),
    lerpC = (a: string, b: string, t: number) => ca.set(a).lerp(cb.set(b), t);
  let lit = 0,
    skyNow = 0,
    skyAim = 0;
  function setDay(u: number) {
    let i = day.findIndex((d, j) => j && u <= d[0]);
    if (i < 1) i = day.length - 1;
    const a = day[i - 1],
      b = day[i],
      t = (u - a[0]) / (b[0] - a[0]),
      n = (j: number) => mix(a[j] as number, b[j] as number, t);
    const top = "#" + lerpC(a[1], b[1], t).getHexString(),
      low = "#" + lerpC(a[2], b[2], t).getHexString();
    root.style.background = `linear-gradient(${top},${low} 70%)`;
    fog.color.set(low);
    sun.color.copy(lerpC(a[3], b[3], t));
    sun.intensity = n(4);
    sky.intensity = n(5);
    sky.color.set(low).lerp(cb.set("#fff"), 0.65);
    sun.position.set(n(6), n(7), 26);
    lit = n(8);
    glass.emissiveIntensity = lit * 0.95;
    skin.emissiveIntensity = lit * 0.95;
    led.emissiveIntensity = lit * 1.6;
    skin.color.set("#fff").lerp(cb.set(low), 0.35);
    for (const m of mats) m.envMapIntensity = m.userData.env * (1 - 0.8 * lit);
    boards.forEach((m) => (m.emissiveIntensity = 0.28 + lit * 0.35));
    night.material.opacity = Math.max(0, lit * 2 - 1);
    cloudM.opacity = 0.9 - 0.72 * lit;
    cloudM.color.set("#fff").lerp(cb.set(low), 0.3 + 0.5 * lit);
    beam.material.opacity = 0.06 + lit * 0.16;
    mind.material.emissiveIntensity = 0.45 + lit * 0.5;
    wu.deep.value.set("#2f6f86").lerp(cb.set("#0b1f38"), lit);
    wu.lite.value.set(low).lerp(cb.set(top), 0.35);
    wu.glow.value.copy(sun.color).multiplyScalar(1 - 0.6 * lit);
    wu.sun.value.set(n(6), n(7), 26).normalize();
  }

  // --- camera: one stop per section, fitted to the space the card leaves free ---
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
    box = (a: [number, number, number], b: [number, number, number]) => new T.Box3(V(...a), V(...b)),
    TOP: Record<string, number> = {
      khabardar: 8.4,
      jarvis: 5.6,
      internpulse: 8.4,
      "muslim-traders": 6.9,
      heist: 6.6,
      "nust-cafe": 4.6,
      studysnap: 6,
      "nust-pulse": 5,
      work: 19.6,
    };
  S.updateMatrixWorld();
  const around = (s: string) => {
    const b = new T.Box3().setFromObject(B[s].children[0]);
    b.min.y = B[s].position.y;
    if (TOP[s]) b.max.y = B[s].position.y + TOP[s];
    return b;
  };
  const TOWN = box([-26, 0, -14], [38, 8, 14]);
  type Shot = { p: T.Vector3; t: T.Vector3; x: number; y: number; r: number };
  type Stop = { e: HTMLElement; b: T.Box3; d: [number, number, number]; low?: 1; s0: number; s1: number; v: Shot };
  const stops = [
    { e: $("#top"), b: box([-22, 0, -14], [34, 8, 16]), d: [0.1, 0.34, 1] },
    ...[...PROJECTS.map((p) => p.slug), "work"].map((s) => ({ e: document.getElementById(s)!, b: around(s), d: DIR[s] })),
    { e: $("#fields"), b: box([-1, 1.8, 22.7], [12.5, 4.4, 27.3]), d: [-0.5, 0.36, 1], low: 1 },
    { e: $("#awards"), b: around("awards").expandByVector(V(0, 1.6, 0)), d: DIR.awards },
    { e: $("#tools"), b: box([-19, 0, -13], [8, 6, 13]), d: [-0.75, 0.42, 1] },
    { e: $("#contact"), b: box([-22, 0, -14], [34, 8, 16]), d: [-0.1, 0.3, 1] },
  ] as Pick<Stop, "e" | "b" | "d" | "low">[] as Stop[];
  const PHONE = matchMedia("(max-width:600px),(max-width:900px) and (orientation:portrait)");
  let w = 0,
    h = 0,
    vis = 0, // the height you can see while the phone's browser bars are showing
    phone = false,
    wide: Shot;
  // Moves back along d until box b fits the free area x0..x1, y0..y1, then shifts the picture so it sits in the middle of it.
  function fit({ b, d }: Pick<Stop, "b" | "d">, [x0, x1, y0, y1]: number[]): Shot {
    const D = V(...d).normalize(),
      X = V(0, 1, 0).cross(D).normalize(),
      Y = D.clone().cross(X),
      c = b.getCenter(V()),
      F = h / 2 / Math.tan((cam.fov * Math.PI) / 360);
    const P = [0, 1, 2, 3, 4, 5, 6, 7]
      .map((i) => V(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).sub(c))
      .map((v) => [v.dot(X), v.dot(Y), v.dot(D)]);
    const span = (r: number) => {
      const u = P.map((p) => (p[0] * F) / (r - p[2])),
        v = P.map((p) => (-p[1] * F) / (r - p[2]));
      return [Math.min(...u), Math.max(...u), Math.min(...v), Math.max(...v)];
    };
    let lo = Math.max(...P.map((p) => p[2])) + 1,
      hi = 200;
    for (let i = 0; i < 30; i++) {
      const r = (lo + hi) / 2,
        q = span(r);
      q[1] - q[0] > x1 - x0 || q[3] - q[2] > y1 - y0 ? (lo = r) : (hi = r);
    }
    const q = span(hi);
    return {
      p: c.clone().addScaledVector(D, hi),
      t: c,
      x: (x0 + x1) / 2 - w / 2 - (q[0] + q[1]) / 2,
      y: (y0 + y1) / 2 - h / 2 - (q[2] + q[3]) / 2,
      r: hi,
    };
  }
  // Where the page rests for a stop: a little way in, so a small nudge back does not leave it. Everything that jumps uses this.
  const target = (s: Stop) => (s == stops[0] ? 0 : s.s0 + (s.s1 - s.s0) * 0.12);
  const here = () =>
    Math.max(
      0,
      stops.findLastIndex((s, i) => !i || scrollY >= (stops[i - 1].s1 + s.s0) / 2),
    );
  let walls: { x0: number; x1: number; y0: number; y1: number; fixed: boolean }[] = []; // words and buttons the names must not touch
  function size() {
    const c = $("#c"),
      W = c.clientWidth,
      H = c.clientHeight,
      turned = w && W != w ? stops[here()] : null; // the phone was turned: stay at the same stop
    if (W != w || H != h) {
      w = W;
      h = H;
      R.setSize(w, h, false);
      cam.aspect = w / h;
    }
    phone = PHONE.matches;
    vis = phone ? $("#names").clientHeight : h;
    cam.fov = phone ? 38 : 32;
    clouds.visible = !phone;
    stops[0].b.max.y = stops.at(-1)!.b.max.y = phone ? 21 : 8; // on a phone the whole tower stays below the words
    stops.find((s) => s.e.id == "fields")!.b.min.x = phone ? -1 : -18; // a wide screen shows more of the field
    const bar = $("header").offsetHeight + 12,
      last = stops.length - 1;
    // Each card is sticky and rests at one height for its whole section. Negative margins take it out of the section's
    // height, so the next card takes over in the same place. town.css gives the section its height.
    const rest = stops.map(({ e }, i) => {
      if (!i || i == last) return 0;
      const card = e.firstElementChild as HTMLElement,
        gap = parseFloat(getComputedStyle(e).paddingBottom),
        n = card.offsetHeight,
        more = card.querySelector("details"),
        shut = n - (more?.open ? more.offsetHeight - more.firstElementChild!.clientHeight : 0),
        top = phone ? vis - gap - n : Math.max(bar, Math.min(bar + (h - bar - gap - shut) / 2, h - gap - n));
      card.style.top = card.style.marginTop = `${top}px`;
      // The last card leaves by scrolling away, so the words after it never run over it.
      card.style.marginBottom = i == last - 1 ? "0" : `${-n - top}px`;
      e.style.height = i == last - 1 ? `${top + n + gap + vis * 0.4}px` : phone ? `${Math.max(vis * 0.65, n + 16)}px` : "";
      return top;
    });
    const end = document.documentElement.scrollHeight - innerHeight;
    // The camera flies across each border between two sections, so the cards swap right on it, both at rest.
    const tall = (i: number) => (i == last - 1 ? vis * 0.7 : stops[i].e.offsetHeight),
      half = (i: number) => 0.18 * Math.min(tall(i - 1), tall(i)),
      hero = $("#top .slow"),
      hint = hero.getBoundingClientRect();
    hero.style.visibility = [...root.querySelectorAll("#top > div > *")].some((e) => {
      const r = e.getBoundingClientRect();
      return r.bottom + 6 > hint.top && r.top < hint.bottom && r.right > hint.left && r.left < hint.right;
    })
      ? "hidden"
      : "";
    stops.forEach((s, i) => (s.s0 = i == last ? end : i < 2 ? s.e.offsetTop : s.e.offsetTop + half(i)));
    walls = [
      ...[...root.querySelectorAll("header > *")].map((e) => ({ e, fixed: true })),
      ...[...root.querySelectorAll("#top > div > *, #top .slow, #contact > div > *, .foot")].map((e) => ({ e, fixed: false })),
    ].map(({ e, fixed }) => {
      const r = e.getBoundingClientRect(),
        y = fixed ? 0 : scrollY;
      return { x0: r.left - 4, x1: r.right + 4, y0: r.top + y - 4, y1: r.bottom + y + 4, fixed };
    });
    stops.forEach((s, i) => {
      const r = s.e.firstElementChild!.getBoundingClientRect(),
        n = r.height,
        y = rest[i] || r.top + scrollY - s.s0;
      s.s1 = i == last ? end : !i ? h * 0.1 : i == last - 1 ? s.e.offsetTop + vis * 0.4 : stops[i + 1].e.offsetTop - half(i + 1);
      let area: number[];
      if (!i || i == last) {
        area = phone
          ? [-w * 0.3, w * 1.3, y + n + (i ? 10 : 24), vis - (i ? 84 : 92)] // room for the names, and the footer or the scroll hint
          : h < 500
            ? [r.right + 10, w - 6, 74, h - (i ? 84 : 34)] // a phone on its side
            : i || y + n > h * 0.6
              ? [w * (i ? 0.3 : 0.4), w * 1.03, h * 0.42, h * 0.94]
              : [-w * 0.02, w * 1.02, h * 0.47, h - 84];
      } else if (phone) area = [w * 0.07, w * 0.93, bar + 2, y - 14];
      else {
        // The building stands in the middle of the screen, or as near to it as the card leaves room for.
        const x0 = r.right + (h < 500 ? 8 : s.e.id == "work" ? 24 : -30), // the sign beside the tower has to stay in view
          mid = Math.max(w / 2, x0 + w * 0.17);
        area = [x0, Math.min(w - 12, 2 * mid - x0), h < 500 ? bar : 94, h * 0.93];
      }
      if (s.low) area[2] = mix(area[2], area[3], 0.42); // the field lies low in the picture, with the town behind it
      s.v = fit(s, area);
      if (i == 1)
        wide = fit(
          { b: TOWN, d: phone ? [-1, 0.62, 0.42] : [-0.32, 0.62, 1] },
          phone ? [w * 0.04, w * 0.96, 84, area[3]] : [r.right + 16, w - 16, 84, h * 0.97],
        );
    });
    if (turned && turned != stops[0]) scrollTo({ top: target(turned), behavior: "instant" });
  }
  const watch = new ResizeObserver(size);
  watch.observe($("main"));
  stops.forEach((s) => watch.observe(s.e.firstElementChild!));
  addEventListener("resize", size, { signal });
  size();
  const pos = V(),
    tgt = V(),
    p0 = V(),
    t0 = V(),
    ptr = { x: 0, y: 0 };
  let first = true,
    ox = 0,
    oy = 0,
    far = 0,
    near = 30,
    lag = 0.15;
  // Each value follows its goal like a weight on a spring: it starts gently as well as stopping gently.
  const at = new Float64Array(9),
    speed = new Float64Array(9);
  function follow(goal: number[], dt: number) {
    const k = 2 / lag,
      x = k * dt,
      e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
    goal.forEach((g, i) => {
      const d = at[i] - g,
        v = (speed[i] + k * d) * dt;
      speed[i] = (speed[i] - k * v) * e;
      at[i] = g + (d + v) * e;
    });
  }
  function aim(dt: number) {
    const c = scrollY;
    let i = 0;
    while (i < stops.length - 2 && c > stops[i + 1].s0) i++;
    const A = stops[i],
      Z = stops[i + 1],
      a = A.v,
      b = Z.v;
    let f = Math.min(1, Math.max(0, (c - A.s1) / Math.max(1, Z.s0 - A.s1)));
    // One card gives way to the next halfway through the flight. The first and last screens scroll in and out, so they fade slower.
    const end = stops.length - 1,
      out = !i ? 1 - sm(0.3, 0.7, f) : i == end - 1 ? 1 - sm(0.6, 0.95, f) : 1 - sm(0.36, 0.5, f),
      into = !i ? sm(0.4, 0.75, f) : i == end - 1 ? sm(0.25, 0.6, f) : sm(0.5, 0.64, f);
    stops.forEach((s, n) => {
      const o = String(n == i ? (calm ? +(f <= 0.5) : out) : n == i + 1 ? (calm ? +(f > 0.5) : into) : 0),
        style = (s.e.firstElementChild as HTMLElement).style;
      if (style.opacity == o) return;
      style.opacity = o;
      style.pointerEvents = +o < 0.5 ? "none" : ""; // a card you cannot see must not catch clicks
    });
    f = calm ? +(f > 0.5) : sm(0, 1, f);
    p0.lerpVectors(a.p, b.p, f);
    t0.lerpVectors(a.t, b.t, f);
    p0.y += Math.sin(f * Math.PI) * Math.min(5, a.p.distanceTo(b.p) * 0.16);
    let x = mix(a.x, b.x, f),
      y = mix(a.y, b.y, f),
      r = mix(a.r, b.r, f);
    far += ((rise > 0 ? 1 : 0) - far) * (calm ? 1 : 1 - Math.exp(-dt * 2.5));
    if (far > 0.001) {
      p0.lerp(wide.p, far);
      t0.lerp(wide.t, far);
      x = mix(x, wide.x, far);
      y = mix(y, wide.y, far);
      r = mix(r, wide.r, far);
    }
    const e = first || calm ? 1 : 0;
    if (e) {
      at.set([...p0.toArray(), ...t0.toArray(), x, y, r]);
      speed.fill(0);
    } else {
      const lift = Math.min(8, Math.max(0, p0.distanceTo(pos) - 12) * 0.2); // a long flight goes over the roofs
      follow([p0.x, p0.y + lift, p0.z, ...t0.toArray(), x, y, r], dt);
      lag += (0.15 - lag) * (1 - Math.exp(-dt * 1.5));
    }
    pos.fromArray(at);
    tgt.fromArray(at, 3);
    [ox, oy, near] = at.subarray(6);
    first = false;
    cam.position.copy(pos);
    if (!calm) {
      cam.position.x += ptr.x * 0.8;
      cam.position.y -= ptr.y * 0.5;
    }
    cam.lookAt(tgt);
    cam.setViewOffset(w, h, -ox, -oy, w, h);
    skyNow += (skyAim - skyNow) * (e == 1 ? 1 : 1 - Math.exp(-dt * 1.6));
    setDay(skyNow);
    fog.near = Math.max(40, near - 2);
    fog.far = Math.max(125, near + 80);
    // Shadows cover only what the camera is near, so close stops get sharper ones.
    const k = Math.round(mix(24, 48, sm(24, 60, near))),
      sc = sun.shadow.camera;
    if (k != sc.right) {
      Object.assign(sc, { left: -k, right: k, top: k * 0.8, bottom: -k * 0.8 });
      sc.updateProjectionMatrix();
    }
    sun.target.position.set(tgt.x, 0, tgt.z);
    sun.position.add(sun.target.position);
  }

  // --- flood toy ------------------------------------------------------------
  const rangeEl = $("#rise") as HTMLInputElement;
  let rise = 0,
    level = -0.75,
    said = "";
  const names = Object.fromEntries(PROJECTS.map((p) => [p.slug, p.name])),
    LOW = -0.75,
    HIGH = 2.45,
    START = $("#risk").innerHTML;
  const state = (b: T.Object3D, l: number) => {
      const d = l - (b.position.y + 0.05);
      return d > 0.35 ? 3 : d > 0 ? 2 : d > -0.55 ? 1 : 0;
    },
    RC = ["#1faa53", "#ffd60a", "#ff7a00", "#e02424"],
    RN = ["Safe", "Watch", "Warning", "Danger"];
  pins.sort((a, b) => a.b.position.y - b.b.position.y).forEach((p) => (p.top = new T.Box3().setFromObject(p.b.children[0]).max.y));
  pins.forEach((p) => (p.top = Math.max(p.top, p.b.position.y + (TOP[p.s] || 0))));
  $("#rise").addEventListener(
    "input",
    () => {
      rise = +rangeEl.value / 100;
    },
    { signal },
  );
  // The words are worked out from the water you see, not from the slider, so the two always agree.
  function tell() {
    const by: string[][] = [[], [], [], []];
    pins.forEach((p) => by[state(p.b, level)].push(names[p.s]));
    const k = [3, 2, 1].find((i) => by[i].length),
      l = k ? by[k] : [];
    const now =
      (k ? `${RN[k]}: ${l.slice(0, 2).join(", ")}${l.length > 2 ? ` and ${l.length - 2} more` : ""}.` : `All ${pins.length} buildings are safe.`) +
      `<span>${RN.map((n, i) => `<i style="background:${RC[i]}"></i>${by[i].length} ${n}`)
        .map((x) => `<b>${x}</b>`)
        .join("")}</span>`;
    if (now != said) $("#risk").innerHTML = said = now;
  }

  // --- names: real text under each building whenever the whole town is in view ---
  const tags = Object.entries(B)
      .filter(([s]) => s != "awards")
      .sort(([a], [b]) => +(b == "work") - +(a == "work")) // ImagineArt gets its place first
      .map(([s, b]) => {
        const e = document.createElement("span");
        e.textContent = names[s] || "ImagineArt";
        e.className = s == "work" ? "big" : "";
        $("#names").append(e);
        const [, d] = PAD[s],
          q = plot(s)[1] / 2;
        return { e, half: 0, high: s == "work" ? 36 : 26, p: V(b.position.x, b.position.y, b.position.z + q + (d < 0 ? 0.3 : 0.2)) };
      }),
    tp = V();
  function label() {
    const o = Math.max(far, 1 - sm(0, h * 0.22, scrollY), sm(stops.at(-2)!.s1, stops.at(-1)!.s0, scrollY) ** 3);
    $("#names").style.opacity = String(o);
    $("#names").style.visibility = o < 0.02 ? "hidden" : "";
    if (o < 0.02) return;
    const used: number[][] = [];
    for (const tag of tags) {
      const { e, p } = tag;
      tp.copy(p).project(cam);
      const x = ((tp.x + 1) * w) / 2,
        y = ((1 - tp.y) * h) / 2;
      e.style.transform = `translate(${x}px,${y}px) translate(-50%,0)`;
      // Leave out a name that would cover another one or any words, or run off the screen.
      tag.half ||= e.offsetWidth / 2 + 3;
      const l = x - tag.half,
        r = x + tag.half,
        b = y + tag.high;
      const fits =
        l > 0 &&
        r < w &&
        b < vis &&
        !used.some((u) => l < u[1] && r > u[0] && Math.abs(y - u[2]) < 29) &&
        !walls.some((k) => l < k.x1 && r > k.x0 && y < k.y1 - (k.fixed ? 0 : scrollY) && b > k.y0 - (k.fixed ? 0 : scrollY));
      e.style.visibility = fits ? "" : "hidden";
      if (fits) used.push([l, r, y]);
    }
  }

  // --- pointer -----------------------------------------------------------------
  const ray = new T.Raycaster(),
    mp = new T.Vector2(),
    tip = $("#tip");
  let hov: string | null = null;
  const hit = (e: MouseEvent) => {
    mp.set((e.clientX / w) * 2 - 1, 1 - (e.clientY / h) * 2);
    ray.setFromCamera(mp, cam);
    const r = ray.intersectObjects(Object.values(B), true)[0];
    return r?.object.userData.slug as string | undefined;
  };
  $("#c").addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType == "touch") return;
      ptr.x = e.clientX / w - 0.5;
      ptr.y = e.clientY / h - 0.5;
      hov = hit(e) || null;
      $("#c").style.cursor = hov ? "pointer" : "";
      tip.style.opacity = hov ? "1" : "0";
      if (hov) {
        tip.textContent = names[hov] || (hov == "work" ? "Experience" : "Awards");
        tip.style.transform = `translate(${Math.min(e.clientX + 16, w - 190)}px,${e.clientY + 14}px)`;
      }
    },
    { signal },
  );
  $("#c").addEventListener(
    "pointerleave",
    () => {
      hov = null;
      tip.style.opacity = "0";
    },
    { signal },
  );
  // Goes straight to a stop; the page itself never glides, only the camera does. quick: the camera jumps too.
  const go = (id: string, quick = false) => {
    const s = stops.find((s) => s.e.id == id);
    if (!s) return;
    scrollTo({ top: target(s), behavior: "instant" });
    if (quick) first = true;
    else lag = 0.3;
    s.e.tabIndex = -1;
    s.e.focus({ preventScroll: true });
  };
  // A link or a building: the address changes too, so back and forward work.
  const visit = (id: string) => {
    if (location.hash != `#${id}`) history.pushState(null, "", `#${id}`);
    go(id);
  };
  history.scrollRestoration = "manual"; // back and forward land on the stop in the address
  addEventListener("pagehide", () => (history.scrollRestoration = "auto"), { signal }); // a reload still keeps its place
  addEventListener("pageshow", () => (history.scrollRestoration = "manual"), { signal });
  addEventListener("hashchange", () => go(decodeURIComponent(location.hash.slice(1)) || "top"), { signal });
  // Tabbing into a card that is not showing brings it in.
  root.addEventListener(
    "focusin",
    (e) => {
      const el = e.target as HTMLElement,
        s = stops.find((s) => s.e != el && s.e.contains(el));
      if (s && el.matches(":focus-visible") && +(s.e.firstElementChild as HTMLElement).style.opacity < 0.9) scrollTo({ top: target(s), behavior: "instant" });
    },
    { signal },
  );
  $("#c").addEventListener(
    "click",
    (e) => {
      const s = hit(e);
      if (s) {
        tip.style.opacity = "0";
        visit(s);
      }
    },
    { signal },
  );
  root.addEventListener(
    "click",
    (e) => {
      const a = (e.target as Element).closest('a[href^="#"]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      visit(a.getAttribute("href")!.slice(1));
    },
    { signal },
  );

  // --- loop ----------------------------------------------------------------------
  const clock = new T.Clock();
  let t = 0;
  let n = 0,
    slow = 0;
  function frame() {
    const raw = clock.getDelta(),
      dt = Math.min(0.05, raw);
    // Slow machine: draw fewer pixels, one step at a time, until it keeps up.
    if (raw < 0.2) {
      slow += raw;
      if (++n % 30 == 0) {
        // Over 19 ms means some frames come late, which shows as stutter. The first second is loading, so it does not count.
        const least = slow / 30 > 0.024 ? 1 : 1.25;
        if (n > 60 && slow / 30 > 0.019 && ratio > least) {
          ratio = Math.max(least, ratio - 0.25);
          R.setPixelRatio(ratio);
        }
        slow = 0;
      }
    }
    R.shadowMap.needsUpdate = n % (small ? 4 : ratio > 1 ? 2 : 3) == 0;
    if (!calm) t += dt;
    aim(dt);
    if (rise && scrollY > stops[1].s1 + (stops[2].s0 - stops[1].s1) / 2) {
      rise = 0;
      rangeEl.value = "0";
    }
    level += (LOW + rise * HIGH - level) * (1 - Math.exp(-dt * 3));
    water.position.y = level;
    wu.t.value = t;
    if (rise) tell();
    else if (said && level < LOW + 0.02) {
      $("#risk").innerHTML = START;
      said = "";
    } else if (said) tell();
    pins.forEach((p, i) => {
      p.m.visible = far > 0.05;
      if (far > 0.05) {
        const bb = p.b.position;
        p.m.position.set(bb.x, p.top + 1.1 + Math.sin(t * 3 + i) * 0.15, bb.z);
        p.m.rotation.y = t;
        p.m.scale.setScalar(far * (phone ? 1.9 : 1.3));
        p.m.material.color.set(RC[state(p.b, level)]);
      }
    });
    for (const s in B) {
      const o = B[s],
        k = s == hov ? 1.07 : 1;
      o.scale.setScalar(o.scale.x + (k - o.scale.x) * 0.2);
    }
    siren.material.emissiveIntensity = (rise > 0.35 ? 1 : 0.25) * (1 + Math.sin(t * 9)) * 0.6;
    mind.scale.setScalar(1 + 0.07 * Math.sin(t * 5) * Math.sin(t * 1.7));
    rings.forEach((r, i) => r.rotation.set(1.3 + i * 0.5 + t * 0.5, t * (i ? -0.7 : 0.6), 0));
    const beat = (t * 1.2) % 1,
      bp = Math.exp(-beat * 9) + 0.6 * Math.exp(-Math.abs(beat - 0.22) * 14);
    heart.scale.setScalar(1 + 0.12 * bp);
    heart.rotation.y = Math.sin(t * 0.8) * 0.5;
    eye.rotation.set(0.5, -0.3 + Math.sin(t * 0.7) * 0.55, 0);
    const now = new Date(Date.now() + 5 * 36e5),
      H = now.getUTCHours() + now.getUTCMinutes() / 60;
    hh.rotation.z = (-H / 12) * 6.283;
    mm.rotation.z = -(H % 1) * 6.283;
    coin.rotation.y = Math.sin(t * 0.7) * 0.7;
    steam.forEach((s) => {
      const u = (t * 0.3 + s.userData.o) % 1;
      s.position.set(1.6 + Math.sin(u * 5) * 0.12 + u * 0.3, 4.35 + u * 1.6, -0.7);
      s.scale.setScalar(0.5 + u * 1.3);
      s.material.opacity = 0.32 * (1 - u) * Math.min(1, u * 6);
    });
    clouds.children.forEach((c, i) => {
      c.position.x += dt * (calm ? 0 : 0.3 + i * 0.03);
      if (c.position.x > 75) c.position.x = 0;
      const e = sm(0, 8, c.position.x) * (1 - sm(67, 75, c.position.x));
      c.scale.set(c.userData.k * Math.max(0.001, e), c.userData.k * 0.5 * Math.max(0.001, e), 1);
    });
    folk.forEach((f, i) => {
      f.x += f.s * dt * (calm ? 0 : 1);
      if (Math.abs(f.x) > 38) f.x = -38 * Math.sign(f.s);
      const z = river(f.x) + f.side + f.j,
        y = 0.13;
      fo.position.set(f.x, y + Math.abs(Math.sin(t * 6 + i)) * 0.03, z);
      fo.scale.setScalar(1 - sm(-0.25, 0.05, level - y));
      fo.updateMatrix();
      fm.setMatrixAt(i, fo.matrix);
    });
    fm.instanceMatrix.needsUpdate = true;
    const tx = ((t * 2.4 + 58) % 84) - 42;
    const tz = river(tx) + 6.35;
    lorry.position.set(tx, 0.09, tz);
    lorry.scale.setScalar(Math.max(0.001, 1 - sm(-0.2, 0.1, level - lorry.position.y)));
    lorry.rotation.y = -Math.atan(river(tx + 0.5) * 2 - river(tx) * 2);
    const bx = ((t * 0.9 + 40) % 90) - 45;
    boat.position.set(bx, level + Math.sin(t * 2) * 0.06, river(bx));
    boat.rotation.set(Math.sin(t * 1.3) * 0.06, 0.2, Math.sin(t * 1.7) * 0.07);
    R.render(S, cam);
    label();
  }

  document.addEventListener(
    "visibilitychange",
    () => {
      clock.getDelta();
      R.setAnimationLoop(document.hidden ? null : frame);
    },
    { signal },
  );
  R.setAnimationLoop(frame);
  root.dataset.ready = "";

  return {
    go,
    plant(days) {
      if (!planted && days.length) {
        planted = true;
        makeField(S, tools, days);
      }
    },
    light(u) {
      skyAim = u;
    },
    stop() {
      off.abort();
      history.scrollRestoration = "auto";
      watch.disconnect();
      R.setAnimationLoop(null);
      $("#names").replaceChildren();
      root.style.background = "";
      S.traverse((o) => {
        const m = o as T.Mesh;
        m.geometry?.dispose();
        for (const x of [m.material].flat())
          if (x) {
            for (const v of Object.values(x)) if (v instanceof T.Texture) v.dispose();
            x.dispose();
          }
      });
      S.environment?.dispose();
      R.dispose();
      R.forceContextLoss();
    },
  };
}
