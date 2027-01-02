import * as T from "three";
import type { Day } from "@/site/contributions";
import { GH, PROJECTS } from "@/site/data";
import { COLOR } from "../colors";
import { makeBuildings } from "./buildings";
import { makeTools, rest, slowly } from "./kit";
import { land, mix, PAD, plot, reseed, river, sm } from "./land";
import { makePath } from "./path";
import { DIR, makeField, makeGround, makeScenery, makeSky } from "./scenery";

export type Town = {
  go: (id: string, quick?: boolean) => void;
  plant: (days: Day[]) => void;
  light: (u: number) => void;
  show: () => Promise<void>;
  stop: () => void;
};

/* go: move to a section. plant: add the GitHub field. light: set the time of day (0 to 1).
   show: get everything ready and start drawing. stop: free everything.

   Draws the town behind the page and walks the camera through it as the page scrolls.
   root holds the page's words; the camera stops are its sections. Throws if the browser has no WebGL.
   The town is built in small slices, so the page stays responsive meanwhile. */
export async function startTown(root: HTMLElement): Promise<Town> {
  const $ = (s: string) => root.querySelector(s) as HTMLElement,
    calm = matchMedia("(prefers-reduced-motion:reduce)").matches,
    off = new AbortController(),
    { signal } = off;
  let planted = false;
  const R = new T.WebGLRenderer({ canvas: $("#c") as HTMLCanvasElement, antialias: true, alpha: true });
  const small = Math.min(innerWidth, innerHeight) < 700; // a phone, either way up
  // How many pixels to draw is chosen once, before the town shows (see settle below), and never while you scroll.
  const MEMO = "town-pixels";
  let ratio = Math.min(devicePixelRatio, 1.5);
  R.shadowMap.autoUpdate = false;
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.BasicShadowMap; // kit.ts smooths its edges
  R.toneMapping = T.NoToneMapping;
  const S = new T.Scene(),
    cam = new T.PerspectiveCamera(32, 1, 0.5, 260);
  const fog = (S.fog = new T.Fog("#fff", 62, 140));
  const sun = new T.DirectionalLight("#fff", 3);
  sun.castShadow = true;
  // One shadow picture of the whole town. Nothing in it moves, so it is drawn once and again only when the sun moves.
  sun.shadow.mapSize.setScalar(small ? 2048 : 3072);
  sun.shadow.normalBias = 0.06;
  Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 38, bottom: -38, near: 1, far: 160 });
  sun.target.position.set(3, 0, 0);
  const sky = new T.HemisphereLight("#fff", "#7a9a5a", 1.4);
  S.add(sun, sun.target, sky);

  await rest();
  reseed();
  const tools = makeTools(),
    { mats, glass, boards } = tools;
  await rest();
  makeSky(R, S);
  await rest();
  const { water, wu } = await slowly(makeGround(S, tools));
  const { B, paving, siren, mind, rings, heart, eye, beam, hh, mm, coin, steam, skin, led } = await slowly(makeBuildings(S, tools));
  const { clouds, cloudM, folk, fo, fm, fh, under, lorry, boat, night, flock, lampM, shade, spots } = await slowly(makeScenery(S, tools, B, paving, led));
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
    [0, "#7fb2d9", "#e3edf0", "#ffe9cc", 2.7, 0.55, 36, 24, 0],
    [0.3, "#6aa6d6", "#dfeaf0", "#fff6ea", 3, 0.58, 32, 36, 0],
    [0.55, "#7ba3c4", "#f3e2c6", "#ffdfb4", 2.9, 0.58, -34, 26, 0],
    [0.72, "#4a4f80", "#d98f72", "#ffb27a", 2.5, 0.58, -40, 15, 0.5],
    [0.86, "#2c3860", "#8d7793", "#a9aede", 0.9, 0.7, -30, 28, 0.9],
    [1, "#0c1730", "#2c4166", "#a9bdf0", 0.85, 0.6, 30, 34, 1],
  ];
  const ca = new T.Color(),
    cb = new T.Color(),
    lerpC = (a: string, b: string, t: number) => ca.set(a).lerp(cb.set(b), t);
  let lit = 0,
    skyNow = 0,
    skyAim = 0,
    sunAt = -1; // the time of day the shadows were drawn for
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
    // On a big change (the Night button) the sun dims, moves while it is dim, and comes back: one new shadow picture, no stutter.
    const turn = Math.abs(skyAim - sunAt);
    sun.intensity = n(4) * (turn > 0.06 && sunAt >= 0 ? Math.max(0.12, 1 - (1 - Math.abs(skyAim - u) / turn) * 2.4) : 1);
    sky.intensity = n(5) * 2.5; // also the light that bounces off the ground and the sky
    sky.color.set(low).lerp(cb.set("#fff"), 0.65);
    lit = n(8);
    lampM.opacity = lit * 0.34;
    shade.opacity = 0.5 - 0.15 * lit;
    wu.haze.value.set(low);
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
  }
  function moveSun(u: number) {
    sunAt = u;
    const i = Math.max(
        1,
        day.findIndex((d, j) => j && u <= d[0]),
      ),
      a = day[i - 1],
      b = day[i],
      t = (u - a[0]) / (b[0] - a[0]);
    sun.position.set(mix(a[6], b[6], t), mix(a[7], b[7], t), 19); // from the side, so you can see the shadows
    wu.sun.value.copy(sun.position).normalize();
    sun.position.add(sun.target.position);
    R.shadowMap.needsUpdate = true;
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
  type Stop = { e: HTMLElement; b: T.Box3; d: [number, number, number]; low?: 1; y: number; edge: number }; // y: where the page rests. edge: where it starts.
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
  // The camera travels one smooth path through every stop (see path.ts) and keeps moving for as long as the page does.
  const solids = Object.values(B).map((b) => {
      const q = new T.Box3().setFromObject(b.children[0]);
      return [q.min.x, q.max.x, q.max.y, q.min.z, q.max.z];
    }),
    crowns = spots.map(([x, y, z, k]) => [x - 1.3 * k, x + 1.3 * k, y + 3.2 * k, z - 1.3 * k, z + 1.3 * k]),
    path = makePath([...solids, ...crowns]);
  // Where the page rests for a stop: its card is up and its building in place. Everything that jumps uses this.
  const target = (s: Stop) => s.y;
  const here = () =>
    Math.max(
      0,
      stops.findLastIndex((s, i) => !i || scrollY >= s.edge),
    );
  let walls: { x0: number; x1: number; y0: number; y1: number; fixed: boolean }[] = []; // words and buttons the names must not touch
  function size() {
    const c = $("#c"),
      W = c.clientWidth,
      H = c.clientHeight,
      before = w && W != w ? path.place(scrollY) : null; // the window changed shape: stay at the same place on the walk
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
    const tall: number[] = [];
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
      tall[i] = i == last - 1 ? top + n + gap : phone ? Math.max(vis * 0.65, n + 16) : vis;
      return top;
    });
    const hero = $("#top .slow"),
      hint = hero.getBoundingClientRect();
    hero.style.visibility = [...root.querySelectorAll("#top > div > *")].some((e) => {
      const r = e.getBoundingClientRect();
      return r.bottom + 6 > hint.top && r.top < hint.bottom && r.right > hint.left && r.left < hint.right;
    })
      ? "hidden"
      : "";
    walls = [
      ...[...root.querySelectorAll("header > *")].map((e) => ({ e, fixed: true })),
      ...[...root.querySelectorAll("#top > div > *, #top .slow, #contact > div > *, .foot")].map((e) => ({ e, fixed: false })),
    ].map(({ e, fixed }) => {
      const r = e.getBoundingClientRect(),
        y = fixed ? 0 : scrollY;
      return { x0: r.left - 4, x1: r.right + 4, y0: r.top + y - 4, y1: r.bottom + y + 4, fixed };
    });
    const shots = stops.map((s, i) => {
      const r = s.e.firstElementChild!.getBoundingClientRect(),
        n = r.height,
        y = rest[i] || parseFloat(getComputedStyle(s.e).paddingTop);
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
      if (i == 1)
        wide = fit(
          { b: TOWN, d: phone ? [-1, 0.62, 0.42] : [-0.32, 0.62, 1] },
          phone ? [w * 0.04, w * 0.96, 84, area[3]] : [r.right + 16, w - 16, 84, h * 0.97],
        );
      const v = fit(s, area);
      return [...v.p.toArray(), ...v.t.toArray(), v.x, v.y, v.r];
    });
    // How far the page scrolls from stop to stop. Long flights get more of it, so the speed stays even.
    const gaps = stops
        .slice(1)
        .map((_, i) => (!i ? vis + tall[1] / 2 : i == last - 1 ? tall[i] + vis * 0.15 : (tall[i] + (i + 1 == last - 1 ? vis * 0.7 : tall[i + 1])) / 2)),
      more = path.plan(shots, gaps);
    let at = stops[0].e.offsetHeight;
    stops.forEach((s, i) => {
      if (!i) s.y = s.edge = 0;
      else if (i < last) {
        const a = i == 1 ? more[0] : more[i - 1] / 2,
          b = i == last - 1 ? more[i] : more[i] / 2,
          half = i == last - 1 ? vis * 0.35 : tall[i] / 2;
        s.edge = at;
        s.y = at + half + a;
        const all = i == last - 1 ? tall[i] + half + a + b + vis * 0.15 : tall[i] + a + b;
        s.e.style.height = `${Math.round(all)}px`;
        at += Math.round(all);
      }
    });
    leave = stops[last - 1].y + more[last - 1] + vis * 0.15;
    stops[last].y = document.documentElement.scrollHeight - innerHeight;
    stops[last].edge = (leave + stops[last].y) / 2;
    const moved = path.lay(stops.map((s) => s.y));
    if (before) scrollTo({ top: path.find(before), behavior: "instant" });
    if (moved && !first) fly(0.35); // the stops changed under a camera that was already showing: glide over
  }
  const pos = V(),
    tgt = V(),
    ptr = { x: 0, y: 0 },
    look = { x: 0, y: 0 };
  let first = true,
    far = 0,
    near = 30,
    leave = 0, // where the last card starts to scroll away
    sy = 0; // the page's position, smoothed: the only smoothing between the page and the camera
  // at: camera x y z, what it looks at x y z, picture shift x y, distance
  const at = new Float64Array(9),
    goal = new Float64Array(9),
    from = new Float64Array(9);
  // A jump (a link, a building, the scroll bar) does not race along the path. The camera glides straight over to it.
  let flight = 1,
    long = 1,
    haste = 1;
  function fly(time: number) {
    from.set(at);
    flight = 0;
    long = time;
    haste = 1;
    sy = scrollY;
  }
  // Any scrolling by hand hurries a glide along; the page itself already follows the hand.
  for (const e of ["wheel", "touchmove", "keydown"]) addEventListener(e, () => (haste = 2.5), { signal, passive: true });
  const watch = new ResizeObserver(size);
  watch.observe($("main"));
  stops.forEach((s) => watch.observe(s.e.firstElementChild!));
  addEventListener("resize", size, { signal });
  size();
  let was = -1;
  const shown: number[] = [];
  function show(i: number, o: number) {
    if (shown[i] === o) return;
    shown[i] = o;
    const { style } = stops[i].e.firstElementChild as HTMLElement;
    style.opacity = String(o);
    style.pointerEvents = o < 0.5 ? "none" : ""; // a card you cannot see must not catch clicks
  }
  function aim(dt: number) {
    const c = scrollY,
      last = stops.length - 1,
      end = stops[last].y,
      fade = vis * 0.055;
    // Cards change places right on the border between two sections, both at rest. The first and last screens scroll in
    // and out, so they fade slower.
    const now = here();
    for (let i = Math.max(0, now - 2); i <= Math.min(last, now + 2); i++) {
      const s = stops[i],
        next = stops[i + 1];
      let o: number;
      if (calm) o = +(i == now);
      else {
        o = !i ? 1 : i == 1 ? sm(0.46, 0.78, c / s.edge) : i == last ? sm(0.25, 0.6, (c - leave) / (end - leave)) : sm(s.edge, s.edge + fade, c);
        o *= !i
          ? 1 - sm(0.4, 0.8, c / next.edge)
          : i == last
            ? 1
            : i == last - 1
              ? 1 - sm(0.6, 0.95, (c - leave) / (end - leave))
              : 1 - sm(next.edge - fade, next.edge, c);
      }
      show(i, o);
    }
    if (now != was) for (let i = 0; i <= last; i++) if (Math.abs(i - now) > 2) show(i, 0);
    was = now;

    if (Math.abs(c - sy) > vis * 2.5 && !first && !calm) fly(0.7);
    sy = first ? c : sy + (c - sy) * (1 - Math.exp(-18 * dt));
    if (Math.abs(c - sy) < 0.05) sy = c;
    path.pose(calm ? stops[now].y : sy, goal);
    far += ((rise > 0 ? 1 : 0) - far) * (calm ? 1 : 1 - Math.exp(-dt * 2.5));
    if (far > 0.001) {
      const v = wide;
      for (let i = 0; i < 3; i++) {
        goal[i] = mix(goal[i], v.p.getComponent(i), far);
        goal[i + 3] = mix(goal[i + 3], v.t.getComponent(i), far);
      }
      goal[6] = mix(goal[6], v.x, far);
      goal[7] = mix(goal[7], v.y, far);
      goal[8] = mix(goal[8], v.r, far);
    }
    if (first || calm) flight = 1;
    if (flight < 1) {
      flight = Math.min(1, flight + (dt / long) * haste);
      const f = flight * flight * flight * (flight * (flight * 6 - 15) + 10),
        up = Math.min(9, Math.max(0, Math.hypot(goal[0] - from[0], goal[1] - from[1], goal[2] - from[2]) - 12) * 0.2); // over the roofs
      for (let i = 0; i < 9; i++) at[i] = mix(from[i], goal[i], f);
      at[1] += up * Math.sin(f * Math.PI);
    } else at.set(goal);
    const snap = first;
    first = false;
    pos.fromArray(at);
    tgt.fromArray(at, 3);
    near = at[8];
    cam.position.copy(pos);
    if (!calm) {
      const k = 1 - Math.exp(-dt * 7);
      look.x += (ptr.x - look.x) * k;
      look.y += (ptr.y - look.y) * k;
      cam.position.x += look.x * 0.8;
      cam.position.y -= look.y * 0.5;
    }
    cam.lookAt(tgt);
    cam.setViewOffset(w, h, -at[6], -at[7], w, h);
    if (skyNow != skyAim || snap) {
      skyNow = snap || Math.abs(skyAim - skyNow) < 0.002 ? skyAim : skyNow + (skyAim - skyNow) * (1 - Math.exp(-dt * 2.2));
      const turn = Math.abs(skyAim - sunAt);
      if (snap || turn <= 0.06 || Math.abs(skyAim - skyNow) < turn * 0.55) if (sunAt != skyAim) moveSun(skyAim);
      setDay(skyNow);
    }
    fog.near = Math.max(40, near - 2);
    fog.far = Math.max(125, near + 80);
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
  const board = $("#names");
  let seen = -1;
  // The GitHub sign, and the link under it. The link in the field's card is the one for keyboards and screen readers.
  let sign: T.Vector3[] = [];
  const gh = document.createElement("a");
  gh.href = GH;
  gh.target = "_blank";
  gh.rel = "noreferrer";
  gh.tabIndex = -1;
  gh.title = "See my GitHub";
  gh.innerHTML = '<img src="/icons/github.webp" alt="">';
  const mark = (b?: T.Box3) => {
    if (!b || off.signal.aborted) return;
    sign = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => V(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z));
    board.append(gh);
  };
  function label() {
    const o = Math.max(far, 1 - sm(0, h * 0.22, scrollY), sm(leave, stops.at(-1)!.y, scrollY) ** 3);
    if (o != seen) {
      seen = o;
      board.style.opacity = String(o);
      board.style.visibility = o < 0.02 ? "hidden" : "";
    }
    if (o < 0.02) return;
    const used: number[][] = [];
    const clear = (l: number, r: number, y: number, b: number) =>
      l > 0 &&
      r < w &&
      b < vis &&
      !used.some((u) => l < u[1] && r > u[0] && Math.abs(y - u[2]) < 29) &&
      !walls.some((k) => l < k.x1 && r > k.x0 && y < k.y1 - (k.fixed ? 0 : scrollY) && b > k.y0 - (k.fixed ? 0 : scrollY));
    const at = sign.map((c) => (tp.copy(c).project(cam), [((tp.x + 1) * w) / 2, ((1 - tp.y) * h) / 2])),
      xs = at.map((a) => a[0]),
      ys = at.map((a) => a[1]),
      [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    for (const tag of tags) {
      const { e, p } = tag;
      tp.copy(p).project(cam);
      const x = ((tp.x + 1) * w) / 2;
      let y = ((1 - tp.y) * h) / 2;
      // Leave out a name that would cover another one or any words, or run off the screen.
      tag.half ||= e.offsetWidth / 2 + 3;
      const l = x - tag.half,
        r = x + tag.half;
      if (l < x1 && r > x0 && y < y1 && y + tag.high > y0) y = y0 - tag.high; // sit above the GitHub sign, not on it
      e.style.transform = `translate(${x}px,${y}px) translate(-50%,0)`;
      const fits = clear(l, r, y, y + tag.high);
      e.style.visibility = fits ? "" : "hidden";
      if (fits) used.push([l, r, y]);
    }
    if (sign.length) {
      const x = (x0 + x1) / 2,
        y = y1;
      gh.style.transform = `translate(${x}px,${y}px) translate(-50%,0)`;
      gh.style.visibility = clear(x - 16, x + 16, y, y + 32) ? "" : "hidden";
    }
  }

  // --- pointer -----------------------------------------------------------------
  const ray = new T.Raycaster(),
    mp = new T.Vector2(),
    tip = $("#tip");
  let hov: string | null = null;
  const hit = (e: { clientX: number; clientY: number }) => {
    mp.set((e.clientX / w) * 2 - 1, 1 - (e.clientY / h) * 2);
    ray.setFromCamera(mp, cam);
    const r = ray.intersectObjects(Object.values(B), true)[0];
    return r?.object.userData.slug as string | undefined;
  };
  // Looking up what is under the pointer is slow, so it happens once per frame at most, and not while the page moves.
  let mouse = null as { clientX: number; clientY: number } | null;
  $("#c").addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType == "touch") return;
      ptr.x = e.clientX / w - 0.5;
      ptr.y = e.clientY / h - 0.5;
      mouse = { clientX: e.clientX, clientY: e.clientY };
    },
    { signal },
  );
  function hover() {
    if (!mouse || sy != scrollY || flight < 1) return;
    const e = mouse;
    mouse = null;
    hov = hit(e) || null;
    $("#c").style.cursor = hov ? "pointer" : "";
    tip.style.opacity = hov ? "1" : "0";
    if (hov) {
      tip.textContent = names[hov] || (hov == "work" ? "Experience" : "Awards");
      tip.style.transform = `translate(${Math.min(e.clientX + 16, w - 190)}px,${e.clientY + 14}px)`;
    }
  }
  $("#c").addEventListener(
    "pointerleave",
    () => {
      hov = mouse = null;
      tip.style.opacity = "0";
    },
    { signal },
  );
  // Goes straight to a stop; the page itself never glides, only the camera does. quick: the camera jumps too.
  const go = (id: string, quick = false) => {
    const s = stops.find((s) => s.e.id == id);
    if (!s) return;
    scrollTo({ top: target(s), behavior: "instant" });
    if (quick || calm) first = true;
    else if (ready) fly(0.75);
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
    slow = 0,
    calmFor = 0,
    late = 0,
    stale = false, // the shadows need drawing again
    spare = 1; // the one change of sharpness a visit may have, if the computer turns out slower than it looked
  function frame() {
    const raw = clock.getDelta(),
      dt = Math.min(0.05, raw);
    calmFor = sy == scrollY && flight == 1 ? calmFor + raw : 0;
    if (raw < 0.2) {
      slow += raw;
      if (++n % 90 == 0) {
        if (slow / 90 > 0.021 && ratio > 1) late++;
        else late = 0;
        slow = 0;
      }
    }
    if (stale && calmFor > 0.3) {
      stale = false;
      R.shadowMap.needsUpdate = true;
    }
    if (late > 1 && spare && calmFor > 1) {
      spare = late = 0;
      sharp(ratio > 1.25 ? 1.25 : 1);
    }
    if (!calm) t += dt;
    aim(dt);
    if (rise && scrollY > stops[2].edge) {
      rise = 0;
      rangeEl.value = "0";
    }
    level += (LOW + rise * HIGH - level) * (1 - Math.exp(-dt * 3));
    water.position.y = level;
    wu.t.value = tools.time.value = t;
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
    const H = (Date.now() / 36e5 + 5) % 24; // Islamabad time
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
      fo.rotation.y = f.s > 0 ? Math.PI / 2 : -Math.PI / 2;
      fo.position.set(f.x, y + Math.abs(Math.sin(t * 6 + i)) * 0.03, z);
      fo.scale.setScalar(1 - sm(-0.25, 0.05, level - y));
      fo.updateMatrix();
      fm.setMatrixAt(i, fo.matrix);
      fh.setMatrixAt(i, fo.matrix);
      fo.position.y = 0.15;
      fo.scale.multiplyScalar(0.62);
      fo.updateMatrix();
      under.setMatrixAt(i, fo.matrix);
    });
    fm.instanceMatrix.needsUpdate = fh.instanceMatrix.needsUpdate = true;
    const tx = ((t * 2.4 + 58) % 84) - 42;
    const tz = river(tx) + 6.35;
    lorry.position.set(tx, 0.09, tz);
    lorry.scale.setScalar(Math.max(0.001, 1 - sm(-0.2, 0.1, level - lorry.position.y)));
    lorry.rotation.y = -Math.atan(river(tx + 0.5) * 2 - river(tx) * 2);
    fo.position.set(tx, 0.1, tz);
    fo.rotation.y = lorry.rotation.y;
    fo.scale.set(3.3 * lorry.scale.x, 1, 1.7 * lorry.scale.x);
    fo.updateMatrix();
    fo.rotation.y = 0;
    under.setMatrixAt(folk.length, fo.matrix);
    under.instanceMatrix.needsUpdate = true;
    // The flock rounds the town once in about a minute and a half; each bird keeps its own place in it.
    flock.forEach((b, i) => {
      const a = t * 0.07 + b.a + 0.06 * Math.sin(t * 0.4 + i);
      fo.position.set(6 + Math.cos(a) * (27 + b.r), 15 + b.y + Math.sin(t * 0.6 + i * 1.3) * 0.5, -9 + Math.sin(a) * (15 + b.r * 0.6));
      fo.rotation.y = Math.atan2(-Math.sin(a) * 27, Math.cos(a) * 15);
      fo.scale.setScalar(b.k * (1 - lit * 0.999));
      fo.updateMatrix();
      b.q.setMatrixAt(i, fo.matrix);
    });
    fo.rotation.y = 0;
    flock[0].q.instanceMatrix.needsUpdate = true;
    const bx = ((t * 0.9 + 40) % 90) - 45;
    boat.position.set(bx, level + Math.sin(t * 2) * 0.06, river(bx));
    boat.rotation.set(Math.sin(t * 1.3) * 0.06, 0.2, Math.sin(t * 1.7) * 0.07);
    R.render(S, cam);
    label();
    hover();
  }

  document.addEventListener(
    "visibilitychange",
    () => {
      clock.getDelta();
      if (ready) R.setAnimationLoop(document.hidden ? null : frame);
    },
    { signal },
  );
  function sharp(r: number) {
    if (r != R.getPixelRatio()) R.setPixelRatio((ratio = r));
    try {
      localStorage.setItem(MEMO, `${r} ${w}x${h}`);
    } catch {
      /* storage is blocked: it is measured again next time */
    }
  }
  const gl = R.getContext() as WebGL2RenderingContext;
  /* Waits until the graphics chip has finished, without holding up the page. */
  const drawn = () =>
    new Promise<void>((go) => {
      if (!gl.fenceSync) return void setTimeout(go, 30);
      const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)!,
        t0 = performance.now();
      gl.flush();
      const look = () => {
        if (gl.clientWaitSync(f, 0, 0) == gl.TIMEOUT_EXPIRED && performance.now() - t0 < 500) return void setTimeout(look, 1);
        gl.deleteSync(f);
        go();
      };
      look();
    });
  /* The browser finishes a shader the first time it is drawn. Doing that here, one at a time and out of sight, keeps the first scroll smooth. */
  async function warm(top: T.Object3D, until: number) {
    const kinds = new Map<string, T.Object3D[]>();
    top.traverse((o) => {
      const m = (o as T.Mesh).material as T.Material | undefined;
      if (!m) return;
      const k = `${m.type} ${(m as T.MeshBasicMaterial).map ? 1 : 0} ${m.side} ${m.transparent} ${(m as T.MeshBasicMaterial).vertexColors} ${(o as T.InstancedMesh).isInstancedMesh} ${!!(o as T.InstancedMesh).instanceColor} ${o.receiveShadow} ${m.customProgramCacheKey()}`;
      kinds.set(k, [...(kinds.get(k) || []), o]);
      o.layers.set(1);
    });
    const draw = (list: T.Object3D[]) => {
      const seen = list.map((o) => o.frustumCulled);
      list.forEach((o) => ((o.frustumCulled = false), o.layers.set(0)));
      R.render(S, cam);
      list.forEach((o, i) => ((o.frustumCulled = seen[i]), o.layers.set(1)));
      return drawn();
    };
    for (const list of kinds.values()) {
      if (off.signal.aborted) return;
      if (performance.now() > until) break;
      for (const v of Object.values((list[0] as T.Mesh).material)) if (v instanceof T.Texture) R.initTexture(v);
      await draw([list[0]]);
    }
    // Then everything once, also what is off screen now, so nothing has to be sent to the graphics chip while you scroll.
    const all = [...kinds.values()].flat();
    for (let i = 0; i < all.length && performance.now() < until; i += 6) await draw(all.slice(i, i + 6));
    top.traverse((o) => o.layers.set(0));
  }
  /* Everything slow happens here, before the town shows: shaders, pictures, shadows, and how sharp this computer can draw. */
  async function settle() {
    clock.getDelta();
    first = true;
    skyNow = skyAim;
    aim(0);
    S.updateMatrixWorld();
    R.shadowMap.needsUpdate = false;
    // A busy computer may stall here. The town shows after a few seconds anyway, only less smoothly at first.
    const until = performance.now() + 4000;
    await Promise.race([R.compileAsync(S, cam), new Promise((go) => setTimeout(go, 4000))]);
    await warm(S, until);
    for (const m of boards) {
      R.initTexture(m.map!);
      await rest();
    }
    let memo: string[] = [];
    try {
      memo = (localStorage.getItem(MEMO) || "").split(" ");
    } catch {
      /* storage is blocked */
    }
    const info = gl.getExtension("WEBGL_debug_renderer_info"),
      name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    // Graphics built into the processor start lower; 1.5 is the most for any screen.
    ratio = Math.min(devicePixelRatio, !small && /intel|swiftshader|llvmpipe/i.test(name) ? 1.25 : 1.5);
    const known = memo[1] == `${w}x${h}` && +memo[0] >= 1;
    if (known) ratio = Math.min(ratio, +memo[0]);
    if (ratio != R.getPixelRatio()) R.setPixelRatio(ratio);
    await rest();
    R.shadowMap.needsUpdate = true;
    frame();
    await drawn();
    if (known || off.signal.aborted) return;
    // Three pictures in a row, timed: a chip that idles in between looks slower than it is.
    let best = 99;
    for (let i = 0; i < 4; i++) {
      const t0 = performance.now();
      for (let j = 0; j < 3; j++) R.render(S, cam);
      await drawn();
      best = Math.min(best, (performance.now() - t0) / 3);
    }
    sharp(ratio > 1 && best > 15 ? 1 : ratio);
  }
  let ready = false;

  return {
    go,
    plant(days) {
      if (planted || !days.length) return;
      planted = true;
      const field = makeField(tools, days);
      const box = field.userData.sign as T.Box3 | undefined;
      if (!ready) {
        mark(box);
        return void S.add(field);
      }
      // The days can arrive while you are already scrolling. Get the field ready out of sight, and redraw the shadows when it is quiet.
      R.compileAsync(field, cam, S).then(() => {
        S.add(field);
        mark(box);
        stale = true;
      });
    },
    light(u) {
      skyAim = u;
    },
    async show() {
      await settle();
      if (off.signal.aborted) return;
      ready = true;
      clock.getDelta();
      if (!document.hidden) R.setAnimationLoop(frame);
      root.dataset.ready = "";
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
