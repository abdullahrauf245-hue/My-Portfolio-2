import * as T from "three";
import { streaks, type Day } from "@/site/contributions";
import { DARK, GOLD, MAROON as MT, PAVE, WOOD, type Tools } from "./kit";
import { land, mix, MOSQUE, PAD, plot, river, rnd, sm } from "./land";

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

export function* makeGround(S: T.Scene, { matt, worn, grain }: Tools) {
  {
    // Fine squares in the town, large ones in the hills: a third of the triangles, same shape where you look.
    const g = new T.PlaneGeometry(190, 130, 112, 72).rotateX(-Math.PI / 2),
      p = g.attributes.position,
      c = [],
      k = new T.Color(),
      q = new T.Color();
    const wide = (v: number, inner: number, outer: number, share: number) => {
      const a = Math.abs(v) / outer;
      return Math.sign(v) * (a < share ? (a / share) * inner : mix(inner, outer, (a - share) / (1 - share)));
    };
    for (let i = 0; i < p.count; i++) {
      if (i % 400 == 0) yield;
      const x = wide(p.getX(i), 44, 95, 0.68),
        z = wide(p.getZ(i), 27, 65, 0.65),
        y = land(x, z);
      p.setXYZ(i, x, y, z);
      k.set("#7f9f58")
        .lerp(q.set("#4f7446"), sm(2.4, 9, y))
        .lerp(q.set("#5c6b57"), sm(12, 21, y) * 0.7);
      if (y < -0.3) k.set("#6b6a58");
      k.offsetHSL(0, 0, 0.018 * Math.sin(x * 0.21 + z * 0.13) + 0.012 * Math.sin(x * 0.07 - z * 0.31));
      c.push(k.r, k.g, k.b);
    }
    g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
    g.computeVertexNormals();
    for (let i = 0; i < 36000; i++) rnd(); // the old grass picture drew this many numbers; without them every tree would move
    const m = new T.Mesh(g, worn(matt({ vertexColors: true }), "grass"));
    m.renderOrder = 1; // after the buildings and trees, so the ground behind them costs nothing
    m.receiveShadow = true;
    S.add(m);
  }

  // River water: moving ripples tilt the reflection of the sky, the middle is deep, the edges carry a little foam,
  // and the sun leaves a glint. At a distance it fades into the same haze as the hills.
  const wu = {
    t: { value: 0 },
    deep: { value: new T.Color("#2f6f86") },
    lite: { value: new T.Color("#cfe6ee") },
    sun: { value: new T.Vector3(0, 1, 0) },
    glow: { value: new T.Color("#fff") },
    haze: { value: new T.Color("#fff") },
    grain: { value: grain },
  };
  const water = new T.Mesh(
    new T.PlaneGeometry(190, 130).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      uniforms: wu,
      transparent: true,
      vertexShader: `varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
      fragmentShader: `uniform vec3 deep,lite,sun,glow,haze;uniform float t;uniform sampler2D grain;varying vec3 w;
 void main(){vec3 e=cameraPosition-w;float D=length(e);e/=D;float far=1./(1.+D*.02);vec2 p=w.xz;
 vec4 a=texture2D(grain,p*.055+vec2(t*.011,t*.006)),b=texture2D(grain,p*.17+vec2(-t*.021,t*.013)),c=texture2D(grain,p*.43+vec2(t*.03,-t*.024));
 vec2 g=(a.gb-.5)*1.5+(b.gb-.5)*1.2+(c.gb-.5)*.9;
 vec3 n=normalize(vec3(g.x*.62*far,1.,g.y*.62*far));
 float f=.05+.95*pow(1.-max(0.,dot(n,e)),3.2);
 float bank=abs(w.z-2.2*sin(w.x*.12)),edge=smoothstep(1.7,0.,4.5-bank)*step(bank,4.6);
 vec3 body=mix(deep*.62,deep*1.1+vec3(.03,.06,.045),edge*.8+a.r*.25);
 vec3 sky=mix(lite,lite*vec3(.52,.56,.5),edge*.55);
 vec3 col=mix(body,sky,clamp(f*1.5,0.,1.));
 float foam=smoothstep(.34,0.,4.5-bank+(b.r-.5)*.5)*step(bank,4.6)*smoothstep(.42,.6,c.r+a.r*.25);
 col=mix(col,lite*1.05,foam*.5*step(w.y,-.2));
 col+=glow*pow(max(0.,dot(n,normalize(sun+e))),340.)*1.3;
 col=mix(col,haze,smoothstep(60.,135.,D)*.85);
 gl_FragColor=vec4(col,.95);
 #include <colorspace_fragment>
 }`,
    }),
  );
  water.position.y = -0.75;
  S.add(water);

  return { water, wu };
}

/* The GitHub field: one plant per day. */
export function makeField({ kit, matt, board }: Tools, days: Day[]) {
  {
    const n = days.length,
      off = new Date(days[0].date).getUTCDay(),
      max = Math.max(...days.map((d) => d.count)),
      m = new T.InstancedMesh(crop(), matt({ vertexColors: true, side: T.DoubleSide }), n),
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
    if (innerWidth > 700) {
      G.add(sign);
      G.updateMatrixWorld();
      // Where the boards are, without the posts: the names keep off them.
      G.userData.sign = sign.children.slice(1).reduce((b, o) => b.expandByObject(o), new T.Box3());
    }
    days.forEach((d, i) => {
      const w = Math.floor((i + off) / 7),
        r = (i + off) % 7,
        h = d.count ? 0.4 + 1.6 * Math.sqrt(d.count / max) : 0.04;
      o.position.set((w - 26) * 0.55, 0.1, (r - 3) * 0.6);
      o.rotation.y = i * 2.4;
      o.scale.set(d.count ? 1.45 : 0.6, h, d.count ? 1.45 : 0.6);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(
        i,
        c.set(
          d.count
            ? ["#a9cc5c", "#8fc04a", "#dcc04c", "#f0ae38"][Math.min(3, Math.floor(Math.sqrt(d.count / max) * 4))]
            : "#77593f",
        ),
      );
    });
    m.castShadow = m.receiveShadow = true;
    return G;
  }
}
/* One plant: six leaves that bend outwards around a stem. */
function crop() {
  const P: number[] = [],
    C: number[] = [];
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4,
      y = i * 0.11,
      [c, s] = [Math.cos(a), Math.sin(a)],
      at = (out: number, side: number, up: number) => {
        P.push(c * out - s * side, up, s * out + c * side);
        C.push(...Array(3).fill(0.72 + up * 0.5));
      },
      top = Math.min(1, y + 0.52);
    // a narrow leaf: up and out, then the tip hangs a little
    (at(0, -0.05, y), at(0, 0.05, y), at(0.13, 0.055, top));
    (at(0, -0.05, y), at(0.13, 0.055, top), at(0.13, -0.055, top));
    (at(0.13, -0.055, top), at(0.13, 0.055, top), at(0.25, 0, top - 0.09));
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(C, 3));
  // Light falls on a field from above, whichever way a leaf points.
  g.setAttribute(
    "normal",
    new T.Float32BufferAttribute(
      P.map((_, i) => (i % 3 == 1 ? 1 : 0)),
      3,
    ),
  );
  return g;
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

export function* makeScenery(
  S: T.Scene,
  tools: Tools,
  B: Record<string, T.Group>,
  paving: ReturnType<Tools["kit"]>,
  led: T.Material,
) {
  const { std, matt, worn, time, canvas, solid, kit, Q, merge, flat } = tools;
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
    const m = new T.Mesh(G, worn(matt({ color: c, side: T.DoubleSide }), "wall"));
    m.renderOrder = 1;
    m.receiveShadow = true;
    S.add(m);
  }
  yield;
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

  // A round soft spot, used for lamp light, for the shade beside buildings and for the shadows of things that move
  const spot = canvas(64, 64, (x) => {
      const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.5, "rgba(255,255,255,.42)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = g;
      x.fillRect(0, 0, 64, 64);
    }),
    soft = (o: T.MeshBasicMaterialParameters) =>
      new T.MeshBasicMaterial({
        map: spot,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
        ...o,
      }),
    lampM = soft({ color: "#ffb765", blending: T.AdditiveBlending, opacity: 0, fog: false }),
    shade = soft({ color: "#1c2018", opacity: 0.5 });

  // trees, lamps, clouds, walkers
  // Split into strips of land, so the ones off screen are not drawn.
  const inst = (geo: T.BufferGeometry, m: T.Material, list: number[][], tint = false, shadow = true) => {
    const o = new T.Object3D(),
      c = new T.Color(),
      parts = new Map<number, [T.Matrix4, T.Color][]>();
    list.forEach((a, i) => {
      o.position.set(a[0], a[1], a[2]);
      o.scale.setScalar(a[3]);
      if (a[4]) o.scale.y *= a[4];
      o.rotation.y = i * 2.4;
      o.updateMatrix();
      if (tint) c.setHSL(0.19 + rnd() * 0.1, 0.24 + rnd() * 0.2, 0.62 + rnd() * 0.26);
      const k = Math.floor((a[0] + 75) / 25) * 2 + +(a[2] < -24);
      parts.set(k, [...(parts.get(k) || []), [o.matrix.clone(), c.clone()]]);
    });
    for (const p of parts.values()) {
      const q = new T.InstancedMesh(geo, m, p.length);
      p.forEach(([x, k], i) => {
        q.setMatrixAt(i, x);
        if (tint) q.setColorAt(i, k);
      });
      q.castShadow = shadow;
      q.receiveShadow = true;
      S.add(q);
    }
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
  const crown = (clumps: number, size: number) => {
    const P = [],
      N = [],
      C = [],
      v = new T.Vector3(),
      c = new T.Vector3(0, 2.15, 0);
    for (let i = 0; i < clumps; i++) {
      const a = i * 2.4,
        y = 1 - (2 * (i + 0.5)) / clumps,
        r = Math.sqrt(1 - y * y),
        X = Math.cos(a) * r * 0.8,
        Y = 2.15 + y * 0.84,
        Z = Math.sin(a) * r * 0.8,
        G = new T.IcosahedronGeometry(size + rnd() * 0.16, 0),
        p = G.attributes.position,
        l = 0.84 + rnd() * 0.24;
      for (let j = 0; j < p.count; j++) {
        v.set(p.getX(j) + X, p.getY(j) + Y, p.getZ(j) + Z);
        P.push(...v.toArray());
        const q = l * (0.5 + 0.5 * sm(1.1, 2.9, v.y));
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
  };
  const isPine = ([, , z]: number[], i: number) => z < -24 && i % 5 < 3,
    leaf = (c: string) => worn(matt({ color: c, vertexColors: true }), "leaf"),
    round = spots.filter((s, i) => !isPine(s, i)),
    pine = spots.filter(isPine);
  yield;
  inst(new T.CylinderGeometry(0.08, 0.14, 1.6, 5, 1, true).translate(0, 0.8, 0), flat("#6b5442", { roughness: 1 }), round);
  {
    // Trees in the town get full crowns. The woods behind it are always far away, so a few large clumps are enough.
    const green = leaf("#839c5c"),
      back = ([, , z]: number[]) => z < -22;
    inst(
      crown(12, 0.54),
      green,
      round.filter((s) => !back(s)),
      true,
    );
    yield;
    inst(crown(6, 0.76), green, round.filter(back), true);
  }
  yield;
  {
    const a: [T.BufferGeometry, T.Color][] = [];
    for (let i = 0; i < 4; i++)
      a.push([
        new T.ConeGeometry(0.95 - i * 0.2, 1.25, 7, 1, true).toNonIndexed().translate(0, 1 + i * 0.68, 0),
        new T.Color().setScalar(0.72 + i * 0.1),
      ]);
    inst(merge(a).geometry, leaf("#5b7f5c"), pine, true);
    inst(new T.CylinderGeometry(0.09, 0.12, 0.6, 5, 1, true).translate(0, 0.3, 0), flat("#5c4a3b", { roughness: 1 }), pine);
  }
  {
    const L: number[][] = [];
    for (let x = -45; x <= 45; x += 7.5)
      for (const s of [-1, 1]) L.push([x + (s > 0 ? 3.7 : 0), 0.13, river(x + (s > 0 ? 3.7 : 0)) + s * 5.05, 1]);
    const q = kit().cyl(0.05, 0.08, 2.5, DARK, 0, 0, 0, 8).cyl(0.17, 0.12, 0.08, DARK, 0, 2.82, 0, 10).done()
      .children[0] as T.Mesh;
    inst(q.geometry, solid, L);
    inst(new T.CylinderGeometry(0.13, 0.09, 0.32, 10).translate(0, 2.66, 0), led, L, false, false);
    // At night each lamp lights the ground under it.
    const pool = new T.InstancedMesh(new T.PlaneGeometry(5.4, 5.4).rotateX(-Math.PI / 2), lampM, L.length),
      o = new T.Object3D();
    L.forEach((a, i) => {
      o.position.set(a[0], 0.2, a[2]);
      o.updateMatrix();
      pool.setMatrixAt(i, o.matrix);
    });
    pool.renderOrder = 2;
    S.add(pool);
  }
  yield;
  // Soft dark ground around each building, where less sky light reaches.
  {
    const list = Object.entries(B).map(([s, b]) => ({ p: b.position, q: plot(s) })),
      m = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), shade, list.length),
      o = new T.Object3D();
    list.forEach(({ p, q }, i) => {
      o.position.set(p.x, p.y + 0.085, p.z);
      o.scale.set(q[0] * 1.02, 1, q[1] * 1.02);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    S.add(m);
  }
  // Low bushes and tall grass on the lawns, away from roads, paving and paths
  {
    const list: number[][] = [];
    for (let i = 0; i < 5000 && list.length < (innerWidth < 700 ? 34 : 64); i++) {
      const x = (rnd() - 0.5) * 84,
        z = (rnd() - 0.5) * 50,
        d = Math.abs(z - river(x));
      if (d < 8.3 || (z > 20 && Math.abs(x + 2) < 19)) continue;
      if (
        Object.entries(B).some(
          ([s, b]) => Math.abs(b.position.x - x) < plot(s)[0] / 2 + 0.7 && Math.abs(b.position.z - z) < plot(s)[1] / 2 + 0.7,
        )
      )
        continue;
      if (Object.values(B).some((b) => Math.abs(b.position.x - x) < 1.7)) continue;
      const k = 0.34 + rnd() * 0.3;
      list.push([x, land(x, z) - 1.02 * k, z, k, 0.62]);
    }
    inst(crown(6, 0.7), leaf("#7c9650"), list, true, false);
  }
  yield;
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
    part = (g: T.BufferGeometry, c: string, x: number, y: number, z = 0): [T.BufferGeometry, T.Color] => [
      (g.index ? g.toNonIndexed() : g).translate(x, y, z),
      new T.Color(c),
    ],
    // The shirt takes each person's own colour; skin, hair and trousers do not.
    shirt = merge([
      part(new T.CapsuleGeometry(0.1, 0.2, 2, 8).scale(1.15, 1, 0.8), "#fff", 0, 0.56),
      part(new T.CapsuleGeometry(0.033, 0.26, 1, 5).rotateZ(0.14), "#e8e8e8", 0.145, 0.53),
      part(new T.CapsuleGeometry(0.033, 0.26, 1, 5).rotateZ(-0.14), "#e8e8e8", -0.145, 0.53),
    ]).geometry,
    rest = merge([
      part(new T.CylinderGeometry(0.055, 0.042, 0.4, 6).rotateX(0.16), "#3a4048", 0.055, 0.2, -0.02),
      part(new T.CylinderGeometry(0.055, 0.042, 0.4, 6).rotateX(-0.16), "#3a4048", -0.055, 0.2, 0.02),
      part(new T.SphereGeometry(0.082, 8, 6), "#c08e69", 0, 0.85, 0.008),
      part(new T.SphereGeometry(0.088, 8, 4, 0, 6.283, 0, 1.5), "#2b211b", 0, 0.865, -0.014),
    ]).geometry,
    fm = new T.InstancedMesh(shirt, matt({ vertexColors: true }), 18),
    fh = new T.InstancedMesh(rest, matt({ vertexColors: true }), 18);
  fh.frustumCulled = false;
  S.add(fh);
  folk.forEach((_, i) =>
    fm.setColorAt(i, new T.Color(["#8c4a55", "#d8cdb8", "#56707c", "#f0ece2", "#5b6b52", "#3b4349"][i % 6])),
  );
  fm.frustumCulled = false;
  S.add(fm);
  // Walkers, the lorry and the boat move, so they carry a soft spot instead of a real shadow. The real ones are drawn once.
  const under = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), shade, folk.length + 1);
  under.frustumCulled = false;
  S.add(under);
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
  lorry.traverse((o) => (o.castShadow = false));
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
    boat.add(m);
    boat.traverse((o) => (o.castShadow = false));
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

  // Birds: a loose flock that circles over the river. The wings beat in the shader.
  const flock = (() => {
    const g = new T.BufferGeometry(),
      n = innerWidth < 700 ? 9 : 16;
    // two wings of two triangles each, and a body; x is how far out on the wing a point is
    const P = [0, 0, 0.16, 0.34, 0, 0.06, 0, 0, -0.16, 0.34, 0, 0.06, 0.72, 0, -0.1, 0, 0, -0.16];
    const all = [
      ...P,
      ...P.map((v, i) => (i % 3 ? v : -v)),
      0,
      0.02,
      0.3,
      0.05,
      0,
      -0.1,
      -0.05,
      0,
      -0.1,
      0,
      0.02,
      -0.38,
      0.06,
      0,
      -0.1,
      -0.06,
      0,
      -0.1,
    ];
    g.setAttribute("position", new T.Float32BufferAttribute(all, 3));
    const m = new T.MeshBasicMaterial({ color: "#39424a", side: T.DoubleSide });
    m.onBeforeCompile = (s) => {
      s.uniforms.time = time;
      s.vertexShader = s.vertexShader
        .replace("#include <common>", "#include <common>\nuniform float time;")
        .replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nfloat id=float(gl_InstanceID),glide=smoothstep(-.3,.5,sin(time*.5+id*1.7));transformed.y+=abs(position.x)*(.25+.75*sin(time*(8.+mod(id,3.))+id*2.1)*glide);",
        );
    };
    const q = new T.InstancedMesh(g, m, n);
    q.frustumCulled = false;
    S.add(q);
    return Array.from({ length: n }, () => ({
      a: -rnd() * 0.5,
      r: (rnd() - 0.5) * 5,
      y: (rnd() - 0.5) * 3,
      k: 0.55 + rnd() * 0.3,
    })).map((b) => ({ ...b, q }));
  })();

  return { clouds, cloudM, folk, fo, fm, fh, under, lorry, boat, night, flock, lampM, shade, spots };
}
