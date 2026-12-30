'use client';
import { useEffect, useRef, useState } from 'react';
import { BRANCHES, COLLEGES, COLLEGE_PROGRAMS, PROGRAMS, ROUTES, SITE } from '@/data/site';
import LightCanvas, { canLight, type Mode } from './LightCanvas';

const pose = (tilt: number) => (_: number, w: number, h: number) => (w >= 900 ? { x: 0.28, y: 0.53, r: Math.min(h * 0.32, w * 0.21), tilt } : { x: 0.5, y: 0.32, r: Math.min(h * 0.155, w * 0.34), tilt });

export default function College({ id }: { id: string }) {
  const i = COLLEGES.findIndex((c) => c.id === id), c = COLLEGES[i], next = COLLEGES[(i + 1) % COLLEGES.length];
  const programs = PROGRAMS.filter((p) => COLLEGE_PROGRAMS[id]?.includes(p.id));
  const [mode, setMode] = useState<Mode | null>(null), root = useRef<HTMLElement>(null), cur = useRef({ step: 0, fade: 1 });
  useEffect(() => {
    setMode(canLight() ? 'live' : 'static');
    const f = () => { const b = root.current?.getBoundingClientRect().bottom ?? 0; cur.current.fade = Math.max(0, Math.min(1, (b / innerHeight - 0.1) * 1.6)); };
    f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f);
  }, []);
  return (
    <main data-college={id}>
      <section ref={root} className="stage h-[100svh] min-h-[620px] overflow-hidden">
        <div className="sky" aria-hidden="true" style={{ '--night': 1 } as React.CSSProperties}><i className="sky-night" /></div>
        {mode === 'live' && <LightCanvas shapes={[id]} pose={pose(id === 'eng' ? -0.75 : id === 'law' ? 0.16 : 0.08)} frame={() => cur.current} sway={() => (id === 'law' || id === 'medicine' ? 0.4 : 0.6)} />}
        <div className="wrap relative h-full">
          <div className="absolute inset-x-0 top-1/2 w-[52%] -translate-y-1/2 max-[899px]:top-[51%] max-[899px]:w-full max-[899px]:translate-y-0">
            <h1 className="text-[clamp(40px,7vw,108px)] leading-[1.2]">{c.name}</h1>
            <p className="mt-4 max-w-[34ch] text-[clamp(18px,1.7vw,24px)] leading-[1.75] text-[#D3E5F3] max-[899px]:mt-2">{c.text}</p>
            <div className="mt-7 flex flex-wrap gap-3 max-[899px]:mt-4"><a href={ROUTES.at('admission')} className="btn btn-lamp max-[899px]:min-h-[50px] max-[899px]:px-5">قارن بمعدلك</a><a href={c.site} className="btn btn-glass max-[899px]:min-h-[50px] max-[899px]:px-5">موقع الكلية</a></div>
          </div>
        </div>
      </section>
      <section id="programs" data-light className="bg-white py-20 min-[900px]:py-28">
        <div className="wrap">
          <h2 className="h2">{programs.length > 1 ? 'أقسام الكلية وحدودها' : 'القبول في الكلية'}</h2>
          {programs.length ? (
            <ul className="mt-10 grid gap-x-16 min-[900px]:grid-cols-2">
              {programs.map((p) => (
                <li key={p.id} id={p.id} className="border-t border-line py-7">
                  <h3 className="text-[clamp(22px,2.2vw,30px)] leading-[1.45]">{p.name}</h3>
                  <dl className="mt-3 flex flex-wrap gap-x-10 gap-y-3">
                    <div><dt className="text-[15px] text-slate">الصباحي</dt><dd className="m-0 text-[34px] font-bold leading-[1.3] text-deep">{p.am}</dd></div>
                    {p.pm && <div><dt className="text-[15px] text-slate">المسائي</dt><dd className="m-0 text-[34px] font-bold leading-[1.3] text-deep">{p.pm}</dd></div>}
                    <div><dt className="text-[15px] text-slate">الفرع</dt><dd className="m-0 text-[18px] font-semibold leading-[44px]">{p.check ? 'غير محدد في الموقع' : p.branches.map((b) => BRANCHES.find((x) => x.id === b)!.label).join('، ')}</dd></div>
                  </dl>
                  {p.voc && <p className="mt-2 text-[15px] text-slate">للفرع المهني: {p.voc.am} صباحي، و{p.voc.pm} مسائي.</p>}
                </li>
              ))}
            </ul>
          ) : <p className="mt-6 max-w-[60ch] text-[20px]">لم ينشر الموقع الحد الأدنى لهذه الكلية حتى 30/12/2026. اتصل بشعبة التسجيل على <a dir="ltr" className="lnk whitespace-nowrap" href="tel:+9647803880900">0780 388 0900</a>.</p>}
          <div className="mt-8 flex items-center justify-between gap-8 max-[899px]:block">
            <p className="max-w-[70ch] text-[14px] leading-7 text-slate">الحدود الدنيا كما نشرها موقع الجامعة في 30/12/2026. القبول النهائي حسب التنافس وتعليمات الوزارة.</p>
            <a href={`${SITE}/ar/admission_un`} className="btn shrink-0 bg-leaf text-white hover:bg-[#2B6B32] max-[899px]:mt-5">شروط التقديم وخطواته</a>
          </div>
        </div>
      </section>
      <a href={next.href} className="group block bg-dusk text-white"><span className="wrap block py-20 min-[900px]:py-28"><span className="block text-[20px] text-[#CFE2F1]">الكلية التالية</span><span className="mt-2 block text-[clamp(38px,8vw,120px)] font-bold leading-[1.25] transition-colors duration-300 group-hover:text-lamp">{next.name}</span></span></a>
    </main>
  );
}
