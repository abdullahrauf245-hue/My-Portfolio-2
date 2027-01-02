import * as T from "three";
import { JOBS } from "@/site/data";
import { DARK, FONT, GOLD, MAROON as MT, PAVE, STONE, WALL as W, WOOD, type Tools } from "./kit";
import { land, mix, PAD, plot, river, rnd } from "./land";

/* One building per project, the ImagineArt tower and the trophy. Returns them with the parts that move.
   Each yield is a place where the page may take a breath (see slowly in kit.ts). */
export function* makeBuildings(S: T.Scene, tools: Tools) {
  const { std, canvas, kit, Q, board, flat, ball } = tools;
  const paving = kit(),
    B: Record<string, T.Group> = {};
  let k: ReturnType<typeof kit>, g: T.Group;
  // The paving reaches below the grass, so slopes never leave a gap.
  function place(
    slug: string,
    k: ReturnType<typeof kit>,
    sign?: [text: string, background: string, colour?: string],
    sy = 0,
    sz = 0,
    sw?: number,
  ) {
    const [x, dz, y] = PAD[slug],
      [pw, pd] = plot(slug),
      Z = river(x) + dz,
      g = k.done();
    g.position.set(x, y - 0.05, Z);
    if (sign) {
      const b = board(sign[0], sign[1], sign[2], sw);
      b.position.set(0, sy, sz);
      g.add(b);
    }
    g.userData.slug = slug;
    g.traverse((o) => (o.userData.slug = slug));
    S.add(g);
    B[slug] = g;
    paving.box(pw, 2, pd, PAVE, x, y - 1.9, Z).box(pw + 0.3, 2, pd + 0.3, STONE, x, y - 1.95, Z);
    // A path follows the ground from the road to the paving.
    const f = dz < 0 ? 1 : -1,
      p = [],
      n = 8,
      at = (i: number, e: number) => {
        const z = mix(Z + f * (pd / 2 - 0.1), river(x) - f * 7.7, i / n);
        return [x + e, Math.max(land(x - 1, z), land(x, z), land(x + 1, z), 0.02) + 0.1, z];
      };
    for (let i = 0; i < n; i++) {
      const A = at(i, -f),
        B_ = at(i, f),
        C = at(i + 1, -f),
        E = at(i + 1, f);
      p.push(...A, ...C, ...B_, ...B_, ...C, ...E);
    }
    const G = new T.BufferGeometry();
    G.setAttribute("position", new T.Float32BufferAttribute(p, 3));
    G.computeVertexNormals();
    paving.geo(G, PAVE);
    return g;
  }

  // Khabardar: river station. The striped staff stands in the water and measures it.
  yield;
  k = kit()
    .cyl(1.75, 1.85, 0.4, STONE)
    .cyl(1, 1.28, 4.5, W, 0, 0.4)
    .cyl(1.17, 1.2, 0.55, "#3f5fa8", 0, 1.9)
    .cyl(1.5, 1.5, 0.14, DARK, 0, 4.9)
    .cyl(0.72, 0.72, 0.25, W, 0, 5.04)
    .cyl(0.98, 0.98, 0.14, "#3f5fa8", 0, 6.35)
    .pyr(1, 0.75, "#3f5fa8", 0, 6.49, 0, 28)
    .cyl(0.04, 0.04, 0.7, DARK, 0, 7.1, 0, 8);
  k.pane(Q(new T.CylinderGeometry(0.7, 0.7, 1.1, 20), 0, 5.8, 0));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.283;
    k.cyl(0.025, 0.025, 0.5, DARK, Math.cos(a) * 1.42, 5, Math.sin(a) * 1.42, 6);
  }
  k.geo(Q(new T.TorusGeometry(1.42, 0.03, 6, 40), 0, 5.5, 0, 0, Math.PI / 2), DARK);
  for (let i = 0; i < 8; i++) k.box(0.36, 0.5, 0.12, i % 2 ? "#c0392f" : "#f4f4f0", 1.7, -2 + i * 0.5, 5.5);
  k.box(0.75, 1.5, 0.2, "#3f5fa8", 0, 0.4, 1.2).win(0.4, 0.7, 0, 3.6, 1.08);
  g = place("khabardar", k, ["Khabardar", "#3f5fa8"], 2.95, 1.3, 2.7);
  const siren = ball(0.16, "#ff3b30", { emissive: "#ff2010", emissiveIntensity: 0.2 });
  siren.position.y = 7.85;
  g.add(siren);

  // Jarvis: a dark, quiet house with the assistant floating above it
  yield;
  k = kit()
    .box(4.6, 2.5, 3.6, "#46525a")
    .box(2, 2.5, 0.14, WOOD, -1.2, 0, 1.8)
    .box(5.1, 0.22, 4.2, "#2e363c", 0, 2.5)
    .box(0.9, 1.9, 0.1, "#2b2522", -1.2, 0, 1.9)
    .win(1.7, 1.7, 1.1, 0.45, 1.82, "#2e363c")
    .cyl(0.75, 0.85, 0.2, "#2e363c", 0, 2.72)
    .pane(Q(new T.CylinderGeometry(0.6, 0.6, 0.1, 24), 0, 2.95, 0));
  for (let i = 0; i < 9; i++) k.box(0.03, 2.5, 0.04, "#6e4c33", -2.1 + i * 0.22, 0, 1.88);
  g = place("jarvis", k, ["Jarvis 2.0", "#2e363c", "#bfeaf5"], 2.25, 2, 2.1);
  const mind = ball(0.55, "#8fdcf0", { emissive: "#2fb4dd", emissiveIntensity: 0.55, roughness: 0.2 });
  mind.position.y = 4.2;
  g.add(mind);
  const rings = [0, 1].map((i) => {
    const m = new T.Mesh(
      new T.TorusGeometry(0.92 + i * 0.25, 0.022, 8, 60),
      flat("#d9f3fa", { emissive: "#35c9ff", emissiveIntensity: 0.5 }),
    );
    m.position.y = 4.2;
    g.add(m);
    return m;
  });

  // Body Band: open bandstand with a beating heart
  k = kit().cyl(2.7, 2.9, 0.3, STONE, 0, 0, 0, 8).cyl(2.5, 2.6, 0.25, "#ddd7ca", 0, 0.3, 0, 8);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 6.283 + 0.39;
    k.cyl(0.07, 0.09, 2.6, "#f3f0e9", Math.cos(a) * 2.2, 0.5, Math.sin(a) * 2.2, 12);
  }
  k.cyl(2.5, 2.5, 0.22, "#f3f0e9", 0, 3.05, 0, 8)
    .pyr(2.9, 1.25, "#a8445f", 0, 3.27, 0, 8)
    .cyl(0.05, 0.12, 0.6, GOLD, 0, 4.45, 0, 10);
  g = place("body-band", k, ["Body Band", "#a8445f"], 3.2, 2.8, 2.3);
  const hs = new T.Shape();
  hs.moveTo(0, -0.7);
  hs.bezierCurveTo(-1.5, 0.3, -0.7, 1.2, 0, 0.5);
  hs.bezierCurveTo(0.7, 1.2, 1.5, 0.3, 0, -0.7);
  const heart = new T.Mesh(
    new T.ExtrudeGeometry(hs, {
      depth: 0.3,
      bevelSize: 0.14,
      bevelThickness: 0.16,
      bevelSegments: 6,
      curveSegments: 20,
    }).center(),
    flat("#cf2f52", { emissive: "#ff0033", emissiveIntensity: 0.12, roughness: 0.25, envMapIntensity: 0.9 }),
  );
  heart.position.y = 1.75;
  heart.castShadow = true;
  g.add(heart);

  // IntruX: lookout with a sweeping camera
  yield;
  k = kit();
  for (const [x, z] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ])
    k.box(0.18, 5, 0.18, DARK, x, 0, z).box(0.5, 0.2, 0.5, STONE, x, 0, z);
  for (const z of [-1, 1])
    for (const y of [0.4, 2.7]) for (const s of [-1, 1]) k.box(0.06, 2.9, 0.06, DARK, 0, y - 0.35, z, 0, 0, s * 0.76);
  for (const y of [2.6, 4.9]) k.box(2.2, 0.1, 0.1, DARK, 0, y, 1).box(2.2, 0.1, 0.1, DARK, 0, y, -1);
  k.box(3, 0.18, 3, DARK, 0, 5)
    .box(2.2, 1.5, 2.2, WOOD, 0, 5.18)
    .box(2.9, 0.16, 2.9, "#c9722e", 0, 6.68)
    .pyr(2, 0.7, DARK, 0, 6.84)
    .win(1.6, 0.7, 0, 5.65, 1.12, DARK);
  g = place("intrux", k, ["IntruX", "#c9722e"], 4.55, 1.12, 2.1);
  const eye = new T.Group();
  let eyeBeam!: T.Mesh<T.ConeGeometry, T.MeshBasicMaterial>;
  {
    const b = new T.Mesh(new T.BoxGeometry(0.34, 0.32, 0.8), flat("#f1f1ee"));
    b.castShadow = true;
    const l = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.14, 16).rotateX(Math.PI / 2), flat("#111", { roughness: 0.1 }));
    l.position.z = 0.45;
    const beam = new T.Mesh(
      new T.ConeGeometry(1.7, 7, 28, 1, true).translate(0, -3.5, 0).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({
        color: "#fff3c8",
        transparent: true,
        opacity: 0.1,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    );
    beam.position.z = 0.5;
    beam.raycast = () => {};
    eye.add(b, l, beam);
    eyeBeam = beam;
  }
  eye.position.set(1.6, 5.5, 1.45);
  eye.rotation.order = "YXZ";
  g.add(eye);

  // InternPulse: brick office, rated five stars
  yield;
  k = kit()
    .box(4.6, 6.6, 3.6, "#746c98")
    .box(4.9, 0.25, 3.9, "#e6e2da", 0, 6.6)
    .box(4.8, 0.2, 3.8, "#e6e2da", 0, 1.75)
    .box(2, 0.12, 1, "#4c4570", 0, 1.55, 2.2)
    .box(4.62, 1.55, 3.62, "#5d5680");
  k.rows(4, 4, 0.62, 0.8, -1.56, 2.2, 1.81, 1.04, 1.1).rows(2, 1, 1.05, 1.2, -1.5, 0.2, 1.83, 3, 0).win(1.1, 1.5, 0, 0.02, 1.84);
  g = place("internpulse", k, ["InternPulse", "#4c4570"], 7.2, 1.7, 3.6);
  const star = (r: number) => {
    const s = new T.Shape();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 + Math.PI / 2,
        q = i % 2 ? r * 0.45 : r;
      s[i ? "lineTo" : "moveTo"](Math.cos(a) * q, Math.sin(a) * q);
    }
    return new T.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false }).center();
  };
  {
    const G = star(0.3);
    for (let i = 0; i < 5; i++) {
      const m = new T.Mesh(
        G,
        flat(GOLD, {
          metalness: 0.8,
          roughness: 0.3,
          envMapIntensity: 1,
          emissive: "#ffae00",
          emissiveIntensity: 0.12,
        }),
      );
      m.position.set((i - 2) * 0.68, 7.95, 1.7);
      m.castShadow = true;
      g.add(m);
    }
  }

  // WhatsApp Scheduler: post office with a clock running on Islamabad time
  yield;
  k = kit()
    .box(5.2, 2.6, 3.4, W)
    .box(5.3, 0.35, 3.5, STONE)
    .roof(5.8, 1.15, 3.9, "#39735a", 0, 2.6)
    .box(1.6, 5.2, 1.6, W, 0, 0, 1)
    .box(1.8, 0.14, 1.8, "#ddd7ca", 0, 3.5, 1)
    .box(1.85, 0.16, 1.85, "#ddd7ca", 0, 5.2, 1)
    .pyr(1.32, 1.25, "#39735a", 0, 5.36, 1)
    .box(0.85, 1.6, 0.1, "#2a5743", 0, 0, 1.82)
    .rows(2, 1, 0.8, 1, -1.7, 0.95, 1.72, 3.4, 0)
    .cyl(0.2, 0.2, 0.75, "#b23a2e", 2.9, 0, 2.2)
    .cyl(0.03, 0.03, 0.6, GOLD, 0, 6.5, 1, 8);
  g = place("whatsapp-scheduler", k, ["WhatsApp Scheduler", "#39735a"], 2.15, 1.9, 3.9);
  const face = new T.Mesh(
    new T.CylinderGeometry(0.56, 0.56, 0.08, 36).rotateX(Math.PI / 2),
    flat("#fbfaf5", { emissive: "#fff3d6", emissiveIntensity: 0.1 }),
  );
  face.position.set(0, 4.4, 1.82);
  g.add(face);
  const hand = (w: number, l: number) => {
      const m = new T.Mesh(new T.BoxGeometry(w, l, 0.03).translate(0, l / 2, 0), flat("#22282c"));
      m.position.set(0, 4.4, 1.89);
      g.add(m);
      return m;
    },
    hh = hand(0.07, 0.3),
    mm = hand(0.045, 0.46);

  // Muslim Traders: warehouse in the maroon of the new site, with its MT mark on the roof
  yield;
  k = kit()
    .box(6.8, 3, 4.4, "#e9e2d6")
    .box(6.9, 0.9, 4.5, "#a08d80")
    .roof(7.3, 1.35, 4.9, MT, 0, 3)
    .box(7, 0.12, 0.12, "#d8d0c4", 0, 2.96, 2.42)
    .box(6.4, 0.35, 1, STONE, 0, 0, 2.7)
    .box(0.9, 0.8, 0.8, "#a98056", 4.1, 0, 1.7)
    .box(0.8, 0.7, 0.8, "#b98e61", 4.95, 0, 1.4)
    .box(0.7, 0.6, 0.7, "#b98e61", 4.2, 0.8, 1.6);
  for (const x of [-1.75, 1.75]) {
    k.box(2.1, 2, 0.1, "#f4efe8", x, 0.3, 2.22).box(1.8, 1.85, 0.1, "#7d2438", x, 0.3, 2.27);
    for (let i = 0; i < 7; i++) k.box(1.8, 0.04, 0.04, "#5d1626", x, 0.5 + i * 0.25, 2.33);
  }
  g = place("muslim-traders", k, ["Muslim Traders", MT], 2.68, 2.46, 3.6);
  const coin = new T.Group();
  {
    const s = new T.Shape();
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * 6.2832,
        r = 0.98 + 0.09 * Math.abs(Math.sin(a * 6));
      s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
    }
    const m = new T.Mesh(
      new T.ExtrudeGeometry(s, {
        depth: 0.16,
        bevelSize: 0.03,
        bevelThickness: 0.03,
        bevelSegments: 2,
      }).center(),
      flat(MT, { roughness: 0.35, envMapIntensity: 0.8 }),
    );
    m.castShadow = true;
    coin.add(m);
    const t = canvas(256, 256, (x) => {
      x.fillStyle = "#fff";
      x.font = '700 128px "Yeseva One",Georgia,serif';
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillText("MT", 128, 136);
    });
    for (const a of [0, Math.PI]) {
      const f = new T.Mesh(new T.PlaneGeometry(1.9, 1.9).translate(0, 0, 0.12), flat("#fff", { map: t, transparent: true }));
      f.rotation.y = a;
      coin.add(f);
    }
  }
  coin.position.y = 5.7;
  g.add(coin);

  // NUST Pulse: campus hall with columns
  yield;
  k = kit();
  for (let i = 0; i < 3; i++) k.box(6.6 - i * 0.35, 0.18, 4.7 - i * 0.4, "#d9d4c8", 0, i * 0.18);
  k.box(5.4, 2.8, 3, "#e8e4da", 0, 0.54, -0.4)
    .box(5.9, 0.4, 3.9, "#ddd8cc", 0, 3.34)
    .roof(6.1, 1.1, 4, "#5f5c80", 0, 3.74)
    .roof(5.2, 0.8, 4.06, "#e8e4da", 0, 3.8);
  for (let i = 0; i < 6; i++) {
    const x = -2.5 + i;
    k.cyl(0.15, 0.18, 2.7, "#f3f0e8", x, 0.6, 1.45, 18)
      .box(0.46, 0.12, 0.46, "#f3f0e8", x, 0.54, 1.45)
      .box(0.46, 0.12, 0.46, "#f3f0e8", x, 3.24, 1.45);
  }
  k.rows(4, 1, 0.5, 1.5, -2, 1.1, 1.12, 1, 0).box(0.8, 1.9, 0.1, "#4a4763", 0, 0.54, 1.14);
  k.rows(1, 1, 0.5, 1.5, 2, 1.1, 1.12, 1, 0);
  g = place("nust-pulse", k, ["NUST Pulse", "#5f5c80"], 3.54, 2, 2.5);

  // NUST Cafe: a dhaba with an awning and tables outside
  yield;
  k = kit()
    .box(4.8, 2.7, 3, "#d9b18c")
    .box(4.9, 0.5, 3.1, "#9c5b3c")
    .box(5.1, 0.22, 3.3, "#7a4228", 0, 2.7)
    .box(0.6, 1.3, 0.6, "#9c5b3c", 1.6, 2.9, -0.7)
    .box(0.74, 0.12, 0.74, "#7a4228", 1.6, 4.2, -0.7);
  for (let i = 0; i < 10; i++) k.box(0.46, 0.05, 1.35, i % 2 ? "#f3eee4" : "#b4552f", -2.07 + i * 0.46, 1.98, 2.05, 0, 0.32);
  k.win(2.2, 1.05, -0.9, 0.8, 1.52, "#7a4228").box(0.9, 1.8, 0.1, "#5a3320", 1.5, 0, 1.52);
  for (const x of [-2.5, 0, 2.5])
    k.cyl(0.48, 0.48, 0.05, "#efe9dd", x, 0.68, 3.7)
      .cyl(0.04, 0.04, 2.1, DARK, x, 0, 3.7, 8)
      .pyr(0.95, 0.42, x ? "#f3eee4" : "#b4552f", x, 1.95, 3.7, 8)
      .cyl(0.18, 0.18, 0.42, WOOD, x - 0.75, 0, 3.8, 12)
      .cyl(0.18, 0.18, 0.42, WOOD, x + 0.75, 0, 3.65, 12);
  g = place("nust-cafe", k, ["NUST Cafe Menu", "#7a4228"], 2.52, 1.72, 2.9);
  const steam = [0, 1, 2].map((i) => {
    const m = new T.Mesh(new T.SphereGeometry(0.2, 12, 8), new T.MeshBasicMaterial({ color: "#fff", transparent: true }));
    g.add(m);
    m.userData.o = i / 3;
    return m;
  });

  // StudySnap: a library whose floors slide out like a pile of cards
  yield;
  k = kit();
  [
    [0, 0],
    [0.45, 0.1],
    [-0.35, 0],
    [0.25, 0.15],
  ].forEach(([x, z], i) => {
    const y = i * 1.3;
    k.box(4.9, 0.2, 3.5, "#f1ede4", x, y + 1.1, z)
      .box(0.2, 1.1, 3, WOOD, x - 2.1, y, z)
      .box(0.2, 1.1, 3, WOOD, x + 2.1, y, z);
    for (let j = 0; j < 6; j++) k.pane(Q(new T.BoxGeometry(0.62, 1.1, 2.8), x - 1.65 + j * 0.66, y + 0.55, z));
    for (let j = 0; j < 7; j++) k.box(0.05, 1.1, 0.05, WOOD, x - 1.98 + j * 0.66, y, z + 1.42);
  });
  k.box(4.9, 0.12, 3.5, STONE);
  g = place("studysnap", k, ["StudySnap", "#2f5d62"], 5.55, 1.2, 2.6);

  // Kidney Transplant DBMS: hospital
  yield;
  k = kit()
    .box(6, 3, 3.4, "#eeece6")
    .box(2.3, 5, 3.6, "#e2dfd7", -1.2)
    .box(6.2, 0.2, 3.6, "#b8403a", 0, 3)
    .box(2.5, 0.2, 3.8, "#b8403a", -1.2, 5)
    .box(2.2, 0.14, 1.3, "#b8403a", 1.2, 1.75, 2.2)
    .box(0.08, 1.75, 0.08, DARK, 0.25, 0, 2.7)
    .box(0.08, 1.75, 0.08, DARK, 2.15, 0, 2.7)
    .box(1, 0.3, 0.1, "#c0392f", -1.2, 4.05, 1.84)
    .box(0.3, 1, 0.1, "#c0392f", -1.2, 3.7, 1.84);
  k.rows(3, 1, 0.62, 0.75, 0.5, 2.02, 1.72, 0.85, 0)
    .win(1.5, 1.5, 1.2, 0.05, 1.73)
    .rows(2, 2, 0.7, 0.7, -1.65, 0.5, 1.82, 0.9, 1.1)
    .win(0.4, 0.8, -2.7, 1.9, 1.72);
  g = place("kidney-dbms", k, ["Kidney Transplant DBMS", "#b8403a"], 3.32, 1.9, 3.3);

  // ImagineArt (Vyro): the landmark. A glass tower on its own square, the tallest thing in town.
  const cells = 8,
    panel = (lit: boolean) =>
      canvas(512, 512, (x) => {
        const s = 64;
        x.fillStyle = lit ? "#000" : "#e3e7e8";
        x.fillRect(0, 0, 512, 512);
        for (let i = 0; i < cells; i++)
          for (let j = 0; j < cells; j++) {
            const v = rnd();
            if (lit) {
              x.fillStyle = v > 0.34 ? `rgba(255,${(186 + v * 30) | 0},${(104 + v * 50) | 0},${0.4 + v * 0.6})` : "#0a0d10";
              x.fillRect(i * s + 3, j * s + 12, s - 6, s - 14);
            } else {
              const a = (88 + v * 26) | 0;
              x.fillStyle = `rgb(${a - 24},${a + 10},${a + 26})`;
              x.fillRect(i * s + 3, j * s + 12, s - 6, s - 14);
            }
          }
      });
  const skinMap = panel(false),
    skinLit = panel(true);
  for (const t of [skinMap, skinLit]) t.wrapS = t.wrapT = T.RepeatWrapping;
  const skin = std({
    map: skinMap,
    emissiveMap: skinLit,
    emissive: "#fff",
    emissiveIntensity: 0,
    metalness: 0.72,
    roughness: 0.1,
    envMapIntensity: 1.5,
  });
  const led = std({ color: "#f4f2ec", emissive: "#fff1d0", emissiveIntensity: 0 });
  // Walls that follow a rectangle with round corners. One texture cell is one window: .62 wide, .8 high.
  function shaft(w: number, d: number, r: number, y0: number, y1: number, x: number, z: number) {
    const o: number[][] = [];
    for (let c = 0; c < 4; c++)
      for (let i = 0; i <= 8; i++) {
        const a = ((c + i / 8) * Math.PI) / 2,
          sx = c == 0 || c == 3 ? 1 : -1,
          sz = c < 2 ? 1 : -1;
        o.push([sx * (w / 2 - r) + Math.cos(a) * r, sz * (d / 2 - r) + Math.sin(a) * r, Math.cos(a), Math.sin(a)]);
      }
    o.push(o[0]);
    const P: number[] = [],
      N: number[] = [],
      U: number[] = [];
    let u = 0;
    for (let i = 0; i < o.length - 1; i++) {
      const a = o[i],
        b = o[i + 1],
        v = u + Math.hypot(a[0] - b[0], a[1] - b[1]) / (0.62 * cells),
        q = (p: number[], y: number, s: number) => {
          P.push(p[0] + x, y, p[1] + z);
          N.push(p[2], 0, p[3]);
          U.push(s, (y - y0) / (0.8 * cells));
        };
      q(a, y0, u);
      q(a, y1, u);
      q(b, y0, v);
      q(b, y0, v);
      q(a, y1, u);
      q(b, y1, v);
      u = v;
    }
    const G = new T.BufferGeometry();
    G.setAttribute("position", new T.Float32BufferAttribute(P, 3));
    G.setAttribute("normal", new T.Float32BufferAttribute(N, 3));
    G.setAttribute("uv", new T.Float32BufferAttribute(U, 2));
    return G;
  }
  const slab = (w: number, d: number, r: number, h: number, x: number, y: number, z: number) => {
    const s = new T.Shape(),
      a = w / 2,
      b = d / 2;
    s.moveTo(-a + r, -b);
    s.lineTo(a - r, -b);
    s.absarc(a - r, -b + r, r, -Math.PI / 2, 0);
    s.lineTo(a, b - r);
    s.absarc(a - r, b - r, r, 0, Math.PI / 2);
    s.lineTo(-a + r, b);
    s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI);
    s.lineTo(-a, -b + r);
    s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5);
    return new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 10 })
      .rotateX(-Math.PI / 2)
      .translate(x, y, z);
  };
  yield;
  k = kit()
    .geo(slab(10, 7.6, 0.5, 0.35, 0, 0, 0.2), STONE)
    .geo(slab(9, 6.8, 0.8, 0.3, 0, 2.75, 0.2), "#f1efe9")
    .geo(slab(7.5, 5.7, 1.1, 0.35, 0, 15.1, 0), "#f1efe9")
    .geo(slab(7.3, 5.5, 1.05, 2.3, 0, 15.45, 0), "#1b2126")
    .geo(slab(7.5, 5.7, 1.1, 0.25, 0, 17.75, 0), "#f1efe9")
    .geo(slab(4.2, 3.2, 0.6, 1.2, 0, 18, -0.6), "#3c464d")
    .cyl(0.05, 0.08, 2.6, "#e8e6e0", 1.2, 19.2, -0.6, 10)
    .box(3.6, 0.16, 1.6, "#f1efe9", 0, 2.1, 4.2)
    .box(1.5, 2, 0.08, "#20262a", 0, 0.35, 3.55)
    .box(3, 0.95, 0.14, "#1b2126", 0, 2.26, 4.9);
  for (const y of [8.65]) k.geo(slab(7.34, 5.54, 1.08, 0.28, 0, y, 0), "#f1efe9");
  for (let i = 0; i < 14; i++) k.box(0.1, 2.4, 0.12, "#f1efe9", -4.03 + i * 0.62, 0.35, 3.42);
  k.pane(slab(8.4, 6.2, 0.6, 2.4, 0, 0.35, 0.2));
  for (const s of [-1, 1]) k.box(1.6, 0.5, 4.6, "#d8d3c7", s * 5.9, 0, 1).box(1.3, 0.12, 4.3, "#5b4a38", s * 5.9, 0.42, 1);
  g = place("work", k);
  {
    const add = (G: T.BufferGeometry, m: T.Material) => {
      const q = new T.Mesh(G, m);
      q.castShadow = q.receiveShadow = true;
      q.userData.slug = "work";
      g.add(q);
      return q;
    };
    yield;
    add(shaft(7.2, 5.4, 1.05, 3.05, 15.1, 0, 0), skin);
    for (const y of [3.05, 18, 15.32]) add(slab(7.56, 5.76, 1.12, 0.07, 0, y, 0), led);
    const word = (text: string, w: number, h: number, y: number, z: number, f: string) => {
      const t = canvas(1024, ((1024 * h) / w) | 0, (x) => {
        const H = (1024 * h) / w;
        let s = H * 1.05;
        do x.font = `800 ${(s -= 4)}px ${FONT}`;
        while (x.measureText(text).width > 980);
        x.fillStyle = "#fff";
        x.textAlign = "center";
        x.textBaseline = "middle";
        x.fillText(text, 512, H * 0.53);
      });
      const m = add(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, color: f }));
      m.castShadow = false;
      m.position.set(0, y, z);
      return m;
    };
    yield;
    word("ImagineArt", 6.5, 1.9, 16.6, 2.78, "#fff");
    yield;
    const back = word("ImagineArt", 6.5, 1.9, 16.6, -2.78, "#fff");
    back.rotation.y = Math.PI;
    word("Vyro", 2.6, 0.8, 2.74, 4.99, "#fff");
  }

  // The other places from the experience list, on a sign in front of the tower
  {
    const jobs = JOBS.slice(1)
        .map((j) => j.name.split(",")[0].replace(" Fellowship", ""))
        .reverse(),
      z = 5.75,
      x = -4.4;
    const q = kit()
      .box(0.16, jobs.length * 1.12 + 0.75, 0.16, DARK, x - 2.35, 0, z)
      .box(0.16, jobs.length * 1.12 + 0.75, 0.16, DARK, x + 2.35, 0, z)
      .box(5, 0.12, 0.3, DARK, x, jobs.length * 1.12 + 0.7, z)
      .done().children[0];
    q.userData.slug = "work";
    g.add(q);
    jobs.forEach((n, i) => {
      const b = board(n, "#f4f1ea", "#1b2126", 4.6);
      b.position.set(x, 1.15 + i * 1.12, z + 0.04);
      b.userData.slug = "work";
      g.add(b);
    });
  }

  // Trophy for the award
  {
    const cup = new T.LatheGeometry(
      [
        [0.02, 0],
        [0.62, 0],
        [0.6, 0.12],
        [0.2, 0.28],
        [0.13, 0.7],
        [0.22, 0.95],
        [0.75, 1.35],
        [1, 2],
        [1.04, 2.5],
        [0.96, 2.5],
        [0.86, 1.9],
        [0.02, 1.5],
      ].map((p) => new T.Vector2(...p)),
      36,
    ).translate(0, 2.15, 0);
    k = kit()
      .cyl(2.5, 2.6, 0.25, STONE, 0, 0, 0, 40)
      .cyl(2.1, 2.2, 0.25, "#ddd8cc", 0, 0.25, 0, 40)
      .box(1.9, 1.65, 1.9, "#e9e5dc", 0, 0.5)
      .box(2.1, 0.14, 2.1, "#ddd8cc", 0, 2.05)
      .geo(cup, GOLD);
    for (const s of [-1, 1]) k.geo(Q(new T.TorusGeometry(0.42, 0.07, 10, 28), s * 1.08, 4.1, 0), GOLD);
    g = place("awards", k, ["1st of 101", "#2b3338", "#f0cf85"], 1.71, 1, 1.8);
    // Two touching boards read as one plaque, with bigger letters than one long line.
    ["District Chakwal", "topper"].forEach((text, i) => {
      const b = board(text, "#2b3338", "#f0cf85", 1.8);
      b.position.set(0, 1.25 - i * 0.365, 1);
      b.userData.slug = "awards";
      g.add(b);
    });
  }

  // Heist: a bank with a gold vault door, the green exit, guards outside and an alarm on the roof
  yield;
  k = kit()
    .box(6, 3.5, 3.6, "#56657d")
    .box(6.4, 0.3, 4, "#3d4b63", 0, 3.5)
    .box(6.3, 0.35, 3.9, "#3d4b63")
    .geo(Q(new T.CylinderGeometry(1.15, 1.15, 0.3, 36), -0.9, 1.55, 1.85, 0, Math.PI / 2), "#2b3546")
    .geo(Q(new T.CylinderGeometry(0.95, 0.95, 0.3, 36), -0.9, 1.55, 1.95, 0, Math.PI / 2), GOLD)
    .geo(Q(new T.TorusGeometry(0.42, 0.06, 8, 28), -0.9, 1.55, 2.2), "#2b3546")
    .box(1.1, 2, 0.14, "#2fae6b", 1.9, 0, 1.82)
    .box(1.3, 2.15, 0.1, "#2b3546", 1.9, 0, 1.79)
    .cyl(0.3, 0.36, 0.25, "#2b3546", 2.2, 3.8, 0.6)
    .geo(Q(new T.SphereGeometry(0.3, 20, 14), 2.2, 4.15, 0.6), "#e63946");
  for (let i = 0; i < 7; i++)
    k.box(0.5, 0.35, 0.5, "#6b7c96", -2.85 + i * 0.95, 3.8, 1.7).box(0.5, 0.35, 0.5, "#6b7c96", -2.85 + i * 0.95, 3.8, -1.7);
  for (const a of [0, 1.047, 2.094]) k.geo(Q(new T.BoxGeometry(0.84, 0.07, 0.07), -0.9, 1.55, 2.2, 0, 0, a), "#2b3546");
  // Gold bars in a pile on the roof
  for (const [x, y] of [
    [-1.7, 0],
    [-0.9, 0],
    [-0.1, 0],
    [-1.3, 0.35],
    [-0.5, 0.35],
    [-0.9, 0.7],
  ])
    k.box(0.7, 0.3, 1.1, GOLD, x, 3.8 + y, 0);
  for (const [x, z] of [
    [-2.6, 3.1],
    [0.6, 3.1],
  ])
    k.cyl(0.2, 0.26, 0.8, "#e63946", x, 0, z, 14).geo(Q(new T.SphereGeometry(0.2, 14, 10), x, 1, z), "#a3262f");
  place("heist", k, ["Heist", "#3d4b63"], 3.25, 2.1, 2.2);

  return { B, paving, siren, mind, rings, heart, eye, beam: eyeBeam, hh, mm, coin, steam, skin, led };
}
