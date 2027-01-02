import * as T from "three";
import { rnd, sm } from "./land";

export const FONT = '"Gabarito Variable", sans-serif';
export const PAVE = "#cfcabf",
  STONE = "#b9b3a6",
  GOLD = "#d9a441",
  WALL = "#efebe1",
  WOOD = "#8a6243",
  DARK = "#3b4349",
  MAROON = "#6b0f24";

type Part = [T.BufferGeometry, T.Color];

/* Low mist: everything far away and close to the ground fades a little more than the rest.
   Three.js adds these lines to every material that has fog, so this runs before any material is made. */
T.ShaderChunk.fog_pars_vertex = T.ShaderChunk.fog_pars_vertex.replace(
  "varying float vFogDepth;",
  "varying float vFogDepth;varying float vFogY;",
);
T.ShaderChunk.fog_vertex = T.ShaderChunk.fog_vertex.replace(
  "vFogDepth = - mvPosition.z;",
  "vFogDepth=-mvPosition.z;vFogY=dot(viewMatrix[1].xyz,mvPosition.xyz-viewMatrix[3].xyz);",
);
T.ShaderChunk.fog_pars_fragment = T.ShaderChunk.fog_pars_fragment.replace(
  "varying float vFogDepth;",
  "varying float vFogDepth;varying float vFogY;",
);
T.ShaderChunk.fog_fragment = T.ShaderChunk.fog_fragment.replace(
  "gl_FragColor.rgb = mix",
  "fogFactor=max(fogFactor,.26*exp(-max(vFogY,0.)*.3)*smoothstep(26.,100.,vFogDepth));\n\tgl_FragColor.rgb = mix",
);

/* Shadow edges: one smooth sample instead of Three.js's nine. In strong sun that looks right, and it is much cheaper. */
T.ShaderChunk.shadowmap_pars_fragment = T.ShaderChunk.shadowmap_pars_fragment.replace(
  "shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );\n\t\t#endif",
  `vec2 sp=shadowCoord.xy*shadowMapSize-.5,sf=fract(sp),s0=(floor(sp)+.5)/shadowMapSize,s1=s0+1./shadowMapSize;
 shadow=mix(mix(texture2DCompare(shadowMap,s0,shadowCoord.z),texture2DCompare(shadowMap,vec2(s1.x,s0.y),shadowCoord.z),sf.x),
  mix(texture2DCompare(shadowMap,vec2(s0.x,s1.y),shadowCoord.z),texture2DCompare(shadowMap,s1,shadowCoord.z),sf.x),sf.y);
\t\t#endif`,
);

/* Runs a builder a slice at a time, so the page stays responsive while the town is made. */
export const rest = () =>
  new Promise<void>((go) => {
    const c = new MessageChannel();
    c.port1.onmessage = () => go();
    c.port2.postMessage(0);
  });
export async function slowly<R>(g: Generator<void, R>): Promise<R> {
  for (;;) {
    const t = performance.now();
    do {
      const r = g.next();
      if (r.done) return r.value;
    } while (performance.now() - t < 12);
    await rest();
  }
}

/* The toolbox every building is made with: materials, simple shapes and signs. */
export function makeTools() {
  const mats: T.MeshStandardMaterial[] = [],
    std = (o: T.MeshStandardMaterialParameters) => {
      const m = new T.MeshStandardMaterial({ roughness: 0.85, ...o });
      m.userData.env = o.envMapIntensity ?? 0.55;
      mats.push(m);
      return m;
    };
  // Plain surfaces do not shine, so they get the simpler light. Glass, metal and water keep the full one.
  const matt = (o: T.MeshLambertMaterialParameters) => new T.MeshLambertMaterial(o);
  const canvas = (w: number, h: number, f: (x: CanvasRenderingContext2D) => void) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    f(c.getContext("2d", { willReadFrequently: true })!); // small pictures, drawn once: quicker without the graphics chip
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };

  // --- surfaces: one small repeating noise picture gives walls, roads and grass their grain and wear ---
  // red: soft noise. green and blue: its slope, used as tiny bumps. alpha: fine speckle.
  const grain = (() => {
    const n = 128,
      v = new Float32Array(n * n);
    let s = 3;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; // its own numbers, so the trees stay where they are
    for (const [cells, power] of [
      [4, 0.42],
      [8, 0.28],
      [16, 0.18],
      [32, 0.12],
    ]) {
      const g = Float32Array.from({ length: cells * cells }, rnd),
        q = n / cells;
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) {
          const a = (x / q) | 0,
            b = (y / q) | 0,
            u = sm(0, 1, x / q - a),
            w = sm(0, 1, y / q - b),
            A = (a + 1) % cells,
            B = (b + 1) % cells;
          v[y * n + x] +=
            power *
            ((g[b * cells + a] * (1 - u) + g[b * cells + A] * u) * (1 - w) +
              (g[B * cells + a] * (1 - u) + g[B * cells + A] * u) * w);
        }
    }
    const d = new Uint8Array(n * n * 4);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const i = y * n + x,
          dx = v[y * n + ((x + 1) % n)] - v[i],
          dy = v[((y + 1) % n) * n + x] - v[i];
        d.set(
          [
            v[i] * 255,
            128 + Math.max(-127, Math.min(127, dx * 1100)),
            128 + Math.max(-127, Math.min(127, dy * 1100)),
            rnd() * 255,
          ],
          i * 4,
        );
      }
    const t = new T.DataTexture(d, n, n);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.magFilter = T.LinearFilter;
    t.minFilter = T.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 2;
    t.needsUpdate = true;
    return t;
  })();
  const time = { value: 0 };
  /* Adds wear to a material. wall: plaster and stone with rain streaks. grass: dry and lush patches. leaf: ragged edges that move in the wind. */
  function worn<M extends T.Material>(m: M, kind: "wall" | "grass" | "leaf") {
    const code = {
      wall: `vec3 wa=abs(wN);vec2 wu=wa.y>.6?wP.xz:wa.x>.6?wP.zy:wP.xy;
 vec4 g1=texture2D(grain,wu*.11),g2=texture2D(grain,wu*.83);float side=1.-step(.6,wa.y);
 float rain=texture2D(grain,vec2(wu.x*.55,wu.y*.045)).r;
 diffuseColor.rgb*=(.8+.24*g1.r+.16*g2.r)*(1.-side*.26*smoothstep(.5,.72,rain));
 diffuseColor.rgb*=.95+.1*g2.a;
 vec2 wb=(g2.gb-.5)*.55;vec3 bump=wa.y>.6?vec3(wb.x,0.,wb.y):wa.x>.6?vec3(0.,wb.y,wb.x):vec3(wb,0.);`,
      grass: `vec4 g1=texture2D(grain,wP.xz*.021),g2=texture2D(grain,wP.xz*.19),g3=texture2D(grain,wP.xz*1.1);
 diffuseColor.rgb*=mix(vec3(.74,.84,.72),vec3(1.22,1.04,.8),smoothstep(.34,.66,g1.r));
 diffuseColor.rgb*=(.62+.72*g2.r)*(.66+.5*g3.r+.18*g3.a);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.19,.16)*(.7+.6*g2.r),smoothstep(.18,.42,1.-wN.y)*.75);
 vec3 bump=vec3(g3.g-.5,0.,g3.b-.5)*.9;`,
      leaf: `vec4 g1=texture2D(grain,wP.xy*.62+wP.z*.37),g2=texture2D(grain,wP.zy*.9);
 float rim=abs(dot(normalize(vNormal),normalize(vViewPosition)));
 if(rim<.5*g1.r+.3*g2.a*g2.r-.02)discard;
 diffuseColor.rgb*=.5+.62*g1.r+.42*g2.r;vec3 bump=vec3(g1.g-.5,g2.g-.5,g1.b-.5)*1.1;`,
    }[kind];
    m.onBeforeCompile = (s) => {
      s.uniforms.grain = { value: grain };
      s.uniforms.time = time;
      s.vertexShader = s.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 wP,wN;uniform float time;")
        .replace(
          "#include <project_vertex>",
          `vec4 wp=vec4(transformed,1.);vec3 wn=objectNormal;
#ifdef USE_INSTANCING
wp=instanceMatrix*wp;wn=mat3(instanceMatrix)*wn;
#endif
wP=(modelMatrix*wp).xyz;wN=normalize(mat3(modelMatrix)*wn);
${kind == "leaf" ? "transformed.xz+=vec2(sin(time*1.3+wP.x*.5+wP.z*.3),cos(time*1.1+wP.x*.3))*.045*max(0.,transformed.y-1.);" : ""}
#include <project_vertex>`,
        );
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec3 wP,wN;uniform sampler2D grain;")
        .replace("#include <color_fragment>", `#include <color_fragment>\n${code}`)
        .replace(
          "#include <normal_fragment_maps>",
          "#include <normal_fragment_maps>\nnormal=normalize(normal-mat3(viewMatrix)*bump);",
        );
    };
    m.customProgramCacheKey = () => kind;
    return m;
  }

  // --- builder: every solid in a building merges into one mesh ------------
  const solid = worn(matt({ vertexColors: true }), "wall"),
    gold = std({ vertexColors: true, metalness: 0.9, roughness: 0.28, envMapIntensity: 1 });
  const glass = std({
    color: "#54707f",
    metalness: 0.75,
    roughness: 0.12,
    envMapIntensity: 1,
    emissive: "#ffbd66",
    emissiveIntensity: 0,
    vertexColors: true,
  });
  // The colour channel of a window says how bright its lamp is at night, so not every room is lit.
  glass.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader
      .replace("#include <color_fragment>", "")
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance*=vColor.r;");
  };
  const Q = (g: T.BufferGeometry, x: number, y: number, z: number, ry = 0, rx = 0, rz = 0) =>
    g.applyMatrix4(
      new T.Matrix4().compose(
        new T.Vector3(x, y, z),
        new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)),
        new T.Vector3(1, 1, 1),
      ),
    );
  function merge(a: Part[], m?: T.Material) {
    const n = a.reduce((sum, [q]) => sum + q.attributes.position.count, 0),
      P = new Float32Array(n * 3),
      N = new Float32Array(n * 3),
      C = new Float32Array(n * 3);
    let at = 0;
    for (const [q, c] of a) {
      const p = q.attributes.position;
      P.set(p.array, at);
      N.set(q.attributes.normal.array, at);
      for (let i = 0; i < p.count; i++, at += 3) {
        const s = m == solid ? 0.74 + 0.26 * sm(-0.1, 1.5, p.getY(i)) : 1; // a little darker near the ground
        C[at] = c.r * s;
        C[at + 1] = c.g * s;
        C[at + 2] = c.b * s;
      }
    }
    const G = new T.BufferGeometry();
    G.setAttribute("position", new T.BufferAttribute(P, 3));
    G.setAttribute("normal", new T.BufferAttribute(N, 3));
    G.setAttribute("color", new T.BufferAttribute(C, 3));
    const M = new T.Mesh(G, m);
    M.castShadow = M.receiveShadow = true;
    return M;
  }
  function kit() {
    const parts: Part[] = [],
      win: Part[] = [],
      met: Part[] = [];
    const k = {
      geo(g: T.BufferGeometry, c: string) {
        g = g.index ? g.toNonIndexed() : g;
        (c == GOLD ? met : parts).push([g, new T.Color(c)]);
        return k;
      },
      pane(g: T.BufferGeometry) {
        const l = rnd() > 0.3 ? 0.55 + rnd() * 0.45 : 0.06;
        win.push([g.index ? g.toNonIndexed() : g, new T.Color(l, l, l)]);
        return k;
      },
      box: (w: number, h: number, d: number, c: string, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) =>
        k.geo(Q(new T.BoxGeometry(w, h, d), x, y + h / 2, z, ry, rx, rz), c),
      cyl: (a: number, b: number, h: number, c: string, x = 0, y = 0, z = 0, n = 28) =>
        k.geo(Q(new T.CylinderGeometry(a, b, h, n), x, y + h / 2, z), c),
      roof(w: number, h: number, d: number, c: string, x = 0, y = 0, z = 0) {
        const g = new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-w / 2, 0), new T.Vector2(w / 2, 0), new T.Vector2(0, h)]), {
          depth: d,
          bevelEnabled: false,
        }).translate(x, y, z - d / 2);
        return k.geo(g, c);
      },
      pyr: (r: number, h: number, c: string, x = 0, y = 0, z = 0, n = 4) => {
        let g: T.BufferGeometry = new T.ConeGeometry(r, h, n);
        if (n < 9) {
          g = g.toNonIndexed();
          g.computeVertexNormals();
        }
        return k.geo(Q(g, x, y + h / 2, z, Math.PI / n), c);
      },
      win(w: number, h: number, x: number, y: number, z: number, f = "#ece8df") {
        if (f)
          k.box(w + 0.16, h + 0.16, 0.07, f, x, y - 0.08, z - 0.01)
            .box(w + 0.26, 0.07, 0.2, f, x, y - 0.13, z + 0.04)
            .box(0.05, h, 0.05, f, x, y, z + 0.05);
        return k.pane(Q(new T.BoxGeometry(w, h, 0.08), x, y + h / 2, z));
      },
      rows: (
        nx: number,
        ny: number,
        w: number,
        h: number,
        x0: number,
        y0: number,
        z: number,
        dx: number,
        dy: number,
        f?: string,
      ) => {
        for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) k.win(w, h, x0 + i * dx, y0 + j * dy, z, f);
        return k;
      },
      done() {
        const g = new T.Group();
        for (const [a, m] of [
          [parts, solid],
          [win, glass],
          [met, gold],
        ] as [Part[], T.Material][])
          if (a.length) g.add(merge(a, m));
        return g;
      },
    };
    return k;
  }
  function board(text: string, bg: string, fg = "#fff", w = 3.4) {
    const t = canvas(512, 104, (x) => {
      x.fillStyle = bg;
      x.fillRect(0, 0, 512, 104);
      let s = 72;
      do x.font = `700 ${(s -= 2)}px ${FONT}`;
      while (x.measureText(text).width > 460);
      x.fillStyle = fg;
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillText(text, 256, 55);
    });
    const m = new T.Mesh(
      new T.BoxGeometry(w, (w * 104) / 512, 0.12),
      new T.MeshLambertMaterial({ map: t, emissive: "#fff", emissiveMap: t, emissiveIntensity: 0 }),
    );
    // Only the front and back show the text. The edges take the plain corner of the picture.
    for (let i = 0; i < 16; i++) m.geometry.attributes.uv.setXY(i, 0.01, 0.5);
    m.castShadow = true;
    boards.push(m.material);
    return m;
  }
  const boards: T.MeshLambertMaterial[] = [];
  const flat = (c: string, o: T.MeshStandardMaterialParameters = {}) => std({ color: c, roughness: 0.6, ...o });
  const ball = (r: number, c: string, o?: T.MeshStandardMaterialParameters) => {
    const m = new T.Mesh(new T.SphereGeometry(r, 20, 14), flat(c, o));
    m.castShadow = true;
    return m;
  };

  return { mats, std, matt, worn, grain, time, canvas, solid, glass, Q, merge, kit, board, boards, flat, ball };
}
export type Tools = ReturnType<typeof makeTools>;
