// كل شكل = نقاط على سطح مجسم حقيقي: موقع + اتجاه السطح + لون. نصف القطر تقريباً 1.
import emblem from '@/data/emblem.json';

export type Cloud = { pos: Float32Array; nor: Float32Array; col: Float32Array };
type V = [number, number, number];
type Put = (p: V, n: V, c: V) => void;
type Part = { w: number; f: (put: Put) => void };

const R = Math.random;
export const BLUE: V = [0.2, 0.68, 1], ICE: V = [0.72, 0.9, 1], GOLD: V = [1, 0.72, 0.36], LEAF: V = [0.45, 1, 0.5], DEEP: V = [0.08, 0.36, 0.72];
const TAU = Math.PI * 2;
const norm = (v: V): V => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const onSphere = (): V => { const z = R() * 2 - 1, a = R() * TAU, r = Math.sqrt(1 - z * z); return [r * Math.cos(a), z, r * Math.sin(a)]; };

const sphere = (c: V, r: number, col: V, w: number, keep?: (n: V) => boolean): Part => ({ w, f: (put) => { let n = onSphere(); while (keep && !keep(n)) n = onSphere(); put(add(c, n, r), n, col); } });
const tube = (fn: (t: number) => V, r: number, col: V | ((t: number) => V), w: number): Part => ({ w, f: (put) => {
  const t = R(), p = fn(t), q = fn(t + 1e-3), d = norm(add(q, p, -1));
  const u = norm(cross(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), v = cross(d, u), a = R() * TAU;
  const n: V = [u[0] * Math.cos(a) + v[0] * Math.sin(a), u[1] * Math.cos(a) + v[1] * Math.sin(a), u[2] * Math.cos(a) + v[2] * Math.sin(a)];
  put(add(p, n, r), n, typeof col === 'function' ? col(t) : col);
} });
const line = (a: V, b: V, r: number, col: V, w: number) => tube((t) => add(a, add(b, a, -1), t), r, col, w);
const disc = (c: V, r: number, col: V, w: number, up = 1): Part => ({ w, f: (put) => { const s = Math.sqrt(R()) * r, a = R() * TAU; put([c[0] + s * Math.cos(a), c[1], c[2] + s * Math.sin(a)], [0, up, 0], col); } });
const box = (c: V, s: V, col: V, w: number): Part => ({ w, f: (put) => {
  const ax = s[1] * s[2], ay = s[0] * s[2], az = s[0] * s[1]; let k = R() * (ax + ay + az); const i = k < ax ? 0 : k < ax + ay ? 1 : 2; k = R() < 0.5 ? -1 : 1;
  const p: V = [(R() * 2 - 1) * s[0], (R() * 2 - 1) * s[1], (R() * 2 - 1) * s[2]]; p[i] = k * s[i]; const n: V = [0, 0, 0]; n[i] = k; put(add(c, p), n, col);
} });
// سطح ضمني: نرمي نقاط عشوائية ونسحبها للسطح
const implicit = (fn: (x: number, y: number, z: number) => number, b: V, col: V | ((p: V) => V), w: number, c: V = [0, 0, 0]): Part => ({ w, f: (put) => {
  for (let tries = 0; tries < 12; tries++) {
    const p: V = [(R() * 2 - 1) * b[0], (R() * 2 - 1) * b[1], (R() * 2 - 1) * b[2]]; let g: V = [0, 0, 1], v = 1;
    for (let i = 0; i < 6; i++) {
      v = fn(...p); const e = 2e-3;
      g = [(fn(p[0] + e, p[1], p[2]) - v) / e, (fn(p[0], p[1] + e, p[2]) - v) / e, (fn(p[0], p[1], p[2] + e) - v) / e];
      const l = g[0] ** 2 + g[1] ** 2 + g[2] ** 2 + 1e-6, k = Math.max(-0.25, Math.min(0.25, v / Math.sqrt(l))) / Math.sqrt(l);
      p[0] -= g[0] * k; p[1] -= g[1] * k; p[2] -= g[2] * k;
    }
    if (Math.abs(fn(...p)) < 0.02 && Math.abs(p[0]) < b[0] * 1.2 && Math.abs(p[1]) < b[1] * 1.2) { put(add(c, p), norm(g), typeof col === 'function' ? col(p) : col); return; }
  }
  put(c, [0, 0, 0], ICE);
} });

const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const cone = (x: number, y: number, z: number, a: V, b: V, ra: number, rb: number) => {
  const d = add(b, a, -1), q: V = [x - a[0], y - a[1], z - a[2]]; const t = Math.max(0, Math.min(1, (q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2)));
  return Math.hypot(q[0] - d[0] * t, q[1] - d[1] * t, q[2] - d[2] * t) - (ra + (rb - ra) * t);
};
const ell = (x: number, y: number, z: number, c: V, r: V) => { const k = Math.hypot((x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]); return (k - 1) * Math.min(...r); };
const crown = (x: number, y: number, z: number, g = 0) => {
  let d = ell(x, y, z, [0, 0.36, 0], [0.7 - g, 0.44 - g, 0.6 - g]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) d = smin(d, Math.hypot(x - sx * 0.34, y - 0.62, z - sz * 0.27) - (0.27 - g), 0.22);
  return d;
};
const roots = (x: number, y: number, z: number, g = 0) => smin(smin(cone(x, y, z, [-0.34, 0.1, 0.1], [-0.42, -1.0, 0.05], 0.27 - g, 0.07), cone(x, y, z, [0.34, 0.1, 0.1], [0.42, -1.0, 0.05], 0.27 - g, 0.07), 0.12), cone(x, y, z, [0, 0.1, -0.24], [0, -0.92, -0.4], 0.25 - g, 0.07), 0.14);
const tooth = (x: number, y: number, z: number) => smin(crown(x, y, z), roots(x, y, z), 0.16);

const heart = (x: number, y: number, z: number) => { const X = x * 1.12, Y = z * 1.12, Z = y * 1.12 + 0.1; const a = X * X + 2.25 * Y * Y + Z * Z - 1; return (a * a * a - X * X * Z ** 3 - 0.1125 * Y * Y * Z ** 3); };

function emblemParts(): Part[] {
  const out: Part[] = [], D = 0.09, S = 1 / 14.5;
  const poly = (rings: number[][][], col: V, z = 0) => {
    const P = rings.map((r) => r.map(([x, y]) => [x * S, -y * S]));
    const xs = P[0].map((p) => p[0]), ys = P[0].map((p) => p[1]); const b = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const inside = (x: number, y: number) => { let c = false; for (const r of P) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
    const area = Math.abs(P.reduce((s, r, k) => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return s + (k ? -Math.abs(a / 2) : Math.abs(a / 2)); }, 0));
    out.push({ w: area * (col === LEAF ? 9 : 3.4), f: (put) => { for (let t = 0; t < 200; t++) { const x = b[0] + R() * (b[1] - b[0]), y = b[2] + R() * (b[3] - b[2]); if (inside(x, y)) { const s = R() < 0.7 ? 1 : -1; put([x, y, z + D * s], [0, 0, s], col); return; } } put([0, 0, 0], [0, 0, 0], col); } });
    for (const r of P) { let L = 0; const cum = [0]; for (let i = 1; i < r.length; i++) cum.push((L += Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1])));
      out.push({ w: L * D * 1.25, f: (put) => { const t = R() * L; let i = 1; while (i < cum.length - 1 && cum[i] < t) i++; const k = (t - cum[i - 1]) / (cum[i] - cum[i - 1] || 1), A = r[i - 1], B = r[i]; const e = R() < 0.6; put([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, z + (e ? D : (R() * 2 - 1) * D)], norm([B[1] - A[1], A[0] - B[0], e ? 1 : 0]), e ? ICE : col); } }); }
  };
  const E = emblem as unknown as { rings: number[][][][][]; leaf: any };
  E.rings.forEach((g) => g.forEach((p) => poly(p as unknown as number[][][], BLUE)));
  const lf = E.leaf; const deep = (a: any): number => (Array.isArray(a) ? 1 + deep(a[0]) : 0);
  (deep(lf) === 4 ? lf : deep(lf) === 3 ? [lf] : [[lf]]).forEach((p: number[][][]) => poly(p, LEAF));
  return out;
}

const helix = (o: number) => (t: number): V => { const a = t * TAU * 1.75 + o; return [Math.cos(a) * 0.46, (t - 0.5) * 2.3, Math.sin(a) * 0.46]; };
const orbit = (rot: number) => (t: number): V => { const a = t * TAU, x = Math.cos(a), z = Math.sin(a) * 0.42; return [x * Math.cos(rot) - z * Math.sin(rot) * 0.9, x * Math.sin(rot) + z * Math.cos(rot) * 0.9, Math.sin(a) * 0.75]; };
const toothParts = (e: number, p: number): Part[] => [
  // المينا قبعة فوق التاج، العاج جسم السن، اللب بالداخل
  implicit((x, y, z) => Math.max(crown(x, y, z), 0.16 - y), [0.8, 0.95, 0.7], ICE, 3.4, [0, e, 0]),
  implicit((x, y, z) => smin(crown(x, y, z, 0.1), roots(x, y, z, 0.02), 0.16), [0.7, 1.15, 0.65], e ? BLUE : (q) => (q[1] > 0.16 ? ICE : BLUE), 3.6),
  implicit((x, y, z) => smin(ell(x, y, z, [0, 0.36, 0], [0.3, 0.2, 0.24]), smin(cone(x, y, z, [-0.18, 0.3, 0.05], [-0.38, -0.8, 0.05], 0.11, 0.03), cone(x, y, z, [0.18, 0.3, 0.05], [0.38, -0.8, 0.05], 0.11, 0.03), 0.1), 0.12), [0.5, 0.95, 0.3], GOLD, 1.7, [p, p ? -0.05 : 0, 0]),
];

const PARTS: Record<string, () => Part[]> = {
  emblem: emblemParts,
  medicine: () => {
    const P: V[] = [[-1.1, 0], [-0.34, 0], [-0.2, 0.5], [-0.02, -0.52], [0.14, 0.2], [0.24, 0], [1.1, 0]].map(([x, y]) => [x, y + 0.1, 0.7 - x * x * 0.42]);
    const pulse = P.slice(1).map((q, i) => line(P[i], q, 0.028, GOLD, Math.hypot(q[0] - P[i][0], q[1] - P[i][1], q[2] - P[i][2]) * 0.55));
    return [implicit(heart, [1.15, 1.2, 0.75], (p) => (p[1] > 0.35 ? ICE : BLUE), 6), ...pulse];
  },
  dentistry: () => [implicit(tooth, [0.85, 1.2, 0.75], (p) => (p[1] > 0.12 ? ICE : BLUE), 1)],
  toothOpen: () => toothParts(0.52, 1.05),
  pharmacy: () => {
    const a = 0.62, d: V = [Math.sin(a), Math.cos(a), 0], half = (s: number, col: V): Part[] => { const o = s * 0.2; const at = (t: number): V => add([0, 0, 0], d, s * t + o * 0.6);
      return [tube((t) => at(0.05 + t * 0.55), 0.4, col, 2.2), sphere(at(0.6), 0.4, col, 1.8, (n) => s * (n[0] * d[0] + n[1] * d[1]) > 0)]; };
    const balls: Part[] = []; for (let i = 0; i < 26; i++) { const t = (R() - 0.5) * 0.5, n = onSphere(), r = R() * 0.32; balls.push(sphere(add(add([0, 0, 0], d, t), n, r), 0.045 + R() * 0.035, i % 4 ? GOLD : LEAF, 0.07)); }
    return [...half(1, BLUE), ...half(-1, ICE), ...balls];
  },
  hmt: () => { const out: Part[] = [tube(helix(0), 0.075, BLUE, 3), tube(helix(Math.PI), 0.075, ICE, 3)]; for (let i = 0; i < 18; i++) { const t = (i + 0.5) / 18; const a = helix(0)(t), b = helix(Math.PI)(t), m = add(a, add(b, a, -1), 0.5); out.push(line(a, m, 0.028, i % 3 ? BLUE : GOLD, 0.16), line(m, b, 0.028, i % 3 ? ICE : LEAF, 0.16)); } return out; },
  eng: () => {
    const out: Part[] = [box([0, 0, 0], [0.72, 0.72, 0.07], BLUE, 3), box([0, 0, 0.12], [0.34, 0.34, 0.05], ICE, 1.5), box([0, 0, 0.19], [0.13, 0.13, 0.02], GOLD, 0.5)];
    for (let i = 0; i < 9; i++) { const k = (i - 4) * 0.15; for (const s of [-1, 1]) { out.push(line([k, s * 0.72, 0], [k, s * 0.98, 0], 0.024, ICE, 0.1), line([s * 0.72, k, 0], [s * 0.98, k, 0], 0.024, ICE, 0.1), line([k, s * 0.4, 0.085], [k * 0.7, s * 0.66, 0.085], 0.01, GOLD, 0.05), line([s * 0.4, k, 0.085], [s * 0.66, k * 0.7, 0.085], 0.01, GOLD, 0.05)); } }
    return out;
  },
  science: () => [0, Math.PI / 3, -Math.PI / 3].flatMap((r, i): Part[] => [tube(orbit(r), 0.022, i ? BLUE : ICE, 1.6), sphere(orbit(r)(0.12 + i * 0.3), 0.085, GOLD, 0.35)]).concat(Array.from({ length: 12 }, (_, i) => sphere(add([0, 0, 0], onSphere(), 0.15), 0.12, i % 3 ? BLUE : LEAF, 0.22))),
  law: () => {
    const pan = (x: number, y: number): Part[] => [sphere([x, y, 0], 0.34, BLUE, 1.5, (n) => n[1] < -0.12), tube((t) => [x + Math.cos(t * TAU) * 0.34, y - 0.04, Math.sin(t * TAU) * 0.34], 0.018, ICE, 0.5), ...[0, 1, 2].map((i) => line([x, 0.72, 0], [x + Math.cos((i * TAU) / 3 + 0.5) * 0.34, y - 0.04, Math.sin((i * TAU) / 3 + 0.5) * 0.34], 0.008, GOLD, 0.16))];
    return [line([0, -0.95, 0], [0, 0.86, 0], 0.045, ICE, 1.3), line([-0.76, 0.74, 0], [0.76, 0.74, 0], 0.035, ICE, 0.9), sphere([0, 0.93, 0], 0.1, GOLD, 0.45), disc([0, -0.9, 0], 0.46, BLUE, 0.6), tube((t) => [Math.cos(t * TAU) * 0.46, -0.94, Math.sin(t * TAU) * 0.46], 0.04, BLUE, 0.7), ...pan(-0.74, -0.06), ...pan(0.74, -0.06)];
  },
};

export function makeCloud(name: string, count: number): Cloud {
  const pos = new Float32Array(count * 3), nor = new Float32Array(count * 3), col = new Float32Array(count * 3);
  const parts = PARTS[name](), dust = Math.floor(count * 0.035), total = parts.reduce((s, p) => s + p.w, 0);
  let i = 0;
  const put: Put = (p, n, c) => { pos.set(p, i * 3); nor.set(n, i * 3); col.set(c, i * 3); };
  // غبار ضوئي ثابت حول الشكل
  for (; i < dust; i++) { const d = onSphere(), r = 1.3 + R() * 2.6; put([d[0] * r * 1.5, d[1] * r * 0.9, d[2] * r * 0.8], [0, 0, 0], R() < 0.3 ? GOLD : BLUE); }
  for (const [k, p] of parts.entries()) { const end = k === parts.length - 1 ? count : Math.min(count, i + Math.round(((count - dust) * p.w) / total)); for (; i < end; i++) p.f(put); }
  return { pos, nor, col };
}
