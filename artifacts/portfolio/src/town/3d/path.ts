/* The camera's walk through the town: one smooth curve through every stop, and how far along it the page's scrolling is.

   A stop is nine numbers: camera x y z, the point it looks at x y z, picture shift x y, distance.
   The curve is a centripetal Catmull-Rom spline. Along it the camera's speed is worked out from the scroll position, so that
   - it never stops while the page moves: at a building it goes at about 70% of its usual speed, and never jumps in speed;
   - flights between near neighbours swing out a little, and far ones get more scrolling, so all go about equally fast. */
type Row = ArrayLike<number>;
const STEPS = 40, // points measured per flight
  PACE = 0.7, // speed at a building, compared with the flights on both sides of it
  SLOWEST = 0.85, // flights may differ this much from the usual speed
  FASTEST = 1.35;

/* blocks: [x0, x1, top, z0, z1] of everything the camera must not fly through */
export function makePath(blocks: number[][]) {
  let rows: Row[] = [],
    slopes: number[][] = [],
    knots: number[] = [],
    swing: number[][] = [],
    ys: number[] = [],
    pace: number[] = [],
    key = "",
    laid = "";
  const roads: Float64Array[] = []; // per flight: length of the path up to each measured point

  function point(i: number, f: number, out: { [n: number]: number }) {
    const a = rows[i],
      b = rows[i + 1],
      ma = slopes[i],
      mb = slopes[i + 1],
      h = knots[i + 1] - knots[i],
      g = 1 - f,
      A = (1 + 2 * f) * g * g,
      B = f * g * g * h,
      C = f * f * (3 - 2 * f),
      D = -f * f * g * h;
    for (let j = 0; j < 9; j++) out[j] = A * a[j] + B * ma[j] + C * b[j] + D * mb[j];
    const w = (4 * f * g) ** 2;
    for (let j = 0; j < 3; j++) out[j] += w * swing[i][j];
  }
  const P = new Float64Array(9);
  function measure(i: number) {
    const road = (roads[i] ||= new Float64Array(STEPS + 1));
    let [x, y, z] = [rows[i][0], rows[i][1], rows[i][2]];
    for (let k = 1; k <= STEPS; k++) {
      point(i, k / STEPS, P);
      road[k] = road[k - 1] + Math.hypot(P[0] - x, P[1] - y, P[2] - z);
      [x, y, z] = P;
    }
    return road[STEPS];
  }
  const hits = (i: number) => {
    for (let k = 4; k < STEPS - 3; k++) {
      point(i, k / STEPS, P);
      if (blocks.some((b) => P[0] > b[0] - 1 && P[0] < b[1] + 1 && P[1] < b[2] + 1 && P[2] > b[3] - 1 && P[2] < b[4] + 1)) return true;
    }
    return false;
  };

  const median = (a: number[]) => [...a].sort((x, y) => x - y)[a.length >> 1];
  let more: number[] = [];

  return {
    /* Shapes the curve for these stops. gaps: how far the page scrolls between them. Returns how much longer each gap must be. */
    plan(stops: number[][], gaps: number[]) {
      const k = JSON.stringify([stops, gaps].map((a) => a.flat().map((v) => +v.toFixed(1))));
      if (k == key) return more;
      key = k;
      rows = stops;
      const n = rows.length;
      knots = [0];
      for (let i = 1; i < n; i++) knots[i] = knots[i - 1] + Math.max(0.5, Math.sqrt(Math.hypot(...[0, 1, 2].map((j) => rows[i][j] - rows[i - 1][j]))));
      const rate = (i: number, j: number) => (rows[i + 1][j] - rows[i][j]) / (knots[i + 1] - knots[i]);
      slopes = rows.map((_, i) =>
        Array.from({ length: 9 }, (_, j) => {
          if (!i) return rate(0, j);
          if (i == n - 1) return rate(n - 2, j);
          const h0 = knots[i] - knots[i - 1],
            h1 = knots[i + 1] - knots[i];
          return (rate(i - 1, j) * h1 + rate(i, j) * h0) / (h0 + h1);
        }),
      );
      swing = gaps.map(() => [0, 0, 0]);
      const speed = gaps.map((g, i) => measure(i) / g),
        usual = median(speed) * 1.45; // the near flights swing out to reach this
      gaps.forEach((g, i) => {
        // Back from what it looks at, and up.
        const d = [0, 1, 2].map((j) => rows[i][j] - rows[i][j + 3] + rows[i + 1][j] - rows[i + 1][j + 3]);
        d[1] = Math.hypot(d[0], d[2]) * 0.42;
        const l = Math.hypot(...d),
          set = (m: number) => (swing[i] = d.map((v) => (v / l) * m));
        if (speed[i] < usual * SLOWEST) {
          let lo = 0,
            hi = 30;
          for (let t = 0; t < 12; t++) {
            const m = (lo + hi) / 2;
            set(m);
            measure(i) / g < usual * SLOWEST ? (lo = m) : (hi = m);
          }
        }
        for (let t = 0; t < 12 && hits(i); t++) swing[i][1] += 1;
        speed[i] = measure(i) / g;
      });
      more = gaps.map((g, i) => Math.max(0, Math.round((speed[i] * g) / (usual * FASTEST) - g)));
      return more;
    },
    /* Ties the curve to the page: y is the scroll position of each stop. Returns whether anything changed. */
    lay(y: number[]) {
      const same = y.length == ys.length && y.every((v, i) => Math.abs(v - ys[i]) < 2) && laid == key;
      laid = key;
      ys = y;
      const v = y.slice(1).map((b, i) => roads[i][STEPS] / Math.max(1, b - y[i]));
      pace = y.map((_, i) => PACE * (!i ? v[0] : i == y.length - 1 ? v[i - 1] : Math.min((v[i - 1] + v[i]) / 2, 1.5 * Math.min(v[i - 1], v[i]))));
      return !same;
    },
    /* The camera for a scroll position. */
    pose(y: number, out: Float64Array) {
      const [i, f] = this.place(y),
        h = ys[i + 1] - ys[i],
        road = roads[i],
        L = road[STEPS],
        g = 1 - f;
      // Distance along the flight: starts and ends at the pace of its two stops.
      const s = f * g * g * h * pace[i] + f * f * (3 - 2 * f) * L - f * f * g * h * pace[i + 1];
      let lo = 0,
        hi = STEPS;
      while (hi - lo > 1) {
        const m = (lo + hi) >> 1;
        road[m] <= s ? (lo = m) : (hi = m);
      }
      point(i, Math.min(1, Math.max(0, (lo + (s - road[lo]) / Math.max(1e-6, road[hi] - road[lo])) / STEPS)), out);
    },
    /* Which flight a scroll position is in, and how far into it. find is the way back. */
    place(y: number): [number, number] {
      let i = 0;
      while (i < ys.length - 2 && y > ys[i + 1]) i++;
      return [i, Math.min(1, Math.max(0, (y - ys[i]) / Math.max(1, ys[i + 1] - ys[i])))];
    },
    find: ([i, f]: [number, number]) => ys[i] + (ys[i + 1] - ys[i]) * f,
  };
}
