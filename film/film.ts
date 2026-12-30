import { startLight } from './light';
import { PROGRAMS, COLLEGES } from '../data/site';
// كل شي يُحسب من الوقت t، حتى تطلع نفس اللقطة بكل عامل
let R = 7; Math.random = () => { R = (R * 16807) % 2147483647; return R / 2147483647; };
const cbs: FrameRequestCallback[] = []; window.requestAnimationFrame = (f) => { cbs.push(f); return cbs.length; };
const c = (v: number) => Math.max(0, Math.min(1, v)), at = (t: number, a: number, d: number) => c((t - a) / d);
const out = (v: number) => 1 - Math.pow(1 - v, 3), io = (v: number) => v * v * (3 - 2 * v), quint = (v: number) => 1 - Math.pow(1 - v, 5);
const $ = (s: string) => document.querySelector(s) as HTMLElement;
const show = (s: string, o: number, y = 0, x = 0, k = 1) => { const e = $(s); e.style.opacity = String(o); e.style.visibility = o < 0.004 ? 'hidden' : 'visible'; e.style.transform = `translate3d(${x}px,${y}px,0) scale(${k})`; };
export const M = { col: 4.1, each: 0.92, dawn: 10.75, dial: 11.75, phone: 15.7, desk: 20.5, gate: 26.5, end: 31.6 };

let step = 0, fade = 1, off = 0, big = 1;
const SH = ['emblem', ...COLLEGES.map((x) => x.id), 'emblem'];
startLight($('#gl') as HTMLCanvasElement, {
  shapes: SH, frame: () => ({ step, fade }), sway: (i) => (i === 0 || i === 8 ? 0.22 : SH[i] === 'law' || SH[i] === 'medicine' ? 0.42 : 0.62),
  pose: (i) => (i === 0 ? { x: 0.5, y: 0.475, r: 285 * big } : i === 8 ? { x: 0.5, y: 0.335, r: 235 * big } : { x: 0.5, y: 0.4, r: (SH[i] === 'hmt' ? 340 : 370) * big, tilt: SH[i] === 'eng' ? -0.75 : 0.1 }),
});

// قرص المعدل، نفس هندسة الموقع
const CX = 540, CY = 560, RR = 380, pt = (v: number, r: number) => { const a = (Math.PI * (v - 50)) / 50; return [CX + r * Math.cos(a), CY - r * Math.sin(a)]; };
const arc = (a: number, b: number) => { const p = pt(a, RR), q = pt(b, RR); return `M${p}A${RR} ${RR} 0 0 0 ${q}`; };
const list = PROGRAMS.filter((p) => p.branches.includes('bio')), cuts = [...new Set(list.map((p) => p.am))].sort((a, b) => a - b);
$('#beads').innerHTML = cuts.map((k) => { const n = list.filter((p) => p.am === k).length, l = pt(k, 428 + n * 25 + 22); return Array.from({ length: n }, (_, i) => { const p = pt(k, 428 + i * 25); return `<circle data-c="${k}" cx="${p[0]}" cy="${p[1]}" r="8"/>`; }).join('') + `<text data-c="${k}" x="${l[0]}" y="${l[1] + 10}">${k}</text>`; }).join('');
const LBL: [number, string][] = [[59.5, 'الذكاء الاصطناعي'], [62.5, 'هندسة تقنيات الحاسوب'], [69.5, 'التقنيات الطبية'], [89.5, 'الصيدلة وطب الأسنان'], [94.5, 'الطب البشري']];
export const KEY = [[0, 50], [0.65, 59.5], [1.15, 62.5], [1.75, 69.5], [2.5, 89.5], [3.1, 94.5], [3.3, 95]];
const avgAt = (t: number) => { for (let i = 1; i < KEY.length; i++) if (t <= KEY[i][0]) { const [a, b] = [KEY[i - 1], KEY[i]]; return a[1] + (b[1] - a[1]) * io(c((t - a[0]) / (b[0] - a[0]))); } return 95; };

$('#names').innerHTML = COLLEGES.map((x, i) => `<b id="n${i}">${x.name}</b>`).join('');
const live = $('#live') as HTMLImageElement;
const desk = $('#desk') as HTMLImageElement;
const tickAll = (t: number) => { const q = cbs.splice(0); q.forEach((f) => f(t)); };
let primed = false;
(window as any).render = async (t: number) => {
  if (!primed) { primed = true; tickAll(1); }
  // الضوء
  if (t < M.col) step = 0; else { const u = (t - M.col) / M.each, i = Math.min(6, Math.floor(u)); step = i + io(c((u - i) / 0.62)); }
  if (t > M.gate) step = 8; else if (t > M.dawn) step = 7;
  const dawn = io(at(t, M.dawn, 1.15));
  fade = t > M.gate ? out(at(t, M.gate + 0.35, 0.9)) : 1 - c(dawn * 2);
  big = 1 + 0.035 * Math.sin(t * 0.7);
  // السماء والحرم
  const night = io(at(t, M.col - 0.35, 0.9)), g = t > M.gate;
  $('#night').style.opacity = String(g ? 0 : night);
  const rise = g ? 0 : io(at(t, M.col - 0.4, 1)), up = out(at(t, 0, 2.6)), zoom = g ? 1.12 - 0.1 * out(at(t, M.gate, 4)) : 1.16 - 0.12 * up;
  $('#campus').style.transform = `translate(-50%,${rise * 900 + (g ? 0 : (1 - up) * 130)}px) scale(${zoom})`;
  $('#dark').style.opacity = String(g ? 0 : 1 - out(at(t, 0.0, 1.6)));
  $('#dawn').style.transform = `translateY(${-dawn * 100}%)`; $('#day').style.opacity = String(g ? 1 : io(at(t, M.dawn + 0.75, 0.4)));
  // العنوان
  const bye = 1 - io(at(t, M.col - 0.45, 0.35));
  show('#t1', out(at(t, 0, 0.4)) * bye, (1 - quint(at(t, -0.15, 0.8))) * 50 - (1 - bye) * 60); show('#t2', out(at(t, 0.5, 0.5)) * bye, (1 - quint(at(t, 0.5, 0.9))) * 70 - (1 - bye) * 60);
  // الكليات: تنزلق مثل السحب بالموقع
  COLLEGES.forEach((_, i) => { const a = M.col + i * M.each + 0.12, e = a + M.each, inn = quint(at(t, a + 0.07, 0.5)), ex = i === 6 ? io(at(t, M.dawn - 0.02, 0.35)) : io(at(t, e - 0.1, 0.17)); show(`#n${i}`, inn * (1 - ex), 0, -(1 - inn) * 420 + ex * 320); });
  show('#seven', out(at(t, M.col + 0.1, 0.5)) * (1 - io(at(t, M.dawn - 0.02, 0.35))));
  const bar = c((t - M.col) / (M.each * 7)); document.querySelectorAll<HTMLElement>('#seven i').forEach((e, i) => { e.style.setProperty('--f', String(c(bar * 7 - i))); });
  // المعدل
  const d0 = M.dial, dOut = io(at(t, M.phone - 0.35, 0.35)), dIn = out(at(t, d0 - 0.35, 0.6)), v = avgAt(t - d0), n = Math.round(v * 2) / 2;
  show('#dial', dIn * (1 - dOut), (1 - quint(at(t, d0 - 0.35, 0.9))) * 90 + dOut * 50);
  if (dIn > 0 && dOut < 1) {
    $('#base').setAttribute('d', arc(50, 100)); $('#prog').setAttribute('d', arc(50, Math.max(50.05, v))); const s = pt(v, RR);
    ['#sun', '#halo'].forEach((q) => { $(q).setAttribute('cx', String(s[0])); $(q).setAttribute('cy', String(s[1])); }); $('#avg').textContent = String(n);
    document.querySelectorAll<SVGElement>('#beads [data-c]').forEach((e) => { const ok = v >= +e.dataset.c! - 0.01; e.setAttribute('fill', ok ? (e.tagName === 'text' ? '#0B5F93' : '#1996D4') : e.tagName === 'text' ? '#6E8AA0' : '#A9C2D3'); if (e.tagName === 'circle') e.setAttribute('r', ok ? '11' : '7'); });
    let k = -1; LBL.forEach(([q], i) => { if (v >= q - 0.01) k = i; }); const since = k < 0 ? 0 : t - d0 - KEY[k + 1][0];
    const L = $('#lbl'); L.textContent = k < 0 ? '' : LBL[k][1]; L.style.opacity = String(out(c(since / 0.22))); L.style.transform = `translateY(${(1 - quint(c(since / 0.4))) * 46}px)`;
    $('#cnt').textContent = k < 0 ? '' : `${list.filter((p) => v >= p.am - 0.01).length} من ${list.length} برنامجاً`;
  }
  // الموبايل
  const p0 = M.phone, pin = quint(at(t, p0 - 0.1, 1.1)), sway = Math.sin((t - p0) * 0.9);
  show('#t4', out(at(t, p0 + 0.15, 0.5)), (1 - quint(at(t, p0 + 0.15, 0.8))) * 60);
  $('#phone').style.visibility = t < p0 - 0.1 ? 'hidden' : 'visible';
  $('#phone').style.transform = `perspective(2600px) translateY(${(1 - pin) * 1500}px) rotateY(${-15 + 13 * io(at(t, p0, 3.6)) + sway * 2}deg) rotateX(${7 - 5 * io(at(t, p0, 3))}deg) rotateZ(${(1 - pin) * 6}deg)`;
  if (t > p0 - 0.15 && t < M.desk + 0.6) { const f = Math.max(0, Math.min((window as any).LIVE - 1, Math.round((t - p0 - 0.35) * 30))); const src = `live/${String(f).padStart(3, '0')}.jpg`; if (!live.src.endsWith(src)) { live.src = src; await live.decode(); } }
  // الحاسوب: ينفتح الغطاء، والكاميرا تدخل للشاشة وتمر عليها وترجع
  const q0 = M.desk, away = io(at(t, q0 - 0.3, 0.6));
  if (away > 0) { show('#t4', 1 - c(away * 1.6), 0, 0); $('#phone').style.transform += ` translateX(${-away * 1250}px) rotateY(${-away * 25}deg)`; if (away >= 1) $('#phone').style.visibility = 'hidden'; }
  const l = t - q0, zin = io(at(l, 1.75, 1.0)) * (1 - io(at(l, 5.35, 0.75))), panK = io(at(l, 2.7, 2.2)), lin = quint(at(l, 0, 1));
  show('#t5', out(at(l, 0.25, 0.5)), (1 - quint(at(l, 0.25, 0.8))) * 60 - zin * 10);
  $('#lap').style.visibility = l < 0 ? 'hidden' : 'visible';
  $('#lap').style.transform = `translate3d(${zin * (-38 - 14 * panK)}px,${(1 - lin) * 1100 + zin * 70}px,0) scale(${1 + zin * 0.3})`;
  $('#lid').style.transform = `perspective(2200px) rotateX(${-88 * (1 - io(at(l, 0.3, 0.95)))}deg)`;

  if (l > -0.1 && t < M.gate + 1.3) { const f = Math.max(0, Math.min(191, Math.round((l - 0.65) * 30))), src = `desk/${String(f).padStart(3, '0')}.jpg`; if (!desk.src.endsWith(src)) { desk.src = src; await desk.decode(); } }
  // النهاية: قوس البوابة ينفتح على الغروب
  const o = io(at(t, M.gate, 1.05)), end = $('#night-world');
  if (g) { const w = 540 * (1 - Math.pow(o, 0.75)), h = 1920 * (1 - o); end.style.clipPath = `inset(${h * 0.62}px ${w}px 0 ${w}px round ${540 * (1 - o * o)}px ${540 * (1 - o * o)}px 0 0)`; end.style.zIndex = '20'; } else { end.style.clipPath = 'none'; end.style.zIndex = '0'; }
  [['#e1', 1.0], ['#e2', 1.45], ['#e3', 2.1]].forEach(([q, a]) => show(q as string, out(at(t, M.gate + (a as number), 0.6)), (1 - quint(at(t, M.gate + (a as number), 0.9))) * 60));
  $('#tag').style.color = t > M.dawn + 0.8 && t < M.gate + 0.8 ? '#48606F' : '#CFE2F1';
  tickAll(t * 1000 + 2);
  $('#sheen').style.opacity = String(c(1 - Math.abs(t - M.end) * 0) * 0);
};
(window as any).ready = document.fonts.load('700 80px Alexandria', 'جامعة 72').then(() => document.fonts.load('400 40px Alexandria', 'جامعة')).then(() => Promise.all([...document.images].filter((i) => i.id !== 'live' && i.id !== 'desk').map((i) => i.decode())));
