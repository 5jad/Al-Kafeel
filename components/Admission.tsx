'use client';
import { useMemo, useRef, useState } from 'react';
import { BRANCHES, PROGRAMS, ROUTES, SITE, type Branch } from '@/data/site';

// القرص: 50 على اليمين و100 على اليسار، مركز (640,640) ونصف قطر 400
const CX = 640, CY = 640, RR = 400;
const at = (v: number, r: number) => { const a = (Math.PI * (v - 50)) / 50; return [CX + r * Math.cos(a), CY - r * Math.sin(a)] as const; };
const f1 = (n: number) => +n.toFixed(1);
const arc = (a: number, b: number, r: number) => { const [x, y] = at(a, r), [X, Y] = at(b, r); return `M${f1(x)} ${f1(y)}A${r} ${r} 0 0 0 ${f1(X)} ${f1(Y)}`; };
const fmt = (v: number) => String(Math.round(v * 10) / 10);

export default function Admission() {
  const [avg, setAvg] = useState(72), [text, setText] = useState('72');
  const [branch, setBranch] = useState<Branch>('bio'), [shift, setShift] = useState<'am' | 'pm'>('am');
  const svg = useRef<SVGSVGElement>(null), drag = useRef(false);

  const list = useMemo(() => PROGRAMS.filter((p) => p.branches.includes(branch)).flatMap((p) => {
    const cut = branch === 'voc' && p.voc ? p.voc[shift] : p[shift];
    return cut === undefined ? [] : [{ ...p, cut }];
  }).sort((a, b) => a.cut - b.cut), [branch, shift]);
  const open = list.filter((p) => avg >= p.cut).length;
  const cuts = [...new Set(list.map((p) => p.cut))], groups = [...cuts.filter((c) => avg >= c).reverse(), ...cuts.filter((c) => avg < c)].map((c) => ({ c, items: list.filter((p) => p.cut === c) }));
  const rays = [...new Set(list.map((p) => p.cut))].map((c) => ({ c, n: list.filter((p) => p.cut === c).length }));

  const set = (v: number) => { const c = Math.max(50, Math.min(100, v)); setAvg(c); setText(fmt(c)); };
  const point = (e: React.PointerEvent) => {
    const m = svg.current!.getScreenCTM()!, x = (e.clientX - m.e) / m.a - CX, y = CY - (e.clientY - m.f) / m.d;
    const a = y < 0 ? (x > 0 ? 0 : Math.PI) : Math.atan2(y, x); set(Math.round((50 + (a / Math.PI) * 50) * 2) / 2);
  };
  const [sx, sy] = at(avg, RR);

  return (
    <section id="admission" className="relative z-10 overflow-clip sec">
      <div className="wrap">
        <div className="dial">
        <div className="dial-head"><h2 className="h2">معدلك يفتح أي باب؟</h2><p className="lead">حرّك الشمس على القوس أو اكتب معدلك.</p></div>
        <div className="dial-arc relative">
          <svg ref={svg} viewBox="0 0 1280 700" className="block w-full select-none max-[899px]:-mx-5 max-[899px]:w-[calc(100%+40px)]" aria-hidden="true">
            <defs>
              <linearGradient id="arc" x1="1" x2="0"><stop stopColor="#1996D4" /><stop offset="1" stopColor="#0B5F93" /></linearGradient>
              <radialGradient id="sun"><stop stopColor="#FFC06A" stopOpacity=".75" /><stop offset="1" stopColor="#FFC06A" stopOpacity="0" /></radialGradient>
            </defs>
            <path d={arc(50, 100, RR)} fill="none" stroke="#C5D8E6" strokeWidth="16" strokeLinecap="round" />
            {avg > 50 && <path d={arc(50, avg, RR)} fill="none" stroke="url(#arc)" strokeWidth="16" strokeLinecap="round" />}
            {rays.map(({ c, n }) => { const ok = avg >= c, [lx, ly] = at(c, 446 + n * 27 + 14); return (
              <g key={c}>
                {Array.from({ length: n }, (_, i) => { const [x, y] = at(c, 446 + i * 27); return <circle key={i} className="bead" style={{ transitionDelay: `${i * 22}ms` }} cx={f1(x)} cy={f1(y)} r={ok ? 11 : 7} fill={ok ? '#1996D4' : '#A9C2D3'} />; })}
                <text x={f1(lx)} y={f1(ly) + 8} textAnchor="middle" direction="ltr" className="text-[26px] max-[899px]:text-[42px]" fontWeight="600" fill={ok ? '#0B5F93' : '#48606F'}>{c}</text>
              </g>); })}
            <circle cx={sx} cy={sy} r="80" fill="url(#sun)" />
            <circle cx={sx} cy={sy} r="25" fill="#FFC06A" stroke="#fff" strokeWidth="6" />
            <path d={arc(50, 100, RR)} fill="none" stroke="transparent" strokeWidth="110" style={{ cursor: 'grab', touchAction: 'none' }} pointerEvents="stroke"
              onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); point(e); }} onPointerMove={(e) => drag.current && point(e)} onPointerUp={() => { drag.current = false; }} onPointerCancel={() => { drag.current = false; }} />
          </svg>
          <div className="pointer-events-none absolute inset-x-0 bottom-[7%] flex flex-col items-center">
            <label htmlFor="avg" className="font-semibold text-slate max-[899px]:text-[14px]">معدلك في الإعدادية</label>
            <input id="avg" inputMode="decimal" value={text} dir="ltr" autoComplete="off"
              onChange={(e) => { const s = e.target.value.replace(',', '.'); setText(s); const v = parseFloat(s); if (v >= 50 && v <= 100) setAvg(v); }} onBlur={() => set(parseFloat(text) || avg)}
              className="pointer-events-auto w-[3.4em] bg-transparent text-center text-[clamp(64px,9.5vw,132px)] font-bold leading-[1.1] outline-none focus-visible:outline-3 focus-visible:outline-lamp" />
          </div>
        </div>
        <input id="avg-range" type="range" min="50" max="100" step="0.5" value={avg} onChange={(e) => set(+e.target.value)} aria-label="معدلك في الإعدادية" className="sr-only focus-visible:not-sr-only focus-visible:mx-auto focus-visible:block focus-visible:w-[300px]" />
        <div className="dial-pick"><div className="flex flex-wrap gap-3">
          <Choice legend="الفرع" name="branch" value={branch} onChange={(v) => setBranch(v as Branch)} options={BRANCHES} />
          <Choice legend="الدراسة" name="shift" value={shift} onChange={(v) => setShift(v as 'am' | 'pm')} options={[{ id: 'am', label: 'صباحي' }, { id: 'pm', label: 'مسائي' }]} />
        </div>
        <p aria-live="polite" className="mt-6 text-[clamp(20px,1.9vw,26px)] font-semibold leading-[1.6]">
          {open ? <>البرامج المتاحة لك: {open} من {list.length}</> : shift === 'am' ? 'لا يوجد برنامج صباحي بهذا المعدل. جرّب الدراسة المسائية.' : 'لا يوجد برنامج مسائي بهذا المعدل. اسأل شعبة التسجيل عن القنوات الأخرى.'}
        </p>
        </div>
        </div>
        <ul className="mt-6">
          {groups.map(({ c, items }) => { const ok = avg >= c; return (
            <li key={c} className={`grid grid-cols-[84px_1fr] items-start gap-x-5 border-t border-line py-5 min-[900px]:grid-cols-[170px_1fr] min-[900px]:py-7 ${ok ? '' : 'text-slate'}`}>
              <div><span className={`block text-[clamp(30px,3.8vw,54px)] font-bold leading-[1.15] ${ok ? 'text-deep' : ''}`}>{c}</span><span className="block text-[14px] leading-6 text-slate">{ok ? 'متاح لك' : `ينقصك ${fmt(c - avg)}`}</span></div>
              <ul className="flex flex-wrap gap-x-7 gap-y-1">{items.map((p) => <li key={p.id}><a href={ROUTES.program(p.id)} className={`inline-flex min-h-11 items-center text-[clamp(17px,1.6vw,22px)] underline-offset-8 hover:underline ${ok ? 'font-semibold' : ''}`}>{p.name}{p.check && ' *'}</a></li>)}</ul>
            </li>); })}
        </ul>
        <div className="mt-6 flex items-start justify-between gap-8 max-[899px]:block">
          <p className="max-w-[78ch] text-[14px] leading-7 text-slate">الحدود كما نشرها موقع الجامعة في 30/12/2026، والقبول النهائي حسب التنافس وتعليمات الوزارة. حد كلية القانون غير منشور. * لم يحدد الموقع الفرع المطلوب لهذا البرنامج، فاسأل شعبة التسجيل.</p>
          <a href={`${SITE}/ar/admission_un`} className="btn shrink-0 bg-leaf text-white hover:bg-[#2B6B32] max-[899px]:mt-5">شروط التقديم وخطواته</a>
        </div>
      </div>
    </section>
  );
}

function Choice({ legend, name, value, onChange, options }: { legend: string; name: string; value: string; onChange: (v: string) => void; options: { id: string; label: string }[] }) {
  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className="sr-only">{legend}</legend>
      <div className="flex rounded-full bg-white p-1">
        {options.map((o) => (
          <label key={o.id} className="relative rounded-full has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-lamp">
            <input type="radio" id={`${name}-${o.id}`} name={name} checked={value === o.id} onChange={() => onChange(o.id)} className="peer absolute opacity-0" />
            <span className="flex h-11 min-w-[72px] cursor-pointer items-center justify-center rounded-full px-4 font-semibold text-slate transition-colors duration-200 peer-checked:bg-ink peer-checked:text-white">{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
