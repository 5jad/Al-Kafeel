'use client';
import { useEffect, useRef, useState } from 'react';
import { COLLEGES, DOORS, ROUTES } from '@/data/site';
import EmblemSvg from './EmblemSvg';
import LightCanvas, { canLight, type Mode } from './LightCanvas';

const STEP = 0.7, N = COLLEGES.length;
const END = 1 + (N - 1) * STEP;            // آخر كلية
const LEN = END + 0.45 + 0.6;              // ثبات ثم شروق
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const SHAPES = ['emblem', ...COLLEGES.map((c) => ({ medicine: 'medicine', dentistry: 'dentistry', pharmacy: 'pharmacy', hmt: 'hmt', eng: 'eng', science: 'science', law: 'law' })[c.id]!)];

const pose = (i: number, w: number, h: number) => {
  const big = w >= 900;
  if (i === 0) return big ? { x: 0.5, y: 0.43, r: Math.min(h * 0.265, w * 0.19) } : { x: 0.5, y: 0.268, r: Math.min(h * 0.128, w * 0.33) };
  const tilt = SHAPES[i] === 'eng' ? -0.75 : SHAPES[i] === 'law' ? 0.16 : 0.08;
  return big ? { x: 0.29, y: 0.5, r: Math.min(h * 0.3, w * 0.2), tilt } : { x: 0.5, y: 0.305, r: Math.min(h * 0.155, w * 0.36), tilt };
};

export default function Sky() {
  const root = useRef<HTMLElement>(null), stick = useRef<HTMLDivElement>(null);
  const cur = useRef({ step: 0, fade: 1 });
  const [mode, setMode] = useState<Mode | null>(null);
  const [on, setOn] = useState(-1);

  useEffect(() => {
    setMode(canLight() ? 'live' : 'static');
    let raf = 0;
    const run = () => {
      raf = 0; const el = stick.current, r = root.current; if (!el || !r) return;
      const vh = el.clientHeight, y = Math.max(0, -r.getBoundingClientRect().top) / vh;
      const rise = clamp((y - 0.04) / 0.86), q = Math.max(0, Math.min(N - 1, (y - 1) / STEP)), i = Math.min(N - 2, Math.floor(q)), f = clamp((q - i - 0.42) / 0.58);
      const step = y < 1 ? rise : 1 + i + f, dawn = clamp((y - END - 0.4) / 0.55);
      cur.current = { step, fade: 1 - clamp(dawn * 1.6) };
      el.style.setProperty('--rise', String(rise)); el.style.setProperty('--night', String(clamp(rise * 1.15))); el.style.setProperty('--dawn', String(dawn));
      setOn(rise < 0.72 ? -1 : dawn > 0.2 ? N : Math.min(N - 1, Math.round(step) - 1));
    };
    const go = () => { raf ||= requestAnimationFrame(run); };
    run(); addEventListener('scroll', go, { passive: true }); addEventListener('resize', go);
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', go); removeEventListener('resize', go); };
  }, []);

  const jump = (i: number) => { const r = root.current!, h = stick.current!.clientHeight; scrollTo({ top: r.offsetTop + h * (1 + i * STEP + (i ? 0.12 : 0.02)), behavior: 'smooth' }); };

  return (
    <section ref={root} id="home" className={`stage ${mode === 'static' ? 'static' : ''}`}>
      <div className="stage-body" style={{ height: `${(LEN + 1) * 100}svh` }}>
        <div id="colleges" className="anchor absolute" style={{ top: `${102}svh` }} />
        <div ref={stick} className="stick">
          <div className="hero-box absolute inset-0">
            <div className="sky" aria-hidden="true"><i className="sky-dusk" /><i className="sky-night" /></div>
            {mode === 'live' && <LightCanvas shapes={SHAPES} pose={pose} frame={() => cur.current} sway={(i) => (i === 0 ? 0.2 : SHAPES[i] === 'law' || SHAPES[i] === 'medicine' ? 0.4 : 0.6)} />}
            {mode === 'static' && <EmblemSvg className="absolute left-1/2 top-[15%] h-[52%] -translate-x-1/2 max-[899px]:top-[12%] max-[899px]:h-[34%]" />}
            <img src="/photo/dusk.webp" alt="حرم جامعة الكفيل وقت الغروب، والبوابة مضاءة باسم الجامعة" width={1800} height={601} className="campus" fetchPriority="high" />
            <div className="absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-t from-night via-night/60 to-transparent max-[899px]:h-[330px] max-[899px]:from-48% max-[899px]:via-night/70 max-[899px]:via-62%" style={{ opacity: 'calc(1 - var(--rise,0)*2)' }} aria-hidden="true" />
            <div className="hero-ui absolute inset-0" style={on >= 0 ? { visibility: 'hidden' } : undefined}>
              <div className="wrap relative h-full">
                <div className="absolute inset-x-0 top-[25%] flex items-center justify-between max-[899px]:top-[42%] max-[899px]:block max-[899px]:text-center">
                  <h1 className="text-[clamp(50px,7.6vw,122px)] leading-[1.3] max-[899px]:leading-[1.15] max-[899px]:text-[clamp(42px,12.6vw,64px)]">جامعة<br className="max-[899px]:hidden" /> الكفيل</h1>
                  <div className="w-[270px] max-[899px]:mx-auto max-[899px]:mt-2 max-[899px]:w-auto">
                    <p className="hero-line text-[clamp(18px,1.6vw,23px)] leading-[1.7] text-[#DCEBF7]">سبع كليات في النجف الأشرف، وعيادات تعالج الناس كل يوم.</p>
                    <a href={ROUTES.at('admission')} className="btn btn-lamp mt-5 max-[899px]:hidden">اعرف برامجك من معدلك</a>
                  </div>
                </div>
                <nav aria-label="اختر طريقك" className="absolute inset-x-0 bottom-6 max-[1023px]:bottom-[102px]">
                  <ul className="doors grid grid-cols-4 overflow-hidden rounded-[20px] border border-white/20 bg-[#061528]/65 backdrop-blur-md max-[899px]:grid-cols-2">
                    {DOORS.map((d) => <li key={d.title} className="border-s border-white/15 first:border-s-0"><a href={d.href} className="block h-full px-6 py-4 transition-colors duration-200 hover:bg-white/10 max-[899px]:px-3 max-[899px]:py-2.5"><span className="block font-semibold leading-6 max-[899px]:text-[14px]">{d.title}</span><span className="block text-[14px] leading-6 text-[#B9D2E6] max-[899px]:hidden">{d.note}</span></a></li>)}
                  </ul>
                </nav>
              </div>
            </div>
          </div>

          <div className="colleges-ui pointer-events-none absolute inset-0">
            <h2 className="sr-only">كليات الجامعة</h2>
            <div className="wrap relative h-full">
              {COLLEGES.map((c, i) => (
                <article key={c.id} className="college" data-on={on === i ? 1 : 0}>
                  <div className="absolute start-0 top-1/2 w-[54%] -translate-y-1/2 max-[899px]:top-[50%] max-[899px]:w-full max-[899px]:translate-y-0 [.static_&]:static [.static_&]:w-full [.static_&]:translate-y-0">
                    <h3 className="text-[clamp(38px,6.6vw,104px)] leading-[1.18]">{c.name}</h3>
                    <p className="mt-4 max-w-[34ch] text-[clamp(17px,1.7vw,24px)] leading-[1.75] text-[#D3E5F3] max-[899px]:mt-2">{c.text}</p>
                    {c.depts && c.depts.length > 1 && <p className="mt-3 max-w-[48ch] text-[16px] leading-8 text-lamp max-[899px]:mt-1 max-[899px]:text-[14px] max-[899px]:leading-7">{c.depts.join('، ')}</p>}
                    <a href={c.href} className="btn btn-glass pointer-events-auto mt-7 max-[899px]:mt-4 max-[899px]:min-h-[48px]">صفحة الكلية</a>
                  </div>
                </article>
              ))}
            </div>
            <div className="rail absolute inset-x-0 bottom-6 transition-opacity duration-300 max-[1023px]:bottom-[94px] [@media(max-height:719px)]:max-[1023px]:hidden" style={{ opacity: on >= 0 && on < N ? 1 : 0 }}>
              <div className="wrap flex">
                {COLLEGES.map((c, i) => (
                  <button key={c.id} type="button" onClick={() => jump(i)} tabIndex={on >= 0 && on < N ? 0 : -1} aria-label={c.name} aria-current={on === i ? 'step' : undefined} className={`flex min-h-12 flex-1 flex-col gap-2 pe-2 text-start ${on >= 0 && on < N ? 'pointer-events-auto' : ''}`}>
                    <span className={`mt-3 block h-[3px] w-full rounded-full transition-colors duration-300 ${on === i ? 'bg-lamp' : 'bg-white/25'}`} />
                    <span className={`text-[14px] leading-6 transition-colors duration-300 max-[1099px]:hidden ${on === i ? 'text-white' : 'text-[#9DB9CF]'}`}>{c.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <i className="sky-dawn pointer-events-none [.static_&]:hidden" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
