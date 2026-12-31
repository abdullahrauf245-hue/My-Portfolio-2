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

/* The toolbox every building is made with: materials, simple shapes and signs. */
export function makeTools() {
  const mats: T.MeshStandardMaterial[] = [],
    std = (o: T.MeshStandardMaterialParameters) => {
      const m = new T.MeshStandardMaterial({ roughness: 0.85, ...o });
      m.userData.env = o.envMapIntensity ?? 0.55;
      mats.push(m);
      return m;
    };
  const canvas = (w: number, h: number, f: (x: CanvasRenderingContext2D) => void) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    f(c.getContext("2d")!);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };

  // --- builder: every solid in a building merges into one mesh ------------
  const solid = std({ vertexColors: true }),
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
    const P: number[] = [],
      N: number[] = [],
      C: number[] = [];
    for (const [q, c] of a) {
      const p = q.attributes.position;
      for (const v of p.array) P.push(v);
      for (const v of q.attributes.normal.array) N.push(v);
      for (let i = 0; i < p.count; i++) {
        const s = m == solid ? 0.8 + 0.2 * sm(-0.1, 1.3, p.getY(i)) : 1;
        C.push(c.r * s, c.g * s, c.b * s);
      }
    } // a little darker near the ground
    const G = new T.BufferGeometry();
    G.setAttribute("position", new T.Float32BufferAttribute(P, 3));
    G.setAttribute("normal", new T.Float32BufferAttribute(N, 3));
    G.setAttribute("color", new T.Float32BufferAttribute(C, 3));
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
    const m = new T.Mesh(new T.SphereGeometry(r, 28, 20), flat(c, o));
    m.castShadow = true;
    return m;
  };

  return { mats, std, canvas, solid, glass, Q, merge, kit, board, boards, flat, ball };
}
export type Tools = ReturnType<typeof makeTools>;
