'use client';
import { useEffect, useRef, useState } from 'react';
import { ROUTES, SITE } from '@/data/site';
import LightCanvas, { canLight, type Mode } from './LightCanvas';

const FACTS = [['مدة الدراسة', '5 سنوات'], ['لغة الدراسة', 'الإنكليزية'], ['نوع الدراسة', 'صباحي فقط'], ['الحد الأدنى للمعدل', '89.5'], ['الفرع', 'الإحيائي أو العلمي'], ['الشهادة', 'بكالوريوس في طب وجراحة الفم والأسنان']];
const LAYERS = [
  { name: 'المينا', c: '#BFE6FF', text: 'الطبقة الخارجية الصلبة. تعالج عيادة المداواة إصاباتها بالحشوات البسيطة.' },
  { name: 'العاج', c: '#5CC0F0', text: 'جسم السن وجذوره. عندما يتعذر إنقاذ السن تتولى عيادة الجراحة القلع.' },
  { name: 'اللب', c: '#FFC06A', text: 'الأعصاب والأوعية داخل السن. علاجه حشوات الجذور في عيادة المداواة.' },
];
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const pose = (i: number, w: number, h: number) => { const big = w >= 900; return big ? { x: i ? 0.3 : 0.28, y: i ? 0.59 : 0.54, r: h * (i ? 0.265 : 0.33), tilt: 0.12 } : { x: i ? 0.4 : 0.5, y: i ? 0.335 : 0.3, r: Math.min(h * (i ? 0.128 : 0.145), w * 0.34), tilt: 0.12 }; };

export default function Dentistry() {
  const root = useRef<HTMLElement>(null), cur = useRef({ step: 0, fade: 1 });
  const [mode, setMode] = useState<Mode | null>(null), [open, setOpen] = useState(false);
  useEffect(() => {
    setMode(canLight() ? 'live' : 'static');
    let raf = 0;
    const run = () => { raf = 0; const b = root.current!.getBoundingClientRect(), y = Math.max(0, -b.top) / innerHeight, s = clamp((y - 0.1) / 0.75); cur.current = { step: s, fade: b.bottom < 0 ? 0 : 1 }; setOpen(s > 0.5); };
    const go = () => { raf ||= requestAnimationFrame(run); };
    run(); addEventListener('scroll', go, { passive: true }); addEventListener('resize', go);
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', go); removeEventListener('resize', go); };
  }, []);
  const live = mode !== 'static';
  return (
    <main data-college="dentistry">
      <section ref={root} className={`stage ${live ? 'h-[235svh]' : 'pb-16'}`}>
        <div className={live ? 'stick' : ''}>
          <div className="sky" aria-hidden="true" style={{ '--night': 1 } as React.CSSProperties}><i className="sky-night" /></div>
          {mode === 'live' && <LightCanvas shapes={['dentistry', 'toothOpen']} pose={pose} frame={() => cur.current} sway={(i) => (i ? 0.16 : 0.6)} />}
          <div className={`wrap ${live ? 'relative h-full' : 'relative pt-36'}`}>
            <div className={live ? 'absolute inset-x-0 top-1/2 w-[50%] -translate-y-1/2 transition-opacity duration-300 max-[899px]:top-[50%] max-[899px]:w-full max-[899px]:translate-y-0' : ''} style={live ? { opacity: open ? 0 : 1, visibility: open ? 'hidden' : 'visible' } : undefined}>
              <h1 className="text-[clamp(50px,8vw,124px)] leading-[1.15]">طب الأسنان</h1>
              <p className="mt-4 max-w-[34ch] text-[clamp(18px,1.7vw,24px)] leading-[1.75] text-[#D3E5F3] max-[899px]:mt-2">تتعلم في القاعة، ثم تعالج مرضى حقيقيين في عيادات الجامعة.</p>
              <div className="mt-7 flex flex-wrap gap-3 max-[899px]:mt-5"><a href={`${SITE}/ar/admission_un`} className="btn btn-lamp max-[899px]:px-6">قدّم على البرنامج</a><a href={ROUTES.at('admission')} className="btn btn-glass max-[899px]:px-6">قارن بمعدلك</a></div>
            </div>
            <div className={live ? 'absolute inset-x-0 top-1/2 w-[42%] -translate-y-1/2 transition-opacity duration-300 max-[899px]:top-[52%] max-[899px]:w-full max-[899px]:translate-y-0' : 'mt-14'} style={live ? { opacity: open ? 1 : 0, visibility: open ? 'visible' : 'hidden' } : undefined}>
              <h2 className="sr-only">طبقات السن والعيادة التي تعالج كل طبقة</h2>
              <ul className="grid gap-7 max-[899px]:gap-3">{LAYERS.map((l) => <li key={l.name}><h3 className="text-[clamp(26px,3.4vw,52px)]" style={{ color: l.c }}>{l.name}</h3><p className="mt-1 max-w-[44ch] text-[clamp(15px,1.35vw,19px)] leading-[1.75] text-[#D3E5F3]">{l.text}</p></li>)}</ul>
            </div>
          </div>
        </div>
      </section>
      <section data-light className="bg-white py-20 min-[900px]:py-28">
        <div className="wrap">
          <h2 className="h2">البرنامج باختصار</h2>
          <dl className="mt-10 grid grid-cols-2 gap-x-10 gap-y-9 min-[900px]:grid-cols-3">{FACTS.map(([k, v]) => <div key={k}><dt className="text-slate">{k}</dt><dd className="m-0 mt-1 text-[clamp(20px,2.3vw,32px)] font-bold leading-[1.45]">{v}</dd></div>)}</dl>
        </div>
      </section>
      <section className="grid bg-dusk text-white min-[900px]:grid-cols-2">
        <img src="/photo/clinic.webp" alt="طلبة طب الأسنان يعملون في العيادة التعليمية" loading="lazy" width={1300} height={900} className="h-full min-h-[320px] w-full object-cover" />
        <div className="grid content-center gap-12 px-5 py-20 min-[900px]:max-w-[640px] min-[900px]:px-16">
          <div><h2 className="text-[clamp(28px,3.2vw,46px)]">بعد التخرج</h2><p className="mt-4 text-[18px] text-[#D3E5F3]">تنتمي إلى نقابة أطباء الأسنان العراقية، وتعمل في المؤسسات الصحية الحكومية والخاصة، أو تكمل الدبلوم العالي أو الماجستير أو الدكتوراه.</p><a href="https://dentistry.alkafeel.edu.iq/ar" className="lnk mt-2">المنهاج والخطط في موقع الكلية</a></div>
          <div><h2 className="text-[clamp(28px,3.2vw,46px)]">الأجور الدراسية</h2><p className="mt-4 text-[18px] text-[#D3E5F3]">لم تنشر الجامعة أجور هذه السنة على موقعها حتى 30/12/2026. للاستفسار اتصل على <a dir="ltr" className="whitespace-nowrap font-semibold underline underline-offset-4" href="tel:+9647803880900">0780 388 0900</a>.</p></div>
        </div>
      </section>
    </main>
  );
}
