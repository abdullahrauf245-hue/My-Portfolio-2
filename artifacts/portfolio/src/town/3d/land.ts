/* The shape of the ground, and where every building stands. */
export type Spot = [x: number, fromRiver: number, height: number];
let seed = 7;
/* Repeatable random numbers, so the town looks the same on every visit. */
export const reseed = () => {
  seed = 7;
};
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const sm = (a: number, b: number, x: number) => {
  x = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const river = (x: number) => 2.2 * Math.sin(x * 0.12);
// Every building stands on its own flat pad [x, distance from the river, height]. The heights decide who floods first.
export const PAD: Record<string, Spot> = {
  khabardar: [-21, -9.7, 0.15],
  "nust-cafe": [3, 10.4, 0.3],
  "body-band": [-3.8, -11.2, 0.42],
  "whatsapp-scheduler": [26, -11.2, 0.54],
  studysnap: [-6.5, 11.4, 0.66],
  "muslim-traders": [22.4, 11.6, 0.76],
  jarvis: [-12.5, -11.4, 0.86],
  "nust-pulse": [12.6, 11.4, 0.96],
  internpulse: [34.5, -11.8, 1.06],
  "kidney-dbms": [-16, 11.6, 1.16],
  heist: [33.4, 11.8, 1.26],
  intrux: [4.4, -12, 1.34],
  work: [15, -16.5, 1.4],
  awards: [-31, -13, 1.4],
};
// Paved ground around a building, wide and deep.
const PLOT: Record<string, [number, number]> = {
  khabardar: [5, 4.4],
  "body-band": [6.4, 6.4],
  intrux: [4.6, 4.6],
  "muslim-traders": [10.6, 6.4],
  "nust-pulse": [7.4, 6.4],
  "nust-cafe": [8, 8.6],
  heist: [7.6, 7.4],
  work: [14, 13],
  awards: [6, 6],
};
export const plot = (s: string): [number, number] => PLOT[s] || [7, 6];
export const MOSQUE: Spot = [43, -52, 6.5];
const pads = [
  ...Object.entries(PAD).map(([s, [x, d, y]]) => [
    x,
    river(x) + d,
    y,
    ...(s == "work" ? [9.6, 12.5] : s == "muslim-traders" ? [6.3, 8.4] : [4.8, 7]),
  ]),
  [...MOSQUE, 12, 19],
];
export const land = (x: number, z: number) => {
  let y = hill(x, z);
  const e = sm(8.4, 9.8, Math.abs(z - river(x)));
  if (e)
    for (const [a, b, c, q, o] of pads) {
      const k = e * (1 - sm(q, o, Math.hypot(x - a, z - b)));
      if (k) y = mix(y, c, k);
    }
  for (const s in PAD) {
    const [a, d, c] = PAD[s],
      [p, q] = plot(s);
    if (Math.abs(x - a) < p / 2 + 0.9 && Math.abs(z - river(a) - d) < q / 2 + 0.9) y = Math.min(y, c - 0.03);
  } // grass never pokes through paving
  return y;
};
const hill = (x: number, z: number) => {
  const d = Math.abs(z - river(x));
  let y = -2.4 + 2.4 * sm(4.2, 5.6, d) + 1.5 * sm(8.8, 19, d);
  if (z < -30)
    y += sm(30, 64, -z) * (9 + 4.5 * Math.sin(x * 0.11 + 1) + 3.4 * Math.sin(x * 0.29) + 1.2 * Math.sin(z * 0.4 + x * 0.2));
  const side = Math.abs(x) - 46;
  if (side > 0) y += sm(9, 16, d) * sm(0, 30, side) * 7 * (1 + 0.3 * Math.sin(z * 0.3));
  return y;
};
