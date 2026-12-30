'use client';
import { useEffect, useRef, useState } from 'react';
import { COLLEGES, DOORS, ROUTES } from '@/data/site';
import EmblemSvg from './EmblemSvg';
import LightCanvas, { canLight, type Mode } from './LightCanvas';

const N = COLLEGES.length;
const HOLD = 1.6;                          // الكليات ثابتة بالشاشة لحد هنا، ثم الشروق
const LEN = HOLD + 0.65;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const SHAPES = ['emblem', ...COLLEGES.map((c) => ({ medicine: 'medicine', dentistry: 'dentistry', pharmacy: 'pharmacy', hmt: 'hmt', eng: 'eng', science: 'science', law: 'law' })[c.id]!)];

const pose = (i: number, w: number, h: number) => {
  const big = w >= 900;
  if (i === 0) return big ? { x: 0.5, y: 0.43, r: Math.min(h * 0.265, w * 0.19) } : { x: 0.5, y: 0.268, r: Math.min(h * 0.128, w * 0.33) };
  const tilt = SHAPES[i] === 'eng' ? -0.75 : SHAPES[i] === 'law' ? 0.16 : 0.08;
  return big ? { x: 0.29, y: 0.5, r: Math.min(h * 0.3, w * 0.2), tilt } : { x: 0.5, y: 0.305, r: Math.min(h * 0.155, w * 0.36), tilt };
};

export default function Sky() {
  const root = useRef<HTMLElement>(null), stick = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null);
  const cur = useRef({ step: 0, fade: 1 });
  const [mode, setMode] = useState<Mode | null>(null);
  const [on, setOn] = useState(-1);

  useEffect(() => {
    setMode(canLight() ? 'live' : 'static');
    let raf = 0;
    const run = () => {
      raf = 0; const el = stick.current, r = root.current; if (!el || !r) return;
      const vh = el.clientHeight, y = Math.max(0, -r.getBoundingClientRect().top) / vh;
      const t = track.current, q = t ? Math.max(0, Math.min(N - 1, Math.abs(t.scrollLeft) / (t.clientWidth || 1))) : 0, i = Math.min(N - 2, Math.floor(q)), f = q - i;
      const rise = clamp((y - 0.04) / 0.86), step = rise < 1 ? rise * (1 + Math.round(q)) : 1 + i + f * f * (3 - 2 * f), dawn = clamp((y - HOLD) / 0.55);
      cur.current = { step, fade: 1 - clamp(dawn * 1.6) };
      el.style.setProperty('--rise', String(rise)); el.style.setProperty('--night', String(clamp(rise * 1.15))); el.style.setProperty('--dawn', String(dawn));
      setOn(rise < 0.72 ? -1 : dawn > 0.2 ? N : Math.round(q));
    };
    const go = () => { raf ||= requestAnimationFrame(run); };
    const t = track.current; t?.addEventListener('scroll', go, { passive: true });
    run(); addEventListener('scroll', go, { passive: true }); addEventListener('resize', go);
    return () => { cancelAnimationFrame(raf); t?.removeEventListener('scroll', go); removeEventListener('scroll', go); removeEventListener('resize', go); };
  }, []);

  const live = on >= 0 && on < N;
  const jump = (i: number) => { const t = track.current!; t.scrollTo({ left: -Math.max(0, Math.min(N - 1, i)) * t.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };

  // سحبة قصيرة بالإبهام تكفي حتى تنقلب الكلية، بدون انتظار نص الشاشة
  const grab = useRef({ x: 0, y: 0, i: 0 });
  const down = (e: React.TouchEvent) => { const p = e.touches[0]; grab.current = { x: p.clientX, y: p.clientY, i: on }; };
  const up = (e: React.TouchEvent) => { const p = e.changedTouches[0], g = grab.current, dx = p.clientX - g.x, dy = p.clientY - g.y; if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.3) jump(g.i + (dx > 0 ? 1 : -1)); };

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
            <div ref={track} onTouchStart={down} onTouchEnd={up} className="track" data-live={live ? 1 : 0} tabIndex={live ? 0 : -1} role="group" aria-label="الكليات، اسحب يميناً أو يساراً">
              {COLLEGES.map((c, i) => (
                <article key={c.id} className="college" data-on={on === i ? 1 : 0}>
                  <div className="wrap relative h-full">
                    <div className="absolute start-0 top-1/2 w-[54%] -translate-y-1/2 max-[899px]:top-[47%] max-[899px]:w-full max-[899px]:translate-y-0 [.static_&]:static [.static_&]:w-full [.static_&]:translate-y-0">
                      <h3 className="text-[clamp(36px,6.2vw,96px)] leading-[1.18] [@media(max-height:660px)]:max-[899px]:text-[29px]">{c.name}</h3>
                      <p className="mt-4 max-w-[34ch] text-[clamp(17px,1.7vw,24px)] leading-[1.75] text-[#DDEBF6] max-[899px]:mt-2">{c.text}</p>
                      {c.depts && c.depts.length > 1 && <p className="mt-3 max-w-[48ch] text-[16px] leading-8 text-lamp max-[899px]:mt-1 max-[899px]:text-[14px] max-[899px]:leading-7 [@media(max-height:780px)]:max-[899px]:hidden">{c.depts.join('، ')}</p>}
                      <a href={c.href} className="btn btn-glass mt-7 max-[899px]:mt-4 max-[899px]:min-h-[48px] [@media(max-height:660px)]:max-[899px]:mt-2 [@media(max-height:660px)]:max-[899px]:min-h-11">صفحة الكلية</a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <div className="rail absolute inset-x-0 bottom-6 transition-opacity duration-300 max-[1023px]:bottom-[90px]" style={{ opacity: live ? 1 : 0, visibility: live ? 'visible' : 'hidden' }}>
              <div className="wrap flex items-center gap-2">
                <button type="button" onClick={() => jump(on - 1)} disabled={on <= 0} aria-label="الكلية السابقة" className="step"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="m8 4 6 6-6 6" /></svg></button>
                {COLLEGES.map((c, i) => (
                  <button key={c.id} type="button" onClick={() => jump(i)} aria-label={c.name} aria-current={on === i ? 'step' : undefined} className="pointer-events-auto flex min-h-11 flex-1 flex-col justify-center gap-2 text-start">
                    <span className={`block h-[3px] w-full rounded-full transition-colors duration-300 ${on === i ? 'bg-lamp' : 'bg-white/30'}`} />
                    <span className={`text-[14px] leading-6 transition-colors duration-300 max-[1099px]:hidden ${on === i ? 'text-white' : 'text-[#B9D2E6]'}`}>{c.name}</span>
                  </button>
                ))}
                <button type="button" onClick={() => jump(on + 1)} disabled={on >= N - 1} aria-label="الكلية التالية" className="step"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="m12 4-6 6 6 6" /></svg></button>
              </div>
            </div>
          </div>
          <i className="sky-dawn pointer-events-none [.static_&]:hidden" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
