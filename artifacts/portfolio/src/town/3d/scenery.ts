import * as T from "three";
import { streaks, type Day } from "@/site/contributions";
import { DARK, GOLD, MAROON as MT, PAVE, STONE, WOOD, type Tools } from "./kit";
import { land, MOSQUE, PAD, river, rnd, sm } from "./land";

/* Everything that is not a project: light, ground, river, roads, bridges, trees, clouds and people. */
export function makeSky(R: T.WebGLRenderer, S: T.Scene) {
  // --- light that glass and metal can reflect: a plain sky, a bright horizon, dark ground ---
  {
    const G = new T.Scene(),
      m = new T.Mesh(
        new T.SphereGeometry(50, 24, 16),
        new T.ShaderMaterial({
          side: T.BackSide,
          vertexShader:
            "varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
          fragmentShader:
            "varying vec3 d;void main(){float y=normalize(d).y;vec3 c=y>0.?mix(vec3(.95,.97,1.),vec3(.22,.46,.8),pow(y,.55)):mix(vec3(.5,.52,.46),vec3(.2,.24,.17),pow(-y,.5));c+=vec3(1.6,1.4,1.1)*pow(max(0.,dot(normalize(d),normalize(vec3(.5,.55,.7)))),18.);gl_FragColor=vec4(c,1.);}",
        }),
      );
    G.add(m);
    const p = new T.PMREMGenerator(R);
    S.environment = p.fromScene(G, 0.02).texture;
    p.dispose();
  }
}

export function makeGround(S: T.Scene, { std, canvas }: Tools) {
  {
    const g = new T.PlaneGeometry(190, 130, 190, 130).rotateX(-Math.PI / 2),
      p = g.attributes.position,
      c = [],
      k = new T.Color(),
      q = new T.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i),
        y = land(x, z);
      p.setY(i, y);
      k.set("#7f9f58")
        .lerp(q.set("#4f7446"), sm(2.4, 9, y))
        .lerp(q.set("#5c6b57"), sm(12, 21, y) * 0.7);
      if (y < -0.3) k.set("#6b6a58");
      k.offsetHSL(0, 0, 0.018 * Math.sin(x * 0.21 + z * 0.13) + 0.012 * Math.sin(x * 0.07 - z * 0.31));
      c.push(k.r, k.g, k.b);
    }
    g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
    g.computeVertexNormals();
    const map = canvas(256, 256, (x) => {
      x.fillStyle = "#f0f0f0";
      x.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 9000; i++) {
        const v = (190 + rnd() * 65) | 0;
        x.fillStyle = `rgba(${v},${v},${v - 12},.5)`;
        x.fillRect(rnd() * 256, rnd() * 256, 1, 1 + rnd() * 3);
      }
    });
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.repeat.set(48, 33);
    const m = new T.Mesh(g, std({ vertexColors: true, map, roughness: 1, envMapIntensity: 0.35 }));
    m.receiveShadow = true;
    S.add(m);
  }

  // Calm water: small ripples tilt the reflection of the sky, and the sun leaves a glint.
  const wu = {
    t: { value: 0 },
    deep: { value: new T.Color("#2f6f86") },
    lite: { value: new T.Color("#cfe6ee") },
    sun: { value: new T.Vector3(0, 1, 0) },
    glow: { value: new T.Color("#fff") },
  };
  const water = new T.Mesh(
    new T.PlaneGeometry(190, 130).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      uniforms: wu,
      transparent: true,
      vertexShader: `varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
      fragmentShader: `uniform vec3 deep,lite,sun,glow;uniform float t;varying vec3 w;
 vec2 rip(vec2 p,vec2 d,float f,float s){return d*cos(dot(p,d)*f+t*s);}
 void main(){vec3 e=normalize(cameraPosition-w);float far=1./(1.+length(cameraPosition-w)*.018);vec2 p=w.xz;
 vec2 g=rip(p,vec2(.8,.6),2.1,1.1)+rip(p,vec2(-.35,.94),3.3,1.5)*.8+rip(p,vec2(.98,-.2),5.7,2.1)*.5+rip(p,vec2(.3,-.95),9.1,2.6)*.35;
 vec3 n=normalize(vec3(g.x*.07*far,1.,g.y*.07*far));float f=.12+.88*pow(1.-max(0.,dot(n,e)),2.6);
 vec3 c=mix(deep,lite,clamp(f*1.25,0.,1.))+glow*pow(max(0.,dot(n,normalize(sun+e))),260.)*.9;gl_FragColor=vec4(c,.94);
 #include <colorspace_fragment>
 }`,
    }),
  );
  water.position.y = -0.75;
  S.add(water);

  return { water, wu };
}

/* The GitHub field: one plant per day. */
export function makeField(S: T.Scene, { kit, flat, board }: Tools, days: Day[]) {
  {
    const n = days.length,
      off = new Date(days[0].date).getUTCDay(),
      max = Math.max(...days.map((d) => d.count)),
      m = new T.InstancedMesh(new T.CylinderGeometry(0.1, 0.2, 1, 8).translate(0, 0.5, 0), flat("#fff", { roughness: 0.9 }), n),
      o = new T.Object3D(),
      c = new T.Color();
    const G = new T.Group();
    G.position.set(-2, 1.8, 25);
    const bed = kit().box(30.4, 0.5, 5.4, WOOD, 0, -0.42).box(30, 0.5, 5, "#5f4835", 0, -0.38).done();
    G.add(bed, m);
    // The sign stands at the old end of the year. A phone would cut it off, and its card says the same.
    const sign = new T.Group();
    sign.position.set(-10.6, 0, -1.6);
    sign.rotation.y = -0.12;
    sign.add(kit().box(0.22, 3.6, 0.22, WOOD, -3.1, -0.2, -0.12).box(0.22, 3.6, 0.22, WOOD, 3.1, -0.2, -0.12).done());
    [`Best streak: ${streaks(days).best} days`, "My GitHub year"].forEach((text, i) => {
      const b = board(text, i ? "#10293a" : "#f4f1e8", i ? "#fff" : "#10293a", 7);
      b.position.y = 1.15 + i * 1.5;
      sign.add(b);
    });
    if (innerWidth > 700) G.add(sign);
    days.forEach((d, i) => {
      const w = Math.floor((i + off) / 7),
        r = (i + off) % 7,
        h = d.count ? 0.25 + 1.6 * Math.sqrt(d.count / max) : 0.04;
      o.position.set((w - 26) * 0.55, 0.1, (r - 3) * 0.6);
      o.scale.set(1, h, 1);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(
        i,
        c.set(
          d.count
            ? ["#9bb65a", "#7fa348", "#c9b04a", "#dba13a"][Math.min(3, Math.floor(Math.sqrt(d.count / max) * 4))]
            : "#77593f",
        ),
      );
    });
    m.castShadow = m.receiveShadow = true;
    S.add(G);
  }
}

/* Camera direction for each stop. Trees stay out of the line between a building and its camera. */
export const DIR: Record<string, [number, number, number]> = {
  khabardar: [-0.22, 0.3, 1],
  jarvis: [0.38, 0.3, 1],
  "body-band": [0.34, 0.3, 1],
  intrux: [-0.2, 0.22, 1],
  internpulse: [0.3, 0.24, 1],
  "whatsapp-scheduler": [0.14, 0.32, 1],
  "muslim-traders": [0.3, 0.34, 1],
  "nust-pulse": [0.14, 0.34, 1],
  "nust-cafe": [0.3, 0.36, 1],
  studysnap: [0.16, 0.36, 1],
  "kidney-dbms": [0.32, 0.36, 1],
  heist: [0.3, 0.36, 1],
  work: [0.2, 0.13, 1],
  awards: [0.3, 0.26, 1],
};

export function makeScenery(
  S: T.Scene,
  tools: Tools,
  B: Record<string, T.Group>,
  paving: ReturnType<Tools["kit"]>,
  led: T.Material,
) {
  const { std, canvas, solid, glass, kit, Q, merge, flat } = tools;
  // A nod to Faisal Mosque under the Margalla Hills: a folded shell between four thin minarets
  {
    const q = kit().box(17, 1.6, 17, "#d6d1c5", 0, -1).box(13, 0.5, 13, "#e4e0d6", 0, 0.6),
      P: number[] = [],
      rim = Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4 + Math.PI / 4,
          c = i % 2;
        return [Math.cos(a) * (c ? 4.3 : 8.2), c ? 3 : 1.1, Math.sin(a) * (c ? 4.3 : 8.2)];
      });
    rim.forEach((v, i) => P.push(0, 9.6, 0, ...rim[(i + 1) % 8], ...v));
    const shell = new T.BufferGeometry();
    shell.setAttribute("position", new T.Float32BufferAttribute(P, 3));
    shell.computeVertexNormals();
    q.geo(shell, "#f1eee6")
      .pyr(5.6, 5, "#71848c", 0, 1.1)
      .cyl(0.05, 0.08, 1.6, GOLD, 0, 9.5)
      .geo(Q(new T.TorusGeometry(0.32, 0.07, 8, 24), 0, 11.3, 0), GOLD);
    for (const x of [-9, 9])
      for (const z of [-9, 9])
        q.cyl(0.26, 0.42, 13.5, "#eeebe3", x, 0, z, 8)
          .cyl(0.42, 0.42, 0.3, "#d6d1c5", x, 10.5, z, 8)
          .pyr(0.3, 3.6, "#eeebe3", x, 13.5, z, 8)
          .cyl(0.03, 0.05, 1, GOLD, x, 16.8, z, 8);
    const m = q.done();
    m.position.set(MOSQUE[0], MOSQUE[2] - 0.1, MOSQUE[1]);
    m.rotation.y = 0.3;
    S.add(m);
  }

  // Stone river edge, footpath, road with a centre line, on both banks
  S.add(...paving.done().children.map((m) => ((m.castShadow = false), m)));
  function strip(d0: number, d1: number, y0: number, y1: number, c: string, on = (_x: number) => true) {
    if (d0 > d1) [d0, d1] = [d1, d0];
    const p = [],
      s = 0.5;
    for (let x = -90; x < 90; x += s) {
      if (!on(x)) continue;
      const q = (X: number, d: number, y: number) => [X, y, river(X) + d],
        a = q(x, d0, y0),
        b = q(x, d1, y1),
        e = q(x + s, d0, y0),
        f = q(x + s, d1, y1);
      p.push(...a, ...b, ...e, ...e, ...b, ...f);
    }
    const G = new T.BufferGeometry();
    G.setAttribute("position", new T.Float32BufferAttribute(p, 3));
    G.computeVertexNormals();
    const n = G.attributes.normal;
    if (y0 == y1) for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
    const m = new T.Mesh(G, std({ color: c, side: T.DoubleSide, roughness: 0.95 }));
    m.receiveShadow = true;
    S.add(m);
  }
  for (const s of [-1, 1]) {
    strip(s * 4.5, s * 4.5, -2.4, 0.2, "#a39d90");
    strip(s * 4.42, s * 4.82, 0.2, 0.2, "#d5d0c4");
    strip(s * 4.82, s * 5.75, 0.13, 0.13, PAVE);
    strip(s * 5.75, s * 5.9, 0.14, 0.14, "#e3dfd5");
    strip(s * 5.9, s * 7.6, 0.07, 0.07, "#6d7072");
    strip(s * 6.71, s * 6.79, 0.085, 0.085, "#f0eee6", (x) => ((x % 3) + 3) % 3 < 1.5);
    strip(s * 7.6, s * 7.8, 0.12, 0.12, "#e3dfd5");
  }
  for (const X of [-9.4, 8]) {
    const top = (z: number) => 0.2 + 0.75 * (1 - (z / 4.95) ** 2),
      s = new T.Shape();
    s.moveTo(-4.95, -2.4);
    s.lineTo(-3.7, -2.4);
    s.absellipse(0, -2.4, 3.7, 2.65, Math.PI, 0, true);
    s.lineTo(4.95, -2.4);
    for (let i = 0; i <= 20; i++) {
      const z = 4.95 - i * 0.495;
      s.lineTo(z, top(z));
    }
    const rail = new T.Shape();
    for (let i = 0; i <= 20; i++) {
      const z = -4.95 + i * 0.495;
      rail[i ? "lineTo" : "moveTo"](z, top(z) - 0.1);
    }
    for (let i = 0; i <= 20; i++) {
      const z = 4.95 - i * 0.495;
      rail.lineTo(z, top(z) + 0.45);
    }
    const ex = (sh: T.Shape, d: number, x: number) =>
      new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 24 }).rotateY(-Math.PI / 2).translate(x, 0, 0);
    const m = kit()
      .geo(ex(s, 2.3, 1.15), "#bdb6a8")
      .geo(ex(rail, 0.2, 1.25), "#d5d0c4")
      .geo(ex(rail, 0.2, -1.05), "#d5d0c4")
      .done();
    m.position.set(X, 0, river(X));
    S.add(m);
  }

  // trees, lamps, clouds, walkers
  const inst = (geo: T.BufferGeometry, m: T.Material, list: number[][], tint = false) => {
    const q = new T.InstancedMesh(geo, m, list.length),
      o = new T.Object3D(),
      c = new T.Color();
    list.forEach((a, i) => {
      o.position.set(a[0], a[1], a[2]);
      o.scale.setScalar(a[3]);
      o.rotation.y = i * 2.4;
      o.updateMatrix();
      q.setMatrixAt(i, o.matrix);
      if (tint) q.setColorAt(i, c.setHSL(0.24 + rnd() * 0.05, 0.26 + rnd() * 0.12, 0.7 + rnd() * 0.16));
    });
    q.castShadow = q.receiveShadow = true;
    S.add(q);
    return q;
  };
  const blocks = (x: number, z: number) =>
    Object.entries(DIR).some(([s, [a, , c]]) => {
      const p = B[s].position,
        l = Math.hypot(a, c),
        u = ((x - p.x) * a + (z - p.z) * c) / l;
      return u > 0 && u < 32 && Math.abs((x - p.x) * c - (z - p.z) * a) / l < (s == "work" ? 7 : 5.4);
    });
  const spots: number[][] = [],
    taken = Object.values(B).map((b) => b.position);
  for (let i = 0; i < 2600 && spots.length < (innerWidth < 700 ? 170 : 250); i++) {
    const x = (rnd() - 0.5) * 130,
      z = (rnd() - 0.5) * 96 - 12,
      d = Math.abs(z - river(x));
    if (d < 9 || (z > 20 && Math.abs(x + 2) < 21) || z > 30 || z < -50 || Math.hypot(x - MOSQUE[0], z - MOSQUE[1]) < 17) continue;
    if (z > -20 && Math.sin(x * 0.35 + 2) * Math.cos(z * 0.3) < 0.15 && Math.abs(x) < 44) continue; // groves near the town, woods behind it
    if (
      taken.some((p, j) => Math.abs(p.x - x) < (p == B.work.position ? 8.5 : 5) && z - p.z > -4.4 && z - p.z < 8) ||
      Math.hypot(x - 15, z + 16) < 10 ||
      blocks(x, z) ||
      spots.some((s) => Math.hypot(s[0] - x, s[2] - z) < 1.7)
    )
      continue;
    spots.push([x, land(x, z) - 0.05, z, 0.85 + rnd() * 0.6]);
  }
  {
    const [x, , z] = B.work.position.toArray();
    for (const s of [-1, 1]) for (const u of [-0.5, 1, 2.5]) spots.push([x + s * 5.9, B.work.position.y + 0.5, z + u, 0.62]);
  }
  // Crown: small leaf clumps whose light comes from the middle of the tree, so it reads as one soft mass.
  const crown = (() => {
    const P = [],
      N = [],
      C = [],
      v = new T.Vector3(),
      c = new T.Vector3(0, 2.15, 0);
    for (let i = 0; i < 30; i++) {
      const a = i * 2.4,
        y = 1 - (2 * (i + 0.5)) / 30,
        r = Math.sqrt(1 - y * y),
        X = Math.cos(a) * r * 0.82,
        Y = 2.15 + y * 0.82,
        Z = Math.sin(a) * r * 0.82,
        G = new T.IcosahedronGeometry(0.36 + rnd() * 0.14, 0),
        p = G.attributes.position,
        l = 0.86 + rnd() * 0.2;
      for (let j = 0; j < p.count; j++) {
        v.set(p.getX(j) + X, p.getY(j) + Y, p.getZ(j) + Z);
        P.push(...v.toArray());
        const q = l * (0.62 + 0.38 * sm(1.1, 3, v.y));
        C.push(q, q, q);
        v.sub(c).normalize();
        N.push(...v.toArray());
      }
    }
    const G = new T.BufferGeometry();
    G.setAttribute("position", new T.Float32BufferAttribute(P, 3));
    G.setAttribute("normal", new T.Float32BufferAttribute(N, 3));
    G.setAttribute("color", new T.Float32BufferAttribute(C, 3));
    return G;
  })();
  const isPine = ([, , z]: number[], i: number) => z < -24 && i % 5 < 3,
    leaf = (c: string) => std({ color: c, vertexColors: true, roughness: 1, envMapIntensity: 0.4 }),
    round = spots.filter((s, i) => !isPine(s, i)),
    pine = spots.filter(isPine);
  inst(new T.CylinderGeometry(0.08, 0.14, 1.6, 7).translate(0, 0.8, 0), flat("#6b5442", { roughness: 1 }), round);
  inst(crown, leaf("#7f9d57"), round, true);
  {
    const a: [T.BufferGeometry, T.Color][] = [];
    for (let i = 0; i < 4; i++)
      a.push([
        new T.ConeGeometry(0.95 - i * 0.2, 1.25, 9, 1).toNonIndexed().translate(0, 1 + i * 0.68, 0),
        new T.Color().setScalar(0.72 + i * 0.1),
      ]);
    inst(merge(a).geometry, leaf("#5b7f5c"), pine, true);
    inst(new T.CylinderGeometry(0.09, 0.12, 0.6, 6).translate(0, 0.3, 0), flat("#5c4a3b", { roughness: 1 }), pine);
  }
  {
    const L: number[][] = [];
    for (let x = -45; x <= 45; x += 7.5)
      for (const s of [-1, 1]) L.push([x + (s > 0 ? 3.7 : 0), 0.13, river(x + (s > 0 ? 3.7 : 0)) + s * 5.05, 1]);
    const q = kit().cyl(0.05, 0.08, 2.5, DARK, 0, 0, 0, 8).cyl(0.17, 0.12, 0.08, DARK, 0, 2.82, 0, 10).done()
      .children[0] as T.Mesh;
    const post = inst(q.geometry, solid, L);
    post.receiveShadow = false;
    inst(new T.CylinderGeometry(0.13, 0.09, 0.32, 10).translate(0, 2.66, 0), led, L).castShadow = false;
  }
  const puff = canvas(512, 256, (x) => {
    for (let i = 0; i < 70; i++) {
      const u = rnd(),
        X = 80 + u * 352,
        r = (26 + rnd() * 44) * (0.55 + 0.9 * Math.sin(u * 3.14)),
        Y = 170 - rnd() * 70 * Math.sin(u * 3.14),
        q = x.createRadialGradient(X, Y, 0, X, Y, r);
      q.addColorStop(0, "rgba(255,255,255,.34)");
      q.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = q;
      x.fillRect(0, 0, 512, 256);
    }
  });
  const cloudM = new T.SpriteMaterial({
      map: puff,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      fog: false,
    }),
    clouds = new T.Group();
  for (let i = 0; i < 6; i++) {
    const c = new T.Sprite(cloudM);
    c.userData.k = 11 + rnd() * 9;
    c.position.set(2 + i * 12, 25 + rnd() * 9, -48 - rnd() * 12);
    clouds.add(c);
  }
  S.add(clouds);
  const folk = Array.from({ length: 18 }, (_, i) => ({
      x: (rnd() - 0.5) * 70,
      s: (rnd() > 0.5 ? 1 : -1) * (0.45 + rnd() * 0.35),
      side: i % 2 ? 5.35 : -5.35,
      j: (rnd() - 0.5) * 0.4,
    })),
    fo = new T.Object3D(),
    body = merge([
      [new T.CapsuleGeometry(0.12, 0.42, 4, 10).toNonIndexed().translate(0, 0.36, 0), new T.Color("#fff")],
      [new T.SphereGeometry(0.105, 12, 10).toNonIndexed().translate(0, 0.86, 0), new T.Color("#c79a78")],
    ]).geometry,
    fm = new T.InstancedMesh(body, std({ vertexColors: true }), 18);
  folk.forEach((_, i) =>
    fm.setColorAt(i, new T.Color(["#8c4a55", "#d8cdb8", "#56707c", "#f0ece2", "#5b6b52", "#3b4349"][i % 6])),
  );
  fm.castShadow = true;
  fm.frustumCulled = false;
  S.add(fm);
  const truck = kit()
    .box(1.6, 1.05, 0.95, "#f1ede4", -0.42, 0.3)
    .box(1.62, 0.2, 0.97, MT, -0.42, 0.62)
    .box(0.62, 0.75, 0.92, MT, 0.75, 0.3)
    .box(2.2, 0.1, 0.8, DARK, 0.0, 0.22)
    .pane(Q(new T.BoxGeometry(0.1, 0.32, 0.78), 1.03, 0.82, 0));
  for (const x of [-0.85, 0.7])
    for (const z of [-0.42, 0.42])
      truck.geo(Q(new T.CylinderGeometry(0.21, 0.21, 0.14, 18), x, 0.21, z, 0, Math.PI / 2), "#25282a");
  const lorry = truck.done();
  S.add(lorry);
  const boat = kit()
    .geo(Q(new T.SphereGeometry(0.5, 20, 8, 0, 6.283, Math.PI / 2, Math.PI / 2).scale(2, 0.7, 0.8), 0, 0.3, 0), "#f1ede4")
    .box(1.5, 0.05, 0.55, WOOD, 0, 0.24)
    .cyl(0.025, 0.03, 1.9, WOOD, 0.1, 0.25, 0, 8)
    .done();
  {
    const s = new T.Shape([new T.Vector2(0, 0), new T.Vector2(0.85, 0), new T.Vector2(0, 1.45)]),
      m = new T.Mesh(new T.ShapeGeometry(s), flat("#faf7ef", { side: T.DoubleSide }));
    m.position.set(0.13, 0.55, 0);
    m.castShadow = true;
    boat.add(m);
  }
  S.add(boat);
  const night = new T.Points(
    new T.BufferGeometry().setAttribute(
      "position",
      new T.Float32BufferAttribute(
        Array.from({ length: 380 }, () => {
          const a = rnd() * 6.283,
            y = 0.08 + rnd() * 0.9;
          return [Math.cos(a) * 170 * (1 - y * 0.5), y * 120, Math.sin(a) * 170 * (1 - y * 0.5)];
        }).flat(),
        3,
      ),
    ),
    new T.PointsMaterial({
      color: "#fff",
      size: 1.8,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0,
      fog: false,
    }),
  );
  S.add(night);

  return { clouds, cloudM, folk, fo, fm, lorry, boat, night };
}
